package netkernel

import (
	"crypto/sha256"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"agi.local/office-v6/netkernel/pkg/directgw"
	"agi.local/office-v6/netkernel/pkg/edgecache"
	"agi.local/office-v6/netkernel/pkg/quota"
)

func TestKernelHTTP(t *testing.T) {
	dir := t.TempDir()
	marker := filepath.Join(dir, "enabled")
	write := func(path, s string) {
		t.Helper()
		if err := os.WriteFile(path, []byte(s), 0600); err != nil {
			t.Fatal(err)
		}
	}
	write(marker, "")
	write(filepath.Join(dir, "a.bin"), "direct")
	sha := fmt.Sprintf("%x", sha256.Sum256([]byte("direct")))
	path := "/asset/" + sha + "/demo/a.bin"
	const origin = "https://portal.example"
	k, err := New(Config{
		Origin: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.Header.Get("Authorization") != "" {
				t.Error("ticket forwarded")
			}
			w.Header().Set("Content-Length", "6")
			w.Write([]byte("origin"))
		}),
		Cache: edgecache.Config{Dir: t.TempDir()}, Marker: marker,
		Direct: directgw.Config{Root: dir, App: "demo", Origin: origin, Version: "v1", Key: []byte(strings.Repeat("z", 32)), Files: map[string]string{"a.bin": sha}},
		Quota:  quota.Config{Limit: 30},
	})
	if err != nil {
		t.Fatal(err)
	}
	defer k.Close()
	token, err := k.Issue(path)
	if err != nil {
		t.Fatal(err)
	}
	s := httptest.NewServer(k)
	defer s.Close()
	get := func(p, ticket, want string, code int) http.Header {
		t.Helper()
		req, err := http.NewRequest("GET", s.URL+p, nil)
		if err != nil {
			t.Fatal(err)
		}
		if ticket != "" {
			req.Header.Set("Authorization", "Bearer "+ticket)
		}
		req.Header.Set("Origin", origin)
		res, err := s.Client().Do(req)
		if err != nil {
			t.Fatal(err)
		}
		defer res.Body.Close()
		body, err := io.ReadAll(res.Body)
		if err != nil || string(body) != want || res.StatusCode != code {
			t.Fatalf("%s status=%d body=%q err=%v", p, res.StatusCode, body, err)
		}
		return res.Header
	}
	if get(path, token, "direct", 200).Get("X-Office-Path") != "direct" {
		t.Fatal("not direct")
	}
	get(path, token+"X", "", 401)
	if k.Meter.Usage().Used != 0 {
		t.Fatal("charged direct")
	}
	before := time.Now()
	if err := os.Remove(marker); err != nil {
		t.Fatal(err)
	}
	if get(path, token, "origin", 200).Get("X-Office-Path") != "origin" {
		t.Fatal("not origin")
	}
	t.Logf("remove through loopback HTTP body = %v", time.Since(before))
	get(path, token+"X", "", 401)
	write(marker, "")
	get(path, token, "direct", 200)
	for _, want := range []string{"miss", "hit"} {
		if got := get("/index.html", "", "origin", 200).Get("X-Office-Cache"); got != want {
			t.Fatal(got)
		}
	}
	for range 2 {
		if got := get("/status.json", "", "origin", 200).Get("X-Office-Cache"); got != "bypass" {
			t.Fatal(got)
		}
	}
	get("/index.html", "", "", 429)
	get(path, token, "direct", 200)
	if u := k.Meter.Usage(); u.Used != 30 || u.Reserved != 0 {
		t.Fatal(u)
	}
}
