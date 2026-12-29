package gateway

import (
	"bytes"
	"crypto/ed25519"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"maps"
	"os"
	"slices"
	"strings"
	"sync"

	"agi.local/office-v6/fhs"
)

var (
	ErrTransaction = errors.New("installation in progress or recovery pending")
	ErrUnknown     = errors.New("unregistered application")
)

type Catalog struct {
	mu   sync.RWMutex
	root *os.Root
	pub  ed25519.PublicKey
}

func New(root *os.Root, key ed25519.PublicKey) (*Catalog, error) {
	if root == nil || len(key) != ed25519.PublicKeySize {
		return nil, ErrInvalid
	}
	return &Catalog{root: root, pub: bytes.Clone(key)}, nil
}

type record struct {
	ID      string `json:"app_id"`
	Version string `json:"version"`
	Digest  string `json:"stamp_sha256"`
	Mount   string `json:"mount_path"`
	Portal  string `json:"portal_url"`
}

type index struct {
	ID        string          `json:"app_id"`
	Version   string          `json:"version"`
	Path      string          `json:"mount_path"`
	Pages     Pages           `json:"portal_mount"`
	Backend   string          `json:"backend,omitempty"`
	StampPath string          `json:"stamp_path"`
	StampHash string          `json:"stamp_sha256"`
	Stamp     json.RawMessage `json:"factory_stamp"`
}

func (a App) Backend() string {
	if a.Service == nil {
		return ""
	}
	return fmt.Sprintf("http://127.0.0.1:%d", a.Service.Port)
}

// Orphaned files are never a source of registrations. Report them even if
// an absent ledger would otherwise look like a fresh installation.
func (c *Catalog) hasOrphans(records map[string]record) bool {
	for _, name := range []string{"sys/aips", "etc/portal-mounts.d"} {
		dir, err := fhs.Sub(c.root, name)
		if errors.Is(err, fs.ErrNotExist) {
			continue
		}
		if err != nil {
			return true
		}
		entries, err := fs.ReadDir(dir.FS(), ".")
		dir.Close()
		if err != nil {
			return true
		}
		for _, e := range entries {
			id := e.Name()
			if name == "etc/portal-mounts.d" && !e.IsDir() {
				id = strings.TrimSuffix(id, ".json")
			}
			if _, ok := records[id]; !ok {
				return true
			}
		}
	}
	return false
}

func (c *Catalog) ledger() (map[string]record, error) {
	records := map[string]record{}
	lib, err := fhs.Sub(c.root, "var/lib")
	if errors.Is(err, fs.ErrNotExist) {
		return records, nil
	}
	if err != nil {
		return nil, err
	}
	defer lib.Close()
	if _, err = lib.Lstat(".aip-transaction"); !errors.Is(err, fs.ErrNotExist) {
		return nil, ErrTransaction
	}
	data, err := readFile(lib, "installed-aips.json", 16<<20)
	if errors.Is(err, fs.ErrNotExist) {
		return records, nil
	}
	if err != nil {
		return nil, err
	}
	if json.Unmarshal(data, &records) != nil || records == nil {
		return nil, ErrInvalid
	}
	return records, nil
}

func (c *Catalog) localLookup(id string) (App, error) {
	records, err := c.ledger()
	if err != nil {
		return App{}, err
	}
	rec, ok := records[id]
	if !ok {
		return App{}, ErrUnknown
	}
	return c.check(id, rec)
}

func (c *Catalog) check(id string, rec record) (App, error) {
	if !validID(id) || rec.ID != id || rec.Portal != "" {
		return App{}, ErrInvalid
	}
	pkg, err := fhs.Sub(c.root, "sys/aips/"+id)
	if err != nil {
		return App{}, err
	}
	defer pkg.Close()
	a, err := Verify(pkg, c.pub, id)
	if err != nil {
		return App{}, err
	}
	if rec.Version != a.Version || rec.Mount != a.Path || rec.Digest != a.Digest {
		return App{}, ErrInvalid
	}
	const base = "etc/portal-mounts.d"
	dir, err := fhs.Sub(c.root, base)
	if err != nil {
		return App{}, err
	}
	defer dir.Close()
	proof, err := fhs.Sub(c.root, base+"/"+id)
	if err != nil {
		return App{}, err
	}
	defer proof.Close()
	raw, err := readFile(proof, seal, 8<<20)
	if err != nil || digest(raw) != a.Digest {
		return App{}, ErrInvalid
	}
	doc, err := readFile(proof, portal, 8<<20)
	if err != nil || !bytes.Equal(doc, encode(a.Mount)) {
		return App{}, ErrInvalid
	}
	data, err := readFile(dir, id+".json", 16<<20)
	expected := index{id, a.Version, a.Path, a.Pages, a.Backend(), id + "/" + seal, a.Digest, raw}
	if err != nil || !bytes.Equal(data, encode(expected)) {
		return App{}, ErrInvalid
	}
	current, err := c.ledger()
	if err != nil {
		return App{}, err
	}
	if current[id] != rec {
		return App{}, ErrTransaction
	}
	return a, nil
}

type List struct {
	Items   []App `json:"items"`
	Partial bool  `json:"partial"`
	// Issues are local diagnostics only. Keep them out of HTTP responses.
	Issues []Issue `json:"-"`
}

type Issue struct {
	ID  string
	Err error
}

func (l *List) reject(id string, err error) {
	l.Partial = true
	l.Issues = append(l.Issues, Issue{id, err})
}

// List distinguishes a clean empty installation from unreadable records.
func (c *Catalog) localList() (List, error) {
	records, err := c.ledger()
	result := List{Items: []App{}, Partial: err != nil}
	if err != nil {
		return result, err
	}
	if c.hasOrphans(records) {
		result.reject("", errors.New("本机安装目录与登记记录不一致或无法读取"))
	}
	for _, id := range slices.Sorted(maps.Keys(records)) {
		a, err := c.check(id, records[id])
		if err != nil {
			result.reject(id, err)
			continue
		}
		result.Items = append(result.Items, a)
	}
	current, err := c.ledger()
	if err != nil || !maps.Equal(current, records) {
		return List{Items: []App{}, Partial: true}, ErrTransaction
	}
	return result, nil
}
