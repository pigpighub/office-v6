package main

import (
	"bytes"
	"crypto/ed25519"
	"crypto/rand"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"runtime"
	"slices"
	"sync"
	"testing"
	"time"

	"agi.local/office-v6/bus"
	"agi.local/office-v6/federation"
	"agi.local/office-v6/fhs"
	"agi.local/office-v6/gateway"
)

const mountsPath = "/api/v1/production/mounts"

var mixedPaths = []string{"/", "/admin", "/production", "/live/", mountsPath}

func TestLoopbackListener(t *testing.T) {
	ln, err := listenLoopback(0)
	requireOK(t, err)
	addr := ln.Addr().(*net.TCPAddr)
	requireOK(t, ln.Close())
	if addr.IP.String() != "127.0.0.1" || addr.Port == 0 {
		t.Fatalf("unexpected listen address: %s", addr)
	}
	again, err := listenLoopback(addr.Port)
	requireOK(t, err)
	requireOK(t, again.Close())
}

type stressClient struct {
	*http.Client
	base, token string
}

func newStressClient(base, token string) stressClient {
	return stressClient{&http.Client{
		Transport:     &http.Transport{},
		Timeout:       45 * time.Second,
		CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
	}, base, token}
}

func requireOK(t testing.TB, err error) {
	t.Helper()
	if err != nil {
		t.Fatal(err)
	}
}

func stressServer(t testing.TB) (stressClient, *os.Root, ed25519.PrivateKey) {
	root, err := fhs.Open(t.TempDir(), true)
	requireOK(t, err)
	t.Cleanup(func() { requireOK(t, root.Close()) })
	pub, key, err := ed25519.GenerateKey(nil)
	requireOK(t, err)
	catalog, err := gateway.New(root, pub)
	requireOK(t, err)
	token := rand.Text()
	t.Setenv("AIP_PORTAL_TOKEN", token)
	ln, err := listenLoopback(0)
	requireOK(t, err)
	t.Cleanup(func() { ln.Close() })
	engine, err := loadFederation(root, "", federation.Config{})
	requireOK(t, err)
	h, closeAll, err := assemble(root, catalog, bus.New(64), "http://"+ln.Addr().String(), 0, engine)
	requireOK(t, err)
	t.Cleanup(closeAll)
	srv := &httptest.Server{Listener: ln, Config: &http.Server{Handler: h}}
	srv.Start()
	t.Cleanup(srv.Close)
	c := newStressClient(srv.URL, token)
	t.Cleanup(c.CloseIdleConnections)
	return c, root, key
}

func (c stressClient) request(method, path string, reg *gateway.Registration) ([]byte, string, error) {
	var body []byte
	if method == "POST" {
		var err error
		body, err = json.Marshal(reg)
		if err != nil {
			return nil, "", err
		}
	}
	req, err := http.NewRequest(method, c.base+path, bytes.NewReader(body))
	if err != nil {
		return nil, "", err
	}
	if reg != nil {
		req.Header.Set("Authorization", "Bearer "+c.token)
		req.Header.Set("X-AIP-Stamp-SHA256", reg.Digest)
		req.Header.Set("Content-Type", "application/json")
	}
	resp, err := c.Do(req)
	if err != nil {
		return nil, "", err
	}
	defer resp.Body.Close()
	b, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, "", err
	}
	want := 200
	if method == "DELETE" {
		want = 204
	}
	if resp.StatusCode != want {
		return nil, "", fmt.Errorf("%s %s: %s", method, path, resp.Status)
	}
	return b, resp.Header.Get("X-Office-Cache"), nil
}

func checkMounts(b []byte, regs []gateway.Registration) error {
	var list struct {
		Items   []gateway.App `json:"items"`
		Partial *bool         `json:"partial"`
	}
	if err := json.Unmarshal(b, &list); err != nil {
		return err
	}
	if list.Partial == nil || *list.Partial || list.Items == nil || len(list.Items) != len(regs) {
		return fmt.Errorf("expected %d complete mounts, got %s", len(regs), b)
	}
	want := make(map[string]string, len(regs))
	for _, reg := range regs {
		want[reg.ID] = reg.Digest
	}
	for _, app := range list.Items {
		if digest, ok := want[app.ID]; !ok || digest != app.Digest {
			return fmt.Errorf("unexpected mount %s %s", app.ID, app.Digest)
		}
		delete(want, app.ID)
	}
	return nil
}

func (c stressClient) read(path string, regs []gateway.Registration) error {
	b, cache, err := c.request("GET", path, nil)
	if err != nil {
		return err
	}
	if path == mountsPath {
		return checkMounts(b, regs)
	}
	if path == "/live/" && cache != "hit" {
		return fmt.Errorf("cache=%q", cache)
	}
	title := map[string]string{"/": "OfficeOS v6", "/admin": "管理站", "/production": "生产总站", "/live/": "公开成果"}[path]
	if !bytes.Contains(b, []byte("<title>"+title)) || !bytes.Contains(b, []byte("</html>")) {
		return fmt.Errorf("unexpected page for %s (%d bytes)", path, len(b))
	}
	return nil
}

func (c stressClient) prime(t testing.TB) {
	t.Helper()
	_, cache, err := c.request("GET", "/live/", nil)
	requireOK(t, err)
	if cache != "miss" {
		t.Fatalf("cold cache=%q", cache)
	}
	requireOK(t, c.read("/live/", nil))
}

// Cold bursts include 1,000 simultaneous dials. Warm bursts build a separate
// keep-alive connection for each worker before releasing the same barrier.
func (c stressClient) burst(t *testing.T, regs []gateway.Registration, warm bool) {
	const n = 1000
	dials := make(chan struct{}, 16)
	times := make([]time.Duration, n)
	errs := make([]error, n)
	start := make(chan struct{})
	var ready, done sync.WaitGroup
	ready.Add(n)
	for i := range n {
		done.Go(func() {
			path := mixedPaths[i%len(mixedPaths)]
			worker := newStressClient(c.base, c.token)
			defer worker.CloseIdleConnections()
			if warm {
				dials <- struct{}{}
				_, _, errs[i] = worker.request("GET", "/api/v1/quota", nil)
				<-dials
			}
			ready.Done()
			<-start
			if errs[i] != nil {
				errs[i] = fmt.Errorf("connection warmup: %w", errs[i])
				return
			}
			then := time.Now()
			errs[i] = worker.read(path, regs)
			times[i] = time.Since(then)
		})
	}
	ready.Wait()
	then := time.Now()
	close(start)
	done.Wait()
	elapsed := time.Since(then)
	failures := 0
	for _, err := range errs {
		if err != nil {
			if failures < 5 {
				t.Error(err)
			}
			failures++
		}
	}
	slices.Sort(times)
	percentile := func(p int) time.Duration { return times[(n*p+99)/100-1] }
	t.Logf("warm=%t mounts=%d requests=%d errors=%d wall=%s p50=%s p95=%s p99=%s", warm, len(regs), n, failures, elapsed, percentile(50), percentile(95), percentile(99))
	if failures != 0 {
		t.FailNow()
	}
}

func (c stressClient) change(t *testing.T, method string, regs []gateway.Registration) {
	t.Helper()
	var wg sync.WaitGroup
	for _, reg := range regs {
		wg.Go(func() {
			b, _, err := c.request(method, "/api/v1/production/apps/"+reg.ID+"/mount", &reg)
			if err != nil {
				t.Error(err)
				return
			}
			if method == "POST" {
				var got gateway.Registration
				if json.Unmarshal(b, &got) != nil || got.ID != reg.ID || got.Digest != reg.Digest || !bytes.Equal(got.Stamp, reg.Stamp) {
					t.Errorf("registration mismatch: %s", reg.ID)
				}
			}
		})
	}
	wg.Wait()
	if t.Failed() {
		t.FailNow()
	}
}

func (c stressClient) storm(t *testing.T, regs []gateway.Registration, checkpoint func(int)) {
	for round := 1; round <= 50; round++ {
		c.change(t, "POST", regs)
		requireOK(t, c.read(mountsPath, regs))
		c.change(t, "DELETE", regs)
		requireOK(t, c.read(mountsPath, nil))
		if round%10 == 0 {
			checkpoint(round)
		}
	}
	t.Logf("rounds=50 registrations=%d deletions=%d final=0 partial=false", 50*len(regs), 50*len(regs))
}

func liveHeap() uint64 {
	// Drop cached sync.Pool objects before measuring retained Go heap.
	runtime.GC()
	runtime.GC()
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	return m.HeapAlloc
}

func TestStress(t *testing.T) {
	before := runtime.NumGoroutine()
	initial := liveHeap()
	// The subtest's cleanups close the transport, server, cache and ledger
	// before measuring the process again.
	t.Run("HTTP", func(t *testing.T) {
		c, r, key := stressServer(t)
		regs := []gateway.Registration{signedProof(t, r, key, "stress-a"), signedProof(t, r, key, "stress-b")}
		c.prime(t)
		c.burst(t, nil, false)
		c.burst(t, nil, true)
		var warm uint64
		c.storm(t, regs, func(round int) {
			heap := liveHeap()
			t.Logf("round=%d HeapAlloc=%d", round, heap)
			if round == 10 {
				warm = heap
			}
			const heapTolerance = 4 << 20
			if round == 50 && heap > warm+heapTolerance {
				t.Errorf("retained heap grew by %d bytes after warmup", heap-warm)
			}
		})
	})
	end := time.Now().Add(5 * time.Second)
	for runtime.NumGoroutine() > before && time.Now().Before(end) {
		time.Sleep(25 * time.Millisecond)
	}
	afterHeap := liveHeap()
	after := runtime.NumGoroutine()
	t.Logf("goroutines=%d->%d delta=%+d HeapAlloc=%d->%d", before, after, after-before, initial, afterHeap)
	if after-before > 2 {
		t.Errorf("goroutine delta %d exceeds 2", after-before)
	}
}

func BenchmarkMixedHTTP(b *testing.B) {
	c, _, _ := stressServer(b)
	c.prime(b)
	b.ReportAllocs()
	b.ResetTimer()
	b.RunParallel(func(pb *testing.PB) {
		i := 0
		for pb.Next() {
			if err := c.read(mixedPaths[i%len(mixedPaths)], nil); err != nil {
				b.Error(err)
				return
			}
			i++
		}
	})
}
