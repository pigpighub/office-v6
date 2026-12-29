package edgecache

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strconv"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

type discard struct{ h http.Header }

func (d discard) Header() http.Header         { return d.h }
func (d discard) WriteHeader(int)             {}
func (d discard) Write(p []byte) (int, error) { return len(p), nil }

func testCache(t testing.TB, cfg Config) *Cache {
	t.Helper()
	cfg.Dir = t.TempDir()
	c, err := New(cfg)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		if err := c.Close(); err != nil {
			t.Error(err)
		}
	})
	return c
}

func serve(h http.Handler, path string, headers http.Header) *httptest.ResponseRecorder {
	w := httptest.NewRecorder()
	r := httptest.NewRequest("GET", path, nil)
	for k, v := range headers {
		r.Header[k] = v
	}
	h.ServeHTTP(w, r)
	return w
}

func TestCache(t *testing.T) {
	c := testCache(t, Config{})
	var calls int
	h := c.Wrap(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls++
		if r.URL.Path == "/session" {
			w.Header().Set("Set-Cookie", "a=b")
		}
		if r.URL.Path == "/private" {
			w.Header().Add("Cache-Control", "public")
			w.Header().Add("Cache-Control", "no-store")
		}
		fmt.Fprintf(w, "page-%d", calls)
	}))
	if c.cfg.TTL != 2*time.Hour {
		t.Fatal("ttl")
	}
	for _, path := range []string{"/", "/dir/", "/dir/index.html"} {
		first := serve(h, path, nil)
		next := serve(h, path, nil)
		if first.Body.String() != next.Body.String() || next.Header().Get("X-Office-Cache") != "hit" {
			t.Fatal(path, first, next)
		}
		tag := next.Header().Get("ETag")
		if tag == "" || serve(h, path, http.Header{"If-None-Match": {tag}}).Code != 304 {
			t.Fatal("etag")
		}
		if w := serve(h, path, http.Header{"Range": {"bytes=0-1"}}); w.Code != 206 || w.Body.String() != "pa" {
			t.Fatal(w)
		}
		if w := serve(h, path, http.Header{"Range": {"bytes=30-"}}); w.Code != 416 {
			t.Fatal(w)
		}
	}
	if s := c.Stats(); s.Entries != 3 || s.Memory == 0 || s.Disk == 0 {
		t.Fatal(s)
	}
	for _, path := range []string{"/data.json", "/info.JSON", "/data.json?rev=1", "/session", "/private"} {
		n := calls
		serve(h, path, nil)
		serve(h, path, nil)
		if calls != n+2 {
			t.Fatal(path, "cached")
		}
		t.Logf("%s origin calls=%d", path, calls-n)
	}
	n := calls
	serve(h, "/", http.Header{"Cookie": {"a=b"}})
	serve(h, "/", http.Header{"Authorization": {"Bearer abc"}})
	if calls != n+2 {
		t.Fatal("credentialed cache hit")
	}
}

func TestExpiryAndShortWrite(t *testing.T) {
	c := testCache(t, Config{TTL: time.Millisecond})
	h := c.Wrap(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/short" {
			w.Header().Set("Content-Length", "20")
		}
		w.Write([]byte("abc"))
	}))
	serve(h, "/short", nil)
	if c.Stats() != (Stats{}) {
		t.Fatal(c.Stats())
	}
	serve(h, "/", nil)
	time.Sleep(3 * time.Millisecond)
	if w := serve(h, "/", nil); w.Header().Get("X-Office-Cache") != "miss" {
		t.Fatal(w)
	}
}

func TestFiveGiBLRU(t *testing.T) {
	c := testCache(t, Config{})
	const gib = 1 << 30
	if c.cfg.Capacity != 5*gib {
		t.Fatal(c.cfg)
	}
	// Stream full bodies through the handler. Discard only the client-side copy.
	block := make([]byte, 1<<20)
	calls := map[string]int{}
	h := c.Wrap(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls[r.URL.Path]++
		n := 1024
		if r.URL.Path == "/six" {
			n = 1
		}
		w.Header().Set("Content-Length", strconv.Itoa(n*len(block)))
		w.Header().Set("ETag", "\"v1\"")
		for range n {
			if _, err := w.Write(block); err != nil {
				t.Fatal(err)
			}
		}
	}))
	get := func(path string) string {
		r := httptest.NewRequest("GET", path, nil)
		d := discard{make(http.Header)}
		h.ServeHTTP(d, r)
		return d.Header().Get("X-Office-Cache")
	}
	for _, p := range []string{"/one", "/two", "/three", "/four", "/five"} {
		get(p)
	}
	full := c.Stats()
	if full.Disk != 5*gib || full.Entries != 5 {
		t.Fatal(full)
	}
	if w := serve(h, "/one", http.Header{"Range": {"bytes=0-0"}}); w.Code != 206 || w.Body.Len() != 1 {
		t.Fatal("disk range")
	}
	get("/six")
	after := c.Stats()
	files, err := os.ReadDir(c.dir)
	if err != nil {
		t.Fatal(err)
	}
	var size int64
	for _, file := range files {
		st, err := file.Info()
		if err != nil {
			t.Fatal(err)
		}
		size += st.Size()
	}
	if after.Disk != 4*gib+1<<20 || size != after.Disk || after.Entries != 5 || c.byKey["example.com\x00/two"] != nil || c.byKey["example.com\x00/one"] == nil {
		t.Fatal(after, size, calls)
	}
	t.Logf("full=%+v after=%+v on-disk=%d B; /one retained, /two evicted", full, after, size)
}

func TestConcurrent(t *testing.T) {
	c := testCache(t, Config{Capacity: 4096, Memory: 512})
	var wg sync.WaitGroup
	var calls atomic.Int64
	h := c.Wrap(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { calls.Add(1); w.Write(make([]byte, 256)) }))
	for i := range 8 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range 40 {
				w := serve(h, fmt.Sprintf("/%d", (i+j)%24), nil)
				if w.Code != 200 || w.Body.Len() != 256 {
					t.Errorf("status %d len %d", w.Code, w.Body.Len())
				}
				if s := c.Stats(); s.Disk+s.Memory > 4096 || s.Memory > 512 {
					t.Errorf("over limit %+v", s)
				}
			}
		}()
	}
	wg.Wait()
}

func BenchmarkHit(b *testing.B) {
	for _, size := range []int{4096, 512 << 10} {
		b.Run(strconv.Itoa(size), func(b *testing.B) {
			c := testCache(b, Config{})
			payload := make([]byte, size)
			h := c.Wrap(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.Write(payload) }))
			req := httptest.NewRequest("GET", "/index.html", nil)
			out := discard{make(http.Header)}
			h.ServeHTTP(out, req)
			b.SetBytes(int64(size))
			for b.Loop() {
				clear(out.h)
				h.ServeHTTP(out, req)
			}
			if out.h.Get("X-Office-Cache") != "hit" {
				b.Fatal("miss")
			}
		})
	}
}

func BenchmarkJSONBypass(b *testing.B) {
	c := testCache(b, Config{})
	var calls int
	h := c.Wrap(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { calls++; w.Write([]byte("{}")) }))
	req := httptest.NewRequest("GET", "/state.json", nil)
	out := discard{make(http.Header)}
	for b.Loop() {
		h.ServeHTTP(out, req)
	}
	if calls != b.N || c.Stats().Entries != 0 {
		b.Fatal("cached JSON")
	}
}

func TestDisconnectAfterBody(t *testing.T) {
	for _, tc := range []struct{ length, want string }{{"3", "hit"}, {"4", "miss"}, {"", "miss"}} {
		t.Run("length="+tc.length, func(t *testing.T) {
			c := testCache(t, Config{})
			ctx, cancel := context.WithCancel(t.Context())
			defer cancel()
			h := c.Wrap(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				if tc.length != "" {
					w.Header().Set("Content-Length", tc.length)
				}
				w.Write([]byte("abc"))
				cancel()
			}))
			h.ServeHTTP(httptest.NewRecorder(), httptest.NewRequestWithContext(ctx, "GET", "/live/", nil))
			if got := serve(h, "/live/", nil).Header().Get("X-Office-Cache"); got != tc.want {
				t.Fatalf("got %s, want %s", got, tc.want)
			}
		})
	}
}

func TestPendingPublication(t *testing.T) {
	c := testCache(t, Config{})
	bodyWritten, finish := make(chan struct{}), make(chan struct{})
	var calls atomic.Int32
	h := c.Wrap(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		n := calls.Add(1)
		w.Header().Set("Content-Length", "3")
		w.Write([]byte("abc"))
		if n == 1 {
			close(bodyWritten)
			<-finish
		}
	}))
	done := make(chan struct{})
	go func() { defer close(done); serve(h, "/live/", nil) }()
	<-bodyWritten
	time.AfterFunc(20*time.Millisecond, func() { close(finish) })
	second := serve(h, "/live/", nil)
	<-done
	if calls.Load() != 1 || second.Header().Get("X-Office-Cache") != "hit" || second.Body.String() != "abc" {
		t.Fatal(calls.Load(), second)
	}
}
