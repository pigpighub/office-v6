package netkernel

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync/atomic"
	"testing"
)

func TestConfigAndUpstream(t *testing.T) {
	var calls atomic.Int32
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls.Add(1)
		w.Header().Set("Content-Type", "text/html")
		io.WriteString(w, "<p>ok</p>")
	}))
	defer upstream.Close()
	root := t.TempDir()
	if err := os.WriteFile(filepath.Join(root, "a.bin"), []byte("abc"), 0600); err != nil {
		t.Fatal(err)
	}
	cache := t.TempDir()
	file := filepath.Join(t.TempDir(), "kernel.json")
	cfg, err := json.Marshal(map[string]any{
		"Root": root, "CacheDir": cache, "Marker": filepath.Join(root, "enabled"),
		"Origin": "https://portal.example", "Upstream": upstream.URL, "App": "demo", "Version": "v1",
		"Files":    map[string]string{"a.bin": "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"},
		"Snapshot": 10_000_000_000_000 - 18,
	})
	if err != nil {
		t.Fatal(err)
	}
	if err = os.WriteFile(file, cfg, 0600); err != nil {
		t.Fatal(err)
	}
	t.Setenv("OFFICEOS_DIRECT_ROUTE_KEY", strings.Repeat("x", 32))
	err = run(file, func(h http.Handler) error {
		srv := httptest.NewServer(h)
		defer srv.Close()
		for _, code := range []int{200, 200, 429} {
			res, err := srv.Client().Get(srv.URL + "/")
			if err != nil {
				return err
			}
			body, err := io.ReadAll(res.Body)
			res.Body.Close()
			if err != nil || res.StatusCode != code || code == 200 && string(body) != "<p>ok</p>" {
				t.Fatalf("status=%d body=%q err=%v", res.StatusCode, body, err)
			}
		}
		return nil
	})
	if err != nil || calls.Load() != 1 {
		t.Fatal(err, calls.Load())
	}
	if entries, err := os.ReadDir(cache); err != nil || len(entries) != 0 {
		t.Fatal("cleanup", entries, err)
	}
}
