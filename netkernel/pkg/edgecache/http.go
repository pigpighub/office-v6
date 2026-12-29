package edgecache

import (
	"crypto/sha256"
	"fmt"
	"hash"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"
)

func eligible(r *http.Request) bool {
	if r.Method != "GET" && r.Method != "HEAD" || r.URL.RawQuery != "" || r.URL.ForceQuery || r.ContentLength != 0 {
		return false
	}
	for _, s := range []string{"Authorization", "Cookie", "Cache-Control", "Pragma", "Proxy-Authorization"} {
		if len(r.Header.Values(s)) > 0 {
			return false
		}
	}
	return !strings.HasSuffix(strings.ToLower(strings.TrimRight(r.URL.Path, "/")), ".json")
}

func lifetime(h http.Header, ttl time.Duration) time.Duration {
	for _, key := range []string{"Set-Cookie", "Vary", "Content-Range", "Content-Encoding", "Trailer", "Expires", "Age", "Pragma"} {
		if len(h.Values(key)) > 0 {
			return 0
		}
	}
	if strings.Contains(strings.ToLower(h.Get("Content-Type")), "json") {
		return 0
	}
	for _, line := range h.Values("Cache-Control") {
		for _, directive := range strings.Split(strings.ToLower(line), ",") {
			k, v, _ := strings.Cut(strings.TrimSpace(directive), "=")
			switch strings.TrimSpace(k) {
			case "no-store", "no-cache", "private":
				return 0
			case "max-age", "s-maxage":
				seconds, err := strconv.ParseUint(strings.Trim(strings.TrimSpace(v), "\""), 10, 32)
				if err != nil {
					return 0
				}
				ttl = min(ttl, time.Duration(seconds)*time.Second)
			}
		}
	}
	return ttl
}

func (c *Cache) Wrap(origin http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Office-Cache", "bypass")
		if !eligible(r) {
			origin.ServeHTTP(w, r)
			return
		}
		key := r.Host + "\x00" + r.URL.EscapedPath()
		fill := r.Method == "GET"
		for _, k := range []string{"Range", "If-Range", "If-Match", "If-None-Match", "If-Modified-Since", "If-Unmodified-Since"} {
			if r.Header.Get(k) != "" {
				fill = false
			}
		}
		e, owner, pending := c.lookup(key, fill)
		// The client may already have read the last byte while the previous
		// handler is closing its cache file. Wait only for that key, outside mu.
		if pending != nil {
			select {
			case <-pending:
				e, _, _ = c.lookup(key, false)
			case <-r.Context().Done():
				return
			case <-time.After(time.Second): // A slow origin must not block other readers indefinitely.
			}
		}
		if e != nil {
			defer c.release(e)
			body, closeFile, err := c.reader(e)
			if err == nil {
				defer closeFile()
				for k, v := range e.header {
					w.Header()[k] = append([]string(nil), v...)
				}
				w.Header().Set("X-Office-Cache", "hit")
				modified, _ := http.ParseTime(e.header.Get("Last-Modified"))
				http.ServeContent(w, r, r.URL.Path, modified, body)
				return
			}
		}
		if !owner {
			origin.ServeHTTP(w, r)
			return
		}
		w.Header().Set("X-Office-Cache", "miss")
		t := &capture{ResponseWriter: w, c: c, e: &entry{key: key}, expected: -1}
		defer t.cleanup()
		origin.ServeHTTP(t, r)
		// A client closing a non-persistent connection after receiving the full
		// Content-Length can cancel the request before ServeHTTP returns.
		complete := t.expected == t.e.size || (t.expected < 0 && r.Context().Err() == nil)
		if t.file != nil && !t.failed && complete && t.e.size > 0 && time.Now().Before(t.e.expires) {
			if err := t.file.Close(); err == nil {
				if t.hash != nil {
					t.e.header.Set("ETag", fmt.Sprintf("\"%x\"", t.hash.Sum(nil)))
				}
				c.publish(t.e)
				t.file = nil
			}
		}
	})
}

type capture struct {
	http.ResponseWriter
	c               *Cache
	e               *entry
	file            *os.File
	hash            hash.Hash
	expected        int64
	started, failed bool
}

func (t *capture) Unwrap() http.ResponseWriter { return t.ResponseWriter }

func (t *capture) cleanup() {
	var released int64
	if t.file != nil {
		t.file.Close()
		if err := os.Remove(t.e.path); err == nil || os.IsNotExist(err) {
			released = t.e.size
		}
	}
	t.c.mu.Lock()
	t.c.disk -= released
	close(t.c.filling[t.e.key])
	delete(t.c.filling, t.e.key)
	t.c.mu.Unlock()
}

func (t *capture) WriteHeader(status int) {
	if !t.started && status >= 200 {
		t.started = true
		if status == 200 {
			t.begin()
		}
	}
	t.ResponseWriter.WriteHeader(status)
}

func (t *capture) begin() {
	h := t.Header()
	ttl := lifetime(h, t.c.cfg.TTL)
	if ttl <= 0 {
		return
	}
	if v := h.Get("Content-Length"); v != "" {
		size, err := strconv.ParseInt(v, 10, 64)
		if err != nil || size <= 0 || size > t.c.cfg.Capacity {
			return
		}
		t.expected = size
	}
	f, err := os.CreateTemp(t.c.dir, "body-")
	if err != nil {
		return
	}
	t.file = f
	t.e.path = f.Name()
	t.e.expires = time.Now().Add(ttl)
	t.e.header = h.Clone()
	for _, k := range []string{"Date", "Content-Length", "Connection", "Keep-Alive", "Transfer-Encoding", "Upgrade", "Proxy-Authenticate", "Proxy-Authorization", "Te"} {
		t.e.header.Del(k)
	}
	if h.Get("ETag") == "" {
		t.hash = sha256.New()
	}
}

func (t *capture) FlushError() error {
	if !t.started {
		t.WriteHeader(200)
	}
	return http.NewResponseController(t.ResponseWriter).Flush()
}

func (t *capture) Write(p []byte) (int, error) {
	if !t.started {
		if t.Header().Get("Content-Type") == "" && len(p) > 0 {
			t.Header().Set("Content-Type", http.DetectContentType(p))
		}
		t.started = true
		t.begin()
	}
	n, err := t.ResponseWriter.Write(p)
	if err != nil || n != len(p) {
		t.failed = true
	}
	if t.file != nil && !t.failed {
		size := int64(n)
		if size > t.c.cfg.Capacity-t.e.size || !t.c.reserve(size) {
			t.failed = true
			return n, err
		}
		t.e.size += size
		if _, err := t.file.Write(p); err != nil {
			t.failed = true
		}
		if t.hash != nil {
			t.hash.Write(p)
		}
	}
	return n, err
}
