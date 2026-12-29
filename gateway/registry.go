package gateway

import (
	"bytes"
	"crypto/rand"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"io"
	"io/fs"
	"net/http"
	"os"
	"slices"
	"strings"
)

func (c *Catalog) Lookup(id string) (App, error) {
	c.mu.RLock()
	defer c.mu.RUnlock()
	a, err := c.localLookup(id)
	if !errors.Is(err, ErrUnknown) {
		return a, err
	}
	hash, err := c.registered(id)
	if err != nil {
		return App{}, err
	}
	a, _, err = c.proof(id, hash)
	return a, err
}

func (c *Catalog) List() (List, error) {
	c.mu.RLock()
	defer c.mu.RUnlock()
	l, err := c.localList()
	if err != nil {
		return l, err
	}
	files, err := fs.ReadDir(c.root.FS(), "etc/registrations")
	if errors.Is(err, fs.ErrNotExist) {
		return l, nil
	}
	if err != nil {
		l.Partial = true
		return l, err
	}
	seen := map[string]bool{}
	for _, a := range l.Items {
		seen[a.ID] = true
	}
	for _, f := range files {
		id, ok := strings.CutSuffix(f.Name(), ".sha256")
		if !ok || seen[id] {
			l.reject(f.Name(), errors.New("注册文件名无效或重复挂牌"))
			continue
		}
		hash, err := c.registered(id)
		if err != nil {
			l.reject(id, err)
			continue
		}
		a, _, err := c.proof(id, hash)
		if err != nil {
			l.reject(id, err)
			continue
		}
		l.Items = append(l.Items, a)
	}
	slices.SortFunc(l.Items, func(a, b App) int { return strings.Compare(a.ID, b.ID) })
	return l, nil
}

// MountHandler accepts the assembler's token only. An unset token disables writes.
func (c *Catalog) MountHandler(token string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		if token == "" || len(r.Header.Values("Authorization")) != 1 || subtle.ConstantTimeCompare([]byte(r.Header.Get("Authorization")), []byte("Bearer "+token)) != 1 {
			w.WriteHeader(401)
			return
		}
		id := r.PathValue("id")
		hash := r.Header.Get("X-AIP-Stamp-SHA256")
		if !validID(id) || len(r.Header.Values("X-AIP-Stamp-SHA256")) != 1 || !spec.MatchString(hash) {
			w.WriteHeader(403)
			return
		}
		const limit = 64 << 10
		b, err := io.ReadAll(io.LimitReader(r.Body, limit+1))
		if len(b) > limit {
			w.WriteHeader(413)
			return
		}
		if err != nil {
			w.WriteHeader(400)
			return
		}
		if r.Method == "DELETE" {
			if len(b) != 0 {
				w.WriteHeader(400)
				return
			}
			w.WriteHeader(c.change(id, hash, true))
			return
		}
		var reg Registration
		dec := json.NewDecoder(bytes.NewReader(b))
		dec.DisallowUnknownFields()
		if !json.Valid(b) || dec.Decode(&reg) != nil {
			w.WriteHeader(400)
			return
		}
		var raw bytes.Buffer
		if reg.ID != id || reg.Digest != hash || json.Compact(&raw, reg.Stamp) != nil || digest(raw.Bytes()) != hash {
			w.WriteHeader(403)
			return
		}
		if _, err = verifySeal(raw.Bytes(), c.pub, id); err != nil {
			w.WriteHeader(403)
			return
		}
		_, want, err := c.proof(id, hash)
		if err != nil || !bytes.Equal(encode(reg), encode(want)) {
			w.WriteHeader(403)
			return
		}
		if status := c.change(id, hash, false); status != 200 {
			w.WriteHeader(status)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(want)
	}
}

func (c *Catalog) change(id, hash string, remove bool) int {
	c.mu.Lock()
	defer c.mu.Unlock()
	if _, err := c.localLookup(id); err == nil {
		return 409
	} else if !errors.Is(err, ErrUnknown) {
		return 503
	}
	old, err := c.registered(id)
	if err != nil && !errors.Is(err, ErrUnknown) {
		return 503
	}
	if old != "" && hash != old {
		return 409
	}
	dest := "etc/registrations/" + id + ".sha256"
	if remove {
		if old != "" && c.root.Remove(dest) != nil {
			return 503
		}
		return 204
	}
	if old == hash {
		return 200
	}
	if err = c.root.MkdirAll("etc/registrations", 0700); err != nil {
		return 503
	}
	// Only one process holds the control directory writer lock.
	tmp := "tmp/" + rand.Text() + ".pending"
	f, err := c.root.OpenFile(tmp, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0600)
	if err != nil {
		return 503
	}
	defer c.root.Remove(tmp)
	if _, err = f.WriteString(hash); err == nil {
		err = f.Sync()
	}
	if errors.Join(err, f.Close()) != nil || c.root.Rename(tmp, dest) != nil {
		return 503
	}
	return 200
}
