// Package directgw serves immutable files using office-direct-v1 read tickets.
package directgw

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net/http"
	"net/url"
	"os"
	"strconv"
	"strings"
	"time"
)

const TTL = 300 * time.Second

type Config struct {
	Root, Origin, App, Version string
	Key                        []byte
	// Files maps relative paths to lowercase SHA-256 digests.
	Files map[string]string
}

type asset struct {
	name, digest string
	info         os.FileInfo
}

type Gateway struct {
	root                 *os.Root
	origin, app, version string
	key                  []byte
	assets               map[string]asset
}

func validName(name string) bool {
	if !fs.ValidPath(name) || strings.HasPrefix(name, ".") || strings.Contains(name, "/.") {
		return false
	}
	for _, ch := range name {
		if !(ch >= 'a' && ch <= 'z' || ch >= 'A' && ch <= 'Z' || ch >= '0' && ch <= '9' || strings.ContainsRune("_-./", ch)) {
			return false
		}
	}
	return true
}

func New(c Config) (*Gateway, error) {
	u, err := url.Parse(c.Origin)
	if err != nil || (u.Scheme != "https" && u.Scheme != "http") || u.Hostname() == "" || u.Scheme+"://"+u.Host != c.Origin || strings.ContainsAny(c.Origin, "*,") {
		return nil, errors.New("expected an exact HTTP(S) origin")
	}
	if len(c.Key) < 32 || !validName(c.App) || strings.Contains(c.App, "/") || c.Version == "" || strings.ContainsRune(c.Version, 0) || len(c.Files) == 0 {
		return nil, errors.New("invalid direct manifest or key")
	}
	root, err := os.OpenRoot(c.Root)
	if err != nil {
		return nil, err
	}
	g := &Gateway{root: root, origin: c.Origin, app: c.App, version: c.Version, key: append([]byte(nil), c.Key...), assets: make(map[string]asset)}
	for name, digest := range c.Files {
		a, err := g.inspect(name, digest)
		if err != nil {
			root.Close()
			return nil, err
		}
		g.assets["/asset/"+digest+"/"+c.App+"/"+name] = a
	}
	return g, nil
}

func (g *Gateway) inspect(name, digest string) (asset, error) {
	if !validName(name) {
		return asset{}, fmt.Errorf("invalid filename %q", name)
	}
	f, err := g.root.Open(name)
	if err != nil {
		return asset{}, err
	}
	defer f.Close()
	st, err := f.Stat()
	if err != nil || !st.Mode().IsRegular() {
		return asset{}, fmt.Errorf("invalid file %q", name)
	}
	h := sha256.New()
	n, err := io.Copy(h, f)
	if err != nil || n != st.Size() || hex.EncodeToString(h.Sum(nil)) != digest {
		return asset{}, fmt.Errorf("digest mismatch for %q", name)
	}
	return asset{name, digest, st}, nil
}

func (g *Gateway) Close() error { return g.root.Close() }

func (g *Gateway) token(a asset, exp int64) string {
	mac := hmac.New(sha256.New, g.key)
	fmt.Fprintf(mac, "office-direct-v1\x00read\x00%s\x00%s\x00%s\x00%s\x00%d", g.app, a.name, g.version, a.digest, exp)
	return strconv.FormatInt(exp, 10) + "." + base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
}

// Issue is for the trusted host after its own access check. Never put the token in a URL.
func (g *Gateway) Issue(path string) (string, error) {
	a, ok := g.assets[path]
	if !ok {
		return "", fs.ErrNotExist
	}
	return g.token(a, time.Now().Add(TTL).Unix()), nil
}

func (g *Gateway) verify(a asset, h http.Header) bool {
	vals := h.Values("Authorization")
	if len(vals) != 1 {
		return false
	}
	token, ok := strings.CutPrefix(vals[0], "Bearer ")
	stamp, _, dot := strings.Cut(token, ".")
	exp, err := strconv.ParseInt(stamp, 10, 64)
	now := time.Now()
	return ok && dot && err == nil && exp > now.Unix() && exp <= now.Add(TTL).Unix() && hmac.Equal([]byte(token), []byte(g.token(a, exp)))
}

func preflight(w http.ResponseWriter, r *http.Request) {
	method := r.Header.Values("Access-Control-Request-Method")
	if len(method) != 1 || method[0] != "GET" && method[0] != "HEAD" {
		w.WriteHeader(403)
		return
	}
	auth := false
	for _, field := range r.Header.Values("Access-Control-Request-Headers") {
		for _, name := range strings.Split(field, ",") {
			switch strings.ToLower(strings.TrimSpace(name)) {
			case "authorization":
				auth = true
			case "range", "if-range", "if-none-match":
			default:
				w.WriteHeader(403)
				return
			}
		}
	}
	if !auth {
		w.WriteHeader(403)
		return
	}
	w.Header().Set("Access-Control-Allow-Headers", "Authorization, Range, If-Range, If-None-Match")
	w.Header().Set("Access-Control-Allow-Methods", "GET, HEAD")
	w.WriteHeader(204)
}

// WithFallback applies the same authentication before both routes. The origin
// receives the original asset path but never the direct credential.
func (g *Gateway) WithFallback(enabled func() bool, origin http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		g.serve(w, r, enabled, origin)
	})
}

func (g *Gateway) ServeHTTP(w http.ResponseWriter, r *http.Request) { g.serve(w, r, nil, nil) }

// Keep origin response headers from widening access to a signed resource.
type privateWriter struct {
	http.ResponseWriter
	origin string
	sent   bool
}

func (w *privateWriter) Unwrap() http.ResponseWriter { return w.ResponseWriter }

func (w *privateWriter) WriteHeader(status int) {
	if !w.sent {
		w.sent = status >= 200
		h := w.Header()
		h.Set("Cache-Control", "private, no-store")
		h.Set("Access-Control-Allow-Origin", w.origin)
		h.Set("X-Office-Path", "origin")
	}
	w.ResponseWriter.WriteHeader(status)
}

func (w *privateWriter) Write(p []byte) (int, error) {
	if !w.sent {
		w.WriteHeader(http.StatusOK)
	}
	return w.ResponseWriter.Write(p)
}

func (w *privateWriter) FlushError() error {
	if !w.sent {
		w.WriteHeader(http.StatusOK)
	}
	return http.NewResponseController(w.ResponseWriter).Flush()
}

func (g *Gateway) serve(w http.ResponseWriter, r *http.Request, enabled func() bool, origin http.Handler) {
	h := w.Header()
	h.Set("Cache-Control", "private, no-store")
	h.Set("Vary", "Origin")
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Content-Security-Policy", "default-src 'none'; sandbox")
	a, ok := g.assets[r.URL.Path]
	if !ok || r.URL.EscapedPath() != r.URL.Path || r.URL.RawQuery != "" || r.URL.ForceQuery {
		w.WriteHeader(404)
		return
	}
	if len(r.Header.Values("Origin")) != 1 || r.Header.Get("Origin") != g.origin {
		w.WriteHeader(403)
		return
	}
	h.Set("Access-Control-Allow-Origin", g.origin)
	h.Set("Access-Control-Expose-Headers", "ETag, Content-Range, X-Office-SHA256, X-Office-Path")
	switch r.Method {
	case "OPTIONS":
		preflight(w, r)
		return
	case "GET", "HEAD":
	default:
		h.Set("Allow", "GET, HEAD, OPTIONS")
		w.WriteHeader(405)
		return
	}
	if !g.verify(a, r.Header) {
		h.Set("Content-Length", "0")
		w.WriteHeader(401)
		return
	}
	if enabled != nil && (!enabled() || strings.HasSuffix(strings.ToLower(a.name), ".json")) {
		req := r.Clone(r.Context())
		req.Header.Del("Authorization")
		h.Set("X-Office-Path", "origin")
		origin.ServeHTTP(&privateWriter{ResponseWriter: w, origin: g.origin}, req)
		return
	}
	g.send(w, r, a, "direct")
}

// LocalOrigin is only used behind WithFallback after ticket validation.
func (g *Gateway) LocalOrigin(w http.ResponseWriter, r *http.Request) {
	a, ok := g.assets[r.URL.Path]
	if !ok {
		w.WriteHeader(404)
		return
	}
	g.send(w, r, a, "origin")
}

func (g *Gateway) send(w http.ResponseWriter, r *http.Request, a asset, route string) {
	h := w.Header()
	f, err := g.root.Open(a.name)
	if err != nil {
		w.WriteHeader(404)
		return
	}
	defer f.Close()
	st, err := f.Stat()
	if err != nil || !os.SameFile(st, a.info) || st.Size() != a.info.Size() || !st.ModTime().Equal(a.info.ModTime()) {
		w.WriteHeader(409)
		return
	}
	h.Set("X-Office-Path", route)
	h.Set("X-Office-SHA256", a.digest)
	h.Set("ETag", strconv.Quote(a.digest))
	http.ServeContent(w, r, a.name, st.ModTime(), f)
}
