package main

import (
	"bytes"
	"crypto/ed25519"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"agi.local/office-v6/federation"
	"agi.local/office-v6/fhs"
	"agi.local/office-v6/gateway"
)

func TestFederationRoutes(t *testing.T) {
	must := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}
	root, err := fhs.Open(t.TempDir(), true)
	must(err)
	defer root.Close()
	pub, _, err := ed25519.GenerateKey(nil)
	must(err)
	catalog, err := gateway.New(root, pub)
	must(err)
	const roster = "etc/nodes.json"
	example, err := os.ReadFile("../../federation/nodes.example.json")
	must(err)
	var nodes []federation.Node
	must(json.Unmarshal(example, &nodes))
	keys := make(map[string]ed25519.PrivateKey)
	for i, n := range nodes {
		pub, key, err := ed25519.GenerateKey(nil)
		must(err)
		nodes[i].PublicKey, keys[n.ID] = pub, key
	}
	cfg := federation.Config{QuotaFile: "../../federation/testdata/sg-outbound-quota.json", StaleAfter: 15 * time.Second}
	start := func() (http.Handler, func()) {
		t.Helper()
		engine, err := loadFederation(root, "", cfg)
		must(err)
		h, closeAll, err := assemble(root, catalog, nil, "http://127.0.0.1", 0, engine)
		must(err)
		return h, closeAll
	}
	h, stop := start()
	get := func(path string, want ...string) string {
		t.Helper()
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest(http.MethodGet, path, nil))
		if w.Code != 200 || w.Header().Get("Cache-Control") != "no-store" {
			t.Fatalf("%s: HTTP %d, headers %v", path, w.Code, w.Header())
		}
		for _, s := range want {
			if !strings.Contains(w.Body.String(), s) {
				t.Errorf("%s: missing %q", path, s)
			}
		}
		return w.Body.String()
	}
	post := func(id, signer string, at time.Time, want int) {
		t.Helper()
		beat := federation.Heartbeat{NodeID: id, TimestampMS: at.UnixMilli()}
		if id == "4060" {
			beat.DirectGatewayReady = true
			beat.Hostlock = &federation.Slots{Used: 3, Max: 6}
		}
		body, sig, err := federation.Sign(beat, keys[signer])
		must(err)
		req := httptest.NewRequest(http.MethodPost, federation.HeartbeatPath, bytes.NewReader(body))
		req.Header.Set(federation.SignatureHeader, base64.StdEncoding.EncodeToString(sig))
		w := httptest.NewRecorder()
		h.ServeHTTP(w, req)
		if w.Code != want {
			t.Fatalf("%s signed by %s: HTTP %d, want %d", id, signer, w.Code, want)
		}
	}
	get("/nodes", "0 / 6 在线", "未配置节点公钥", "10 TB")
	post("4060", "4060", time.Now(), 401)
	stop()
	if _, err := loadFederation(root, "missing-nodes.json", cfg); err == nil {
		t.Fatal("missing explicit roster accepted")
	}
	must(root.WriteFile(roster, example, 0600))
	if _, err := loadFederation(root, "", cfg); err == nil {
		t.Fatal("blank public keys accepted")
	}
	data, err := json.Marshal(nodes)
	must(err)
	must(root.WriteFile(roster, data, 0600))
	h, stop = start()
	defer stop()
	for _, path := range []string{"/", "/production", "/admin"} {
		get(path, `href="/nodes">节点</a>`)
	}
	now := time.Now()
	post("4060", "2060", now, 401)
	post("4060", "4060", now.Add(-20*time.Second), 204)
	get("/nodes", `class="fed-node fed-stale" data-node="4060"`, "已离线", "grayscale(1)", "状态未知")
	for _, n := range nodes {
		post(n.ID, n.ID, now, 204)
	}
	post("4060", "4060", now, 401)
	var summary federation.Summary
	raw := get(federation.SummaryPath)
	must(json.Unmarshal([]byte(raw), &summary))
	if !summary.HeartbeatEnabled || len(summary.Nodes) != 6 || len(summary.StaleNodes) != 0 ||
		!summary.DirectGatewayReady || summary.Quota == nil || summary.Quota.LimitGB != 10240 ||
		summary.FactorySlotsUsed == nil || *summary.FactorySlotsUsed != 3 || strings.Contains(raw, "public_key") {
		t.Fatal(raw)
	}
	page := get("/nodes", "<!doctype html>", "--ag-canvas", `href="/nodes" aria-current="page"`,
		`http-equiv="refresh" content="15"`, "6 / 6 在线", "主节点", "计算节点", "备份节点", "边缘节点",
		"新加坡 · 公网出流量 · 10 TB", "297.13 / 10240 GB", "2.90%", "4060 · 工厂槽位", "3 / 6", "已就绪")
	if strings.Count(page, `class="fed-node"`) != 6 || strings.Count(page, `aria-current="page"`) != 1 {
		t.Fatal("incorrect online node count or active navigation")
	}
	if strings.Contains(get("/nodes?refresh=off", "恢复自动刷新"), `http-equiv="refresh"`) {
		t.Fatal("auto-refresh still active")
	}
}
