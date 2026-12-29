package quota

import (
	"net/http"
	"net/http/httptest"
	"net/http/httputil"
	"net/url"
	"slices"
	"sync"
	"testing"
)

func TestTenTB(t *testing.T) {
	var alerts []int
	m, err := New(Config{Alert: func(p int, u Usage) { alerts = append(alerts, p) }})
	if err != nil {
		t.Fatal(err)
	}
	h := m.Wrap(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Length", "4")
		w.Write([]byte("body"))
	}))
	get := func() int {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest("GET", "/", nil))
		return w.Code
	}
	if get() != 200 {
		t.Fatal("first request")
	}
	sample := m.Usage().Local
	if get() != 200 {
		t.Fatal("second request")
	}
	for _, total := range []int64{8_000_000_000_000, 9_000_000_000_000, DefaultLimit - 8, DefaultLimit - 8, 100} {
		if err := m.Merge(total, sample); err != nil {
			t.Fatal(err)
		}
	}
	if m.Usage().Used != DefaultLimit-4 || get() != 200 || get() != 429 || !slices.Equal(alerts, []int{80, 90, 100}) {
		t.Fatal(m.Usage(), alerts)
	}
	t.Logf("usage=%+v alerts=%v next=429", m.Usage(), alerts)
	if m.Merge(0, 100) == nil {
		t.Fatal("invalid watermark")
	}
}

func TestConcurrent(t *testing.T) {
	m, _ := New(Config{Limit: 101})
	h := m.Wrap(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Length", "5")
		w.Write([]byte("hello"))
	}))
	var wg sync.WaitGroup
	for range 80 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			w := httptest.NewRecorder()
			h.ServeHTTP(w, httptest.NewRequest("GET", "/", nil))
			if w.Code != 200 && w.Code != 429 || w.Code == 429 && w.Body.Len() != 0 {
				t.Errorf("response %v", w)
			}
		}()
	}
	wg.Wait()
	if u := m.Usage(); u.Used != 100 || u.Reserved != 0 {
		t.Fatal(u)
	}
}

func TestStreaming(t *testing.T) {
	m, _ := New(Config{Limit: 5})
	h := m.Wrap(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("abc"))
		if r.Method == "GET" && m.Usage().Used != 3 {
			t.Fatal(m.Usage())
		}
	}))
	for _, method := range []string{"HEAD", "GET", "GET"} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest(method, "/", nil))
		if method == "HEAD" && m.Usage().Used != 0 {
			t.Fatal("HEAD charged")
		}
	}
	if m.Usage().Used != 3 {
		t.Fatal(m.Usage())
	}
}

func BenchmarkAccount(b *testing.B) {
	m, _ := New(Config{Limit: 1 << 62})
	for b.Loop() {
		if !m.reserve(4096) {
			b.Fatal("full")
		}
		m.settle(4096, 4096)
	}
}

func BenchmarkTenTBAlerts(b *testing.B) {
	for b.Loop() {
		var alerts int
		m, _ := New(Config{Alert: func(_ int, _ Usage) { alerts++ }})
		if err := m.Merge(DefaultLimit, 0); err != nil || alerts != 3 {
			b.Fatal(err, alerts)
		}
	}
}

func TestReverseProxyLimit(t *testing.T) {
	up := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Length", "5")
		w.Write([]byte("hello"))
	}))
	defer up.Close()
	u, err := url.Parse(up.URL)
	if err != nil {
		t.Fatal(err)
	}
	m, _ := New(Config{Limit: 4})
	proxy := httptest.NewServer(m.Wrap(httputil.NewSingleHostReverseProxy(u)))
	defer proxy.Close()
	resp, err := proxy.Client().Get(proxy.URL)
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != 429 || resp.ContentLength != 0 || m.Usage().Used != 0 {
		t.Fatal(resp, m.Usage())
	}
}
