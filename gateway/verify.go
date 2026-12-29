// Package gateway verifies the installed aip-pkg/v1 representation.
// Field order is part of DebugKit's signed JSON protocol.
package gateway

import (
	"bytes"
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"maps"
	"os"
	"path"
	"regexp"
	"runtime"
	"strings"
	"time"
)

const (
	seal       = "factory-stamp.json"
	manifest   = "aip.json"
	portal     = "portal-mount.json"
	maxPackage = 512 << 20
)

type Gate struct {
	Name   string `json:"name"`
	Status string `json:"status"`
}
type stamp struct {
	Schema    string            `json:"schema_version"`
	Factory   string            `json:"factory_id"`
	Version   string            `json:"factory_version"`
	Run       string            `json:"run_id"`
	ID        string            `json:"app_id"`
	Spec      string            `json:"spec_sha256"`
	Hashes    map[string]string `json:"artifact_hashes"`
	Gates     []Gate            `json:"pipeline_gates"`
	Issued    string            `json:"issued_at"`
	Key       string            `json:"public_key_id"`
	Signature []byte            `json:"signature,omitempty"`
}

type Service struct {
	Port     int      `json:"port"`
	Health   string   `json:"health_path"`
	Args     []string `json:"args"`
	ReadOnly bool     `json:"read_only"`
}
type Pages struct {
	Input  string `json:"input"`
	Run    string `json:"run"`
	Output string `json:"output"`
}
type metadata struct {
	Schema  string            `json:"schema_version"`
	ID      string            `json:"app_id"`
	Name    string            `json:"name"`
	Version string            `json:"version"`
	Arch    string            `json:"arch"`
	Entry   string            `json:"entrypoint"`
	Service *Service          `json:"service"`
	Pages   Pages             `json:"portal_mount"`
	Files   map[string]string `json:"files"`
}
type Mount struct {
	ID      string   `json:"app_id"`
	Version string   `json:"version"`
	Path    string   `json:"mount_path"`
	Pages   Pages    `json:"portal_mount"`
	Service *Service `json:"service"`
}

type App struct {
	Remote bool `json:"remote,omitempty"`
	Mount
	Name   string `json:"name"`
	Run    string `json:"run_id"`
	Digest string `json:"stamp_sha256"`
}

var (
	ErrInvalid = errors.New("invalid AIP proof")
	idPattern  = regexp.MustCompile("^[a-z0-9][a-z0-9_-]{0,62}$")
	reserved   = regexp.MustCompile("(?i)^(con|prn|aux|nul|com[1-9]|lpt[1-9])([.]|$)")
	segment    = regexp.MustCompile("^[A-Za-z0-9_.-]+$")
	spec       = regexp.MustCompile("^[A-Fa-f0-9]{64}$")
	gates      = []string{"W1_spec", "W3_build", "W3_review_1_2", "W3_review_3", "W4_test_green", "W5_pilot_verify"}
)

func safe(p string) bool {
	if !fs.ValidPath(p) || p == "." {
		return false
	}
	for _, v := range strings.Split(p, "/") {
		if !segment.MatchString(v) || strings.HasSuffix(v, ".") || reserved.MatchString(v) {
			return false
		}
	}
	return true
}

func validID(id string) bool { return idPattern.MatchString(id) && safe(id) }

func digest(b []byte) string { return fmt.Sprintf("%x", sha256.Sum256(b)) }
func encode(v any) []byte {
	// Only concrete v1 records with strings, integers and booleans.
	b, err := json.Marshal(v)
	if err != nil {
		panic(err)
	}
	return b
}

func verifySeal(raw []byte, pub ed25519.PublicKey, id string) (stamp, error) {
	var s stamp
	if len(pub) != ed25519.PublicKeySize || json.Unmarshal(raw, &s) != nil || !bytes.Equal(raw, encode(s)) ||
		s.Key != digest(pub) || s.Schema != "factory-stamp/v1" || s.ID != id || !validID(id) ||
		s.Factory == "" || s.Version == "" || s.Run == "" || !spec.MatchString(s.Spec) || len(s.Gates) != len(gates) {
		return stamp{}, ErrInvalid
	}
	if _, err := time.Parse(time.RFC3339, s.Issued); err != nil {
		return stamp{}, ErrInvalid
	}
	sig := s.Signature
	s.Signature = nil
	if !ed25519.Verify(pub, encode(s), sig) {
		return stamp{}, ErrInvalid
	}
	for i, name := range gates {
		if s.Gates[i] != (Gate{name, "pass"}) {
			return stamp{}, fmt.Errorf("%w: %s", ErrInvalid, name)
		}
	}
	return s, nil
}

func (m metadata) valid() bool {
	if m.Schema != "aip-pkg/v1" || strings.TrimSpace(m.Name) == "" || !segment.MatchString(m.Version) ||
		!strings.HasPrefix(m.Entry, "bin/") || m.Files[m.Entry] == "" {
		return false
	}
	routes := []string{m.Pages.Input, m.Pages.Run, m.Pages.Output}
	if m.Service != nil {
		if m.Service.Port < 1 || m.Service.Port > 65535 {
			return false
		}
		routes = append(routes, m.Service.Health)
	}
	seen := map[string]bool{}
	for _, route := range routes {
		if !strings.HasPrefix(route, "/") || !safe(route[1:]) || seen[route] {
			return false
		}
		seen[route] = true
	}
	return true
}

// readFile limits allocations and never treats a link as a proof file.
func readFile(r *os.Root, name string, limit int64) ([]byte, error) {
	info, err := r.Lstat(name)
	if err != nil {
		return nil, err
	}
	if !info.Mode().IsRegular() || info.Size() > limit {
		return nil, ErrInvalid
	}
	f, err := r.Open(name)
	if err != nil {
		return nil, err
	}
	defer f.Close()
	b, err := io.ReadAll(io.LimitReader(f, limit+1))
	if int64(len(b)) > limit {
		return nil, ErrInvalid
	}
	return b, err
}

// Verify requires a native installation. Staged proofs are never executed.
func Verify(r *os.Root, pub ed25519.PublicKey, id string) (App, error) {
	return verifyPackage(r, pub, id, true)
}
func verifyPackage(r *os.Root, pub ed25519.PublicKey, id string, native bool) (App, error) {
	raw, err := readFile(r, seal, 8<<20)
	if err != nil {
		return App{}, err
	}
	s, err := verifySeal(raw, pub, id)
	if err != nil {
		return App{}, err
	}
	meta, err := readFile(r, manifest, 8<<20)
	if err != nil {
		return App{}, err
	}
	var m metadata
	if digest(meta) != s.Hashes[manifest] || json.Unmarshal(meta, &m) != nil || !bytes.Equal(meta, encode(m)) || m.ID != id || !m.valid() {
		return App{}, ErrInvalid
	}
	if m.Arch != runtime.GOOS+"/"+runtime.GOARCH && (native || (m.Arch != "linux/amd64" && m.Arch != "linux/arm64" && m.Arch != "windows/amd64")) {
		return App{}, ErrInvalid
	}
	mount := Mount{id, m.Version, "/production/" + id, m.Pages, m.Service}
	delete(s.Hashes, manifest)
	if !maps.Equal(m.Files, s.Hashes) || m.Files[portal] != digest(encode(mount)) || len(m.Files) > 9998 {
		return App{}, ErrInvalid
	}
	remaining := int64(maxPackage - len(raw) - len(meta))
	seen := map[string]bool{}
	err = fs.WalkDir(r.FS(), ".", func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if p == "." || p == seal || p == manifest {
			return nil
		}
		if d.IsDir() {
			if safe(p) && (p == "bin" || p == "assets" || strings.HasPrefix(p, "bin/") || strings.HasPrefix(p, "assets/")) {
				return nil
			}
			return ErrInvalid
		}
		fold := strings.ToLower(p)
		if !safe(p) || !d.Type().IsRegular() || seen[fold] || m.Files[p] == "" || path.Base(p) == "factory.key" ||
			(p != portal && !strings.HasPrefix(p, "bin/") && !strings.HasPrefix(p, "assets/")) {
			return ErrInvalid
		}
		seen[fold] = true
		f, err := r.Open(p)
		if err != nil {
			return err
		}
		defer f.Close()
		h := sha256.New()
		n, err := io.Copy(h, io.LimitReader(f, remaining+1))
		remaining -= n
		if err != nil {
			return err
		}
		if remaining < 0 || fmt.Sprintf("%x", h.Sum(nil)) != m.Files[p] {
			return ErrInvalid
		}
		return nil
	})
	if err != nil {
		return App{}, err
	}
	if len(seen) != len(m.Files) {
		return App{}, ErrInvalid
	}
	return App{Mount: mount, Name: m.Name, Run: s.Run, Digest: digest(raw)}, nil
}
