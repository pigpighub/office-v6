package router

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
	"time"
)

func TestRollback(t *testing.T) {
	file := filepath.Join(t.TempDir(), "enabled")
	start, finish, done := make(chan struct{}), make(chan struct{}), make(chan struct{})
	r := Router{Marker: file, Direct: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("first"))
		close(start)
		<-finish
		w.Write([]byte("last"))
	}), Origin: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.Write([]byte("origin")) })}
	if err := os.WriteFile(file, nil, 0600); err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest("GET", "/", nil)
	old := httptest.NewRecorder()
	go func() { defer close(done); r.ServeHTTP(old, req) }()
	<-start
	now := httptest.NewRecorder()
	before := time.Now()
	err := os.Remove(file)
	r.ServeHTTP(now, req)
	elapsed := time.Since(before)
	close(finish)
	<-done
	t.Logf("remove through origin response = %v; in-flight = %q", elapsed, old.Body.String())
	if err != nil || elapsed >= 10*time.Millisecond || now.Body.String() != "origin" || now.Header().Get("X-Office-Path") != "origin" || old.Body.String() != "firstlast" || old.Header().Get("X-Office-Path") != "direct" {
		t.Fatal(err, elapsed, now, old)
	}
	if err := os.WriteFile(file, nil, 0600); err != nil || !r.Enabled() {
		t.Fatal("restore failed", err)
	}
}

func BenchmarkRoute(b *testing.B) {
	r := Router{Marker: filepath.Join(b.TempDir(), "enabled")}
	if err := os.WriteFile(r.Marker, nil, 0600); err != nil {
		b.Fatal(err)
	}
	for b.Loop() {
		if !r.Enabled() {
			b.Fatal("missing marker")
		}
	}
}

func TestSwitchLatency(t *testing.T) {
	file := filepath.Join(t.TempDir(), "enabled")
	r := Router{Marker: file, Origin: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(204) })}
	req := httptest.NewRequest("GET", "/", nil)
	var worst, total time.Duration
	const count = 64
	for range count {
		if err := os.WriteFile(file, nil, 0600); err != nil || !r.Enabled() {
			t.Fatal("enable", err)
		}
		out := httptest.NewRecorder()
		if err := os.Remove(file); err != nil {
			t.Fatal(err)
		}
		begin := time.Now()
		r.ServeHTTP(out, req)
		elapsed := time.Since(begin)
		if out.Code != 204 || out.Header().Get("X-Office-Path") != "origin" {
			t.Fatal("stale selection")
		}
		total += elapsed
		worst = max(worst, elapsed)
	}
	t.Logf("first dispatch after removal: n=%d mean=%v max=%v", count, total/count, worst)
	if worst >= 10*time.Millisecond {
		t.Fatal("switch exceeded 10ms")
	}
}
