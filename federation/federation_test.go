package federation

import (
	"bytes"
	"crypto/ed25519"
	"encoding/base64"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"slices"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

func must[T any](t *testing.T, v T, err error) T {
	t.Helper()
	if err != nil {
		t.Fatal(err)
	}
	return v
}

func read(t *testing.T, path string) []byte {
	t.Helper()
	b, err := os.ReadFile(path)
	return must(t, b, err)
}

func roster(t *testing.T) (Config, map[string]ed25519.PrivateKey) {
	t.Helper()
	cfg := Config{FactoryID: "4060", StaleAfter: 15 * time.Second, ReplayWindow: 5 * time.Second}
	if err := json.Unmarshal(read(t, "nodes.example.json"), &cfg.Nodes); err != nil {
		t.Fatal(err)
	}
	keys := make(map[string]ed25519.PrivateKey)
	for i, n := range cfg.Nodes {
		pub, key, err := ed25519.GenerateKey(nil)
		if err != nil {
			t.Fatal(err)
		}
		cfg.Nodes[i].PublicKey = pub
		keys[n.ID] = key
	}
	return cfg, keys
}

func newEngine(t *testing.T, cfg Config) *Engine {
	t.Helper()
	e, err := New(cfg)
	return must(t, e, err)
}

func sign(t *testing.T, h Heartbeat, k ed25519.PrivateKey) ([]byte, []byte) {
	t.Helper()
	b, sig, err := Sign(h, k)
	if err != nil {
		t.Fatal(err)
	}
	return b, sig
}

func post(handler http.Handler, b, sig []byte) int {
	r := httptest.NewRequest(http.MethodPost, HeartbeatPath, bytes.NewReader(b))
	r.Header.Set(SignatureHeader, base64.StdEncoding.EncodeToString(sig))
	w := httptest.NewRecorder()
	handler.ServeHTTP(w, r)
	return w.Code
}

func get(t *testing.T, handler http.Handler, path string) string {
	t.Helper()
	w := httptest.NewRecorder()
	handler.ServeHTTP(w, httptest.NewRequest(http.MethodGet, path, nil))
	if w.Code != 200 || w.Header().Get("Cache-Control") != "no-store" {
		t.Fatalf("%s: %d %s", path, w.Code, w.Body.String())
	}
	return w.Body.String()
}

func TestSixNodesHTTP(t *testing.T) {
	cfg, keys := roster(t)
	cfg.QuotaFile = "testdata/sg-outbound-quota.json"
	e := newEngine(t, cfg)
	srv := httptest.NewServer(e.Handler())
	defer srv.Close()
	now := time.Now().UnixMilli()
	start := make(chan struct{})
	var wg sync.WaitGroup
	for _, n := range cfg.Nodes {
		h := Heartbeat{NodeID: n.ID, TimestampMS: now}
		if n.ID == "4060" {
			h.Hostlock = &Slots{3, 6}
			h.DirectGatewayReady = true
		}
		b, sig := sign(t, h, keys[n.ID])
		req, err := http.NewRequest(http.MethodPost, srv.URL+HeartbeatPath, bytes.NewReader(b))
		if err != nil {
			t.Fatal(err)
		}
		req.Header.Set(SignatureHeader, base64.StdEncoding.EncodeToString(sig))
		wg.Go(func() {
			<-start
			resp, err := srv.Client().Do(req)
			if err != nil {
				t.Error(err)
				return
			}
			defer resp.Body.Close()
			if resp.StatusCode != 204 {
				t.Errorf("%s: HTTP %d", n.ID, resp.StatusCode)
			}
		})
	}
	for _, p := range []string{SummaryPath, CardsPath} {
		wg.Go(func() {
			<-start
			for range 5 {
				resp, err := srv.Client().Get(srv.URL + p)
				if err != nil {
					t.Error(err)
					return
				}
				_, err = io.Copy(io.Discard, resp.Body)
				resp.Body.Close()
				if resp.StatusCode != 200 || err != nil {
					t.Errorf("%s: HTTP %d: %v", p, resp.StatusCode, err)
				}
			}
		})
	}
	close(start)
	wg.Wait()
	raw := get(t, e.Handler(), SummaryPath)
	var s Summary
	if err := json.Unmarshal([]byte(raw), &s); err != nil {
		t.Fatal(err)
	}
	if len(s.Nodes) != 6 || !strings.Contains(raw, `"stale_nodes":[]`) || !s.DirectGatewayReady || *s.FactorySlotsUsed != 3 || *s.FactorySlotsMax != 6 || s.FactoryStale || s.EgressPercent == nil {
		t.Fatal(raw)
	}
	for i, n := range s.Nodes {
		if n.ID != cfg.Nodes[i].ID || n.Role != cfg.Nodes[i].Role || n.Stale || n.LastSeen.UnixMilli() != now {
			t.Fatal(n)
		}
	}
	cards := get(t, e.Handler(), CardsPath)
	for _, want := range []string{"6 / 6 在线", "已就绪", "3 / 6", "2.90%", "新加坡主力", "硅谷备份", "首尔备份", "香橙派"} {
		if !strings.Contains(cards, want) {
			t.Errorf("missing %s", want)
		}
	}
}

func TestForgedReplayAndWindow(t *testing.T) {
	cfg, keys := roster(t)
	e := newEngine(t, cfg)
	now := time.Now().Truncate(time.Millisecond)
	e.now = func() time.Time { return now }
	handler := e.Handler()
	h := Heartbeat{NodeID: "4060", TimestampMS: now.UnixMilli(), DirectGatewayReady: true}
	b, sig := sign(t, h, keys["4060"])
	check := func(body, s []byte, want int) {
		t.Helper()
		if code := post(handler, body, s); code != want {
			t.Fatalf("got %d want %d, %q", code, want, body[:min(120, len(body))])
		}
	}
	check(b, ed25519.Sign(keys["2060"], b), 401)
	check(bytes.Replace(b, []byte("true"), []byte("false"), 1), sig, 401)
	check(b, nil, 401)
	check(b, sig[:12], 401)
	for _, counts := range []string{`{"max":6}`, `{"used":7,"max":6}`, `{"used":1}`} {
		payload := bytes.Replace(b, []byte(`"direct_gateway_ready":true`), []byte(`"hostlock":`+counts), 1)
		check(payload, ed25519.Sign(keys["4060"], payload), 400)
	}
	check(append(slices.Clone(b), b...), sig, 400)
	check(make([]byte, maxHeartbeat+1), sig, 413)
	for _, offset := range []time.Duration{-cfg.ReplayWindow - time.Millisecond, cfg.ReplayWindow + time.Millisecond} {
		v := h
		v.TimestampMS = now.Add(offset).UnixMilli()
		body, s := sign(t, v, keys["4060"])
		check(body, s, 401)
	}
	if s := e.Summary(); len(s.StaleNodes) != 6 || s.DirectGatewayReady {
		t.Fatal(s)
	}
	check(b, sig, 204)
	check(b, sig, 401)
	h.TimestampMS--
	old, osig := sign(t, h, keys["4060"])
	check(old, osig, 401)
	h.NodeID = "2060"
	illegal, isig := sign(t, h, keys["2060"])
	check(illegal, isig, 400)
	h.NodeID = "unknown"
	unk, usig := sign(t, h, keys["2060"])
	check(unk, usig, 401)
	if s := e.Summary(); len(s.StaleNodes) != 5 || !s.DirectGatewayReady {
		t.Fatal(s)
	}
}

func TestConcurrentReplay(t *testing.T) {
	cfg, keys := roster(t)
	e := newEngine(t, cfg)
	b, sig := sign(t, Heartbeat{NodeID: "4060", TimestampMS: time.Now().UnixMilli()}, keys["4060"])
	var accepted atomic.Int32
	var wg sync.WaitGroup
	for range 32 {
		wg.Go(func() {
			switch err := e.Accept(b, sig); err {
			case nil:
				accepted.Add(1)
			case ErrReplay:
			default:
				t.Error(err)
			}
		})
	}
	wg.Wait()
	if accepted.Load() != 1 {
		t.Fatal(accepted.Load())
	}
}

func TestTimeoutCardsAndRecovery(t *testing.T) {
	cfg, keys := roster(t)
	cfg.Nodes[0].Name = "<script>oops</script>"
	e := newEngine(t, cfg)
	now := time.Now().UTC().Truncate(time.Millisecond)
	e.now = func() time.Time { return now }
	handler := e.Handler()
	beat := func(ts time.Time) {
		b, sig := sign(t, Heartbeat{"4060", ts.UnixMilli(), true, &Slots{0, 6}}, keys["4060"])
		if code := post(handler, b, sig); code != 204 {
			t.Fatal(code)
		}
	}
	beat(now.Add(cfg.ReplayWindow))
	now = now.Add(cfg.StaleAfter - time.Millisecond)
	if s := e.Summary(); s.Nodes[1].Stale || !s.DirectGatewayReady {
		t.Fatal(s)
	}
	now = now.Add(time.Millisecond)
	s := e.Summary()
	if !s.Nodes[1].Stale || !s.FactoryStale || s.DirectGatewayReady || !slices.Contains(s.StaleNodes, "4060") {
		t.Fatal(s)
	}
	html := get(t, handler, CardsPath)
	for _, want := range []string{`class="fed-node fed-stale" data-node="4060"`, "grayscale(1)", "已离线", "未上报", "&lt;script&gt;", "0 / 6"} {
		if !strings.Contains(html, want) {
			t.Errorf("missing %s", want)
		}
	}
	for _, bad := range []string{"http:", "https:", "src=", "href=", "url(", "@import", "<script", "ZgotmplZ"} {
		if strings.Contains(html, bad) {
			t.Errorf("unexpected %q", bad)
		}
	}
	beat(now)
	if strings.Contains(get(t, handler, CardsPath), `fed-stale" data-node="4060"`) {
		t.Fatal("still offline")
	}
}

func TestRosterValidation(t *testing.T) {
	for _, change := range []func(*Config){
		func(c *Config) { c.Nodes[0].ID = c.Nodes[1].ID },
		func(c *Config) { c.Nodes[1].PublicKey = c.Nodes[0].PublicKey },
		func(c *Config) { c.Nodes[0].PublicKey = nil },
		func(c *Config) { c.Nodes[0].Role = "admin" },
		func(c *Config) { c.FactoryID = "seoul" },
		func(c *Config) { c.FactoryID = "missing" },
		func(c *Config) { c.StaleAfter = -1 },
	} {
		cfg, _ := roster(t)
		change(&cfg)
		if _, err := New(cfg); err == nil {
			t.Error("accepted invalid config")
		}
	}
	cfg, keys := roster(t)
	e := newEngine(t, cfg)
	clear(cfg.Nodes[1].PublicKey)
	cfg.Nodes[1].Role = Backup
	b, sig := sign(t, Heartbeat{"4060", time.Now().UnixMilli(), true, &Slots{2, 6}}, keys["4060"])
	if err := e.Accept(b, sig); err != nil {
		t.Fatal(err)
	}
	s := e.Summary()
	*s.FactorySlotsUsed = 5
	*s.Nodes[1].LastSeen = time.Time{}
	if s = e.Summary(); s.Nodes[1].Role != Compute || *s.FactorySlotsUsed != 2 || s.Nodes[1].LastSeen.IsZero() {
		t.Fatal(s)
	}
}
