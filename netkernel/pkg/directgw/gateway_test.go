package directgw

import (
	"crypto/sha256"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func fixture(t testing.TB) (*Gateway, string, string) {
	t.Helper()
	dir := t.TempDir()
	body := "abcdef"
	if err := os.WriteFile(filepath.Join(dir, "test.bin"), []byte(body), 0600); err != nil {
		t.Fatal(err)
	}
	sha := fmt.Sprintf("%x", sha256.Sum256([]byte(body)))
	cfg := Config{Root: dir, Origin: "https://portal.example", App: "demo", Version: "v1", Key: []byte(strings.Repeat("x", 32)), Files: map[string]string{"test.bin": sha}}
	g, err := New(cfg)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { g.Close() })
	path := "/asset/" + sha + "/demo/test.bin"
	token, err := g.Issue(path)
	if err != nil {
		t.Fatal(err)
	}
	return g, path, token
}

func TestRead(t *testing.T) {
	g, path, token := fixture(t)
	send := func(method, ticket string, h http.Header) *httptest.ResponseRecorder {
		r := httptest.NewRequest(method, path, nil)
		r.Header.Set("Origin", g.origin)
		if ticket != "" {
			r.Header.Set("Authorization", "Bearer "+ticket)
		}
		for k, v := range h {
			r.Header[k] = v
		}
		w := httptest.NewRecorder()
		g.ServeHTTP(w, r)
		return w
	}
	w := send("GET", token, nil)
	if w.Code != 200 || w.Body.String() != "abcdef" || w.Header().Get("X-Office-Path") != "direct" {
		t.Fatal(w)
	}
	etag := w.Header().Get("ETag")
	a := g.assets[path]
	stamp, sig, _ := strings.Cut(token, ".")
	first := "A"
	if sig[0] == 'A' {
		first = "B"
	}
	for _, tc := range []struct {
		name, method, token string
		headers             http.Header
		code                int
	}{
		{"tampered", "GET", stamp + "." + first + sig[1:], nil, 401},
		{"expired", "GET", g.token(a, time.Now().Unix()-1), nil, 401},
		{"future", "GET", g.token(a, time.Now().Unix()+3600), nil, 401},
		{"other-file", "GET", g.token(asset{name: "other.bin", digest: a.digest}, time.Now().Unix()+20), nil, 401},
		{"anonymous", "GET", "", nil, 401},
		{"missing-origin", "GET", token, http.Header{"Origin": nil}, 403},
		{"wrong-origin", "GET", token, http.Header{"Origin": {g.origin + ".other"}}, 403},
		{"two-origins", "GET", token, http.Header{"Origin": {g.origin, g.origin}}, 403},
		{"preflight", "OPTIONS", "", http.Header{"Access-Control-Request-Method": {"GET"}, "Access-Control-Request-Headers": {"Authorization, range"}}, 204},
		{"write", "POST", token, nil, 405},
		{"head", "HEAD", token, nil, 200},
		{"range", "GET", token, http.Header{"Range": {"bytes=1-2"}}, 206},
		{"outside", "GET", token, http.Header{"Range": {"bytes=6-"}}, 416},
		{"conditional", "GET", token, http.Header{"If-None-Match": {etag}}, 304},
	} {
		t.Run(tc.name, func(t *testing.T) {
			w := send(tc.method, tc.token, tc.headers)
			t.Logf("HTTP %d body=%d B", w.Code, w.Body.Len())
			if w.Code != tc.code || w.Code == 401 && w.Body.Len() != 0 || w.Code == 206 && w.Body.String() != "bc" || w.Code == 416 && w.Header().Get("Content-Range") != "bytes */6" || tc.method == "HEAD" && w.Body.Len() != 0 {
				t.Fatal(w)
			}
		})
	}
}

func TestManifest(t *testing.T) {
	g, path, _ := fixture(t)
	for _, s := range []string{"../test.bin", "a/../test.bin", "/test.bin", "a\\test.bin", "test.bin:ads", ".hidden"} {
		if _, err := g.inspect(s, g.assets[path].digest); err == nil {
			t.Fatal(s)
		}
	}
	if _, err := g.inspect("test.bin", strings.Repeat("0", 64)); err == nil {
		t.Fatal("bad digest")
	}
}

func BenchmarkVerify(b *testing.B) {
	g, path, token := fixture(b)
	a := g.assets[path]
	h := http.Header{"Authorization": {"Bearer " + token}}
	for b.Loop() {
		if !g.verify(a, h) {
			b.Fatal("invalid")
		}
	}
}

func BenchmarkReject(b *testing.B) {
	g, path, token := fixture(b)
	for _, code := range []int{401, 416} {
		b.Run(fmt.Sprint(code), func(b *testing.B) {
			r := httptest.NewRequest("GET", path, nil)
			r.Header.Set("Origin", g.origin)
			r.Header.Set("Range", "bytes=6-")
			ticket := token
			if code == 401 {
				ticket += "X"
			}
			r.Header.Set("Authorization", "Bearer "+ticket)
			for b.Loop() {
				w := httptest.NewRecorder()
				g.ServeHTTP(w, r)
				if w.Code != code || code == 401 && w.Body.Len() != 0 {
					b.Fatal(w)
				}
			}
		})
	}
}
