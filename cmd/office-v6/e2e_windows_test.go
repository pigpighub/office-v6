package main

import (
	"bufio"
	"bytes"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"testing"
	"time"

	"agi.local/office-v6/control"
	"agi.local/office-v6/gateway"
	"agi.local/office-v6/netkernel/pkg/quota"
)

func sha(b []byte) string { return fmt.Sprintf("%x", sha256.Sum256(b)) }

// Run against the delivered executable and the original N03 and 4060 inputs.
func TestN20(t *testing.T) {
	exe := os.Getenv("N20_BINARY")
	if exe == "" {
		t.Skip("set N20_BINARY, N20_PACKAGE, N20_PUB and N03_MANIFEST")
	}
	root := t.TempDir()
	pub, pkg, source := os.Getenv("N20_PUB"), os.Getenv("N20_PACKAGE"), os.Getenv("N03_MANIFEST")
	must := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}
	read := func(path string) []byte { t.Helper(); b, err := os.ReadFile(path); must(err); return b }
	check := func(ok bool, msg string) {
		t.Helper()
		if !ok {
			t.Fatal(msg)
		}
	}
	for _, v := range [][2]string{{pkg, "6f54e45a4a8892616c90741869ff4a7924732ef51e88bf7615ac0439195f016f"}, {pub, "ccf6dfa4ab66148537f7bca11e83cea319983c93100f524a0e26cfad158fc1ba"}} {
		check(sha(read(v[0])) == v[1], "4060 input mismatch")
	}
	t.Logf("binary SHA-256=%s", sha(read(exe)))
	ctx, cancel := context.WithTimeout(t.Context(), 3*time.Minute)
	defer cancel()
	cmd := func(args ...string) *exec.Cmd {
		c := exec.CommandContext(ctx, exe, append(args, "-root", root)...)
		c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000}
		return c
	}
	runCLI := func(args ...string) []byte {
		t.Helper()
		out, err := cmd(args...).CombinedOutput()
		if err != nil {
			t.Fatalf("%s: %v %s", args[0], err, out)
		}
		return out
	}
	runCLI("-init")
	migration := runCLI("migrate", "-manifest", source)
	check(bytes.Equal(migration, read("../../N03-report.json")), "N03 report mismatch")
	dir := filepath.Join(root, "var", "lib", "control")
	if err := cmd("migrate", "-manifest", source).Run(); err == nil {
		t.Fatal("overwrote ledger")
	}
	var expected struct {
		Records []json.RawMessage `json:"records"`
	}
	must(json.Unmarshal(read(source), &expected))
	original := map[string]string{}
	for _, raw := range expected.Records {
		var rec struct {
			Kind     string
			ID       string `json:"record_id"`
			Decision string
		}
		must(json.Unmarshal(raw, &rec))
		original[string(raw)] = rec.Decision
	}
	check(len(original) == 188, "input count")
	for _, group := range []struct {
		name, decision string
		n              int
	}{{"archive", "archive", 137}, {"quarantine", "review", 31}} {
		var records []string
		must(json.Unmarshal(read(filepath.Join(dir, group.name+".json")), &records))
		check(len(records) == group.n, "partition size")
		for _, s := range records {
			check(original[s] == group.decision, "partition record mismatch")
			delete(original, s)
		}
	}
	proof := runCLI("stage", "-pub", pub, "-package", pkg)
	var reg gateway.Registration
	must(json.Unmarshal(proof, &reg))
	check(reg.ID == "hello-aip" && reg.Digest == "f3d9c9fac5f14e286d122ab69b021b1d90fabcfa4f8a1f230d4ccf8d4af82262" && sha(reg.Stamp) == reg.Digest, "4060 stamp")
	t.Logf("stage %s stamp_sha256=%s", reg.ID, reg.Digest)
	token := rand.Text()
	srv := cmd("serve", "-pub", pub, "-port", "0", "-exit-on-eof")
	srv.Env = append(os.Environ(), "AIP_PORTAL_TOKEN="+token)
	var serverLog bytes.Buffer
	srv.Stderr = &serverLog
	stdout, err := srv.StdoutPipe()
	must(err)
	input, err := srv.StdinPipe()
	must(err)
	must(srv.Start())
	var base string
	defer func() {
		input.Close()
		timer := time.AfterFunc(15*time.Second, cancel)
		err := srv.Wait()
		timer.Stop()
		if err != nil {
			t.Errorf("server: %v %s", err, serverLog.String())
			return
		}
		if base == "" {
			return
		}
		conn, err := net.DialTimeout("tcp", strings.TrimPrefix(base, "http://"), time.Second)
		if err == nil {
			conn.Close()
			t.Error("listener still open")
			return
		}
		files, err := os.ReadDir(filepath.Join(root, "var", "cache"))
		if err != nil || len(files) != 0 {
			t.Error("cache cleanup", err)
			return
		}
		t.Logf("PID=%d exit=0 listener=closed cache_dirs=0", srv.Process.Pid)
	}()
	line, err := bufio.NewReader(stdout).ReadString('\n')
	must(err)
	base = strings.TrimSpace(line)
	check(strings.HasPrefix(base, "http://127.0.0.1:"), "loopback URL")
	t.Logf("PID=%d %s", srv.Process.Pid, base)
	client := &http.Client{Timeout: 10 * time.Second, Transport: &http.Transport{DisableKeepAlives: true}}
	type response struct {
		body   []byte
		header http.Header
	}
	request := func(method, path string, status int, body []byte, h map[string]string) response {
		t.Helper()
		req, err := http.NewRequestWithContext(ctx, method, base+path, bytes.NewReader(body))
		must(err)
		for k, v := range h {
			req.Header.Set(k, v)
		}
		res, err := client.Do(req)
		must(err)
		defer res.Body.Close()
		b, err := io.ReadAll(res.Body)
		must(err)
		t.Logf("%s %s %d bytes=%d", method, path, res.StatusCode, len(b))
		check(res.StatusCode == status, fmt.Sprintf("expected %d", status))
		return response{b, res.Header}
	}
	get := func(path string) []byte { t.Helper(); return request("GET", path, 200, nil, nil).body }
	var items []control.Item
	must(json.Unmarshal(get("/v6/items"), &items))
	check(len(items) == 20, "active count")
	for _, i := range items {
		check(original[i.Original] == i.Domain && i.Domain != "", "managed record mismatch")
		delete(original, i.Original)
	}
	check(len(original) == 0, "unverified records")
	t.Log("N03 managed=20 archive=137 quarantine=31 verified=188 differences=0; repeated import rejected")
	for _, path := range []string{"/", "/admin", "/production"} {
		b := string(get(path))
		check(strings.Contains(b, "--ag-canvas") && strings.Contains(b, "10 TB") && strings.Contains(b, "<meter"), "Aero or quota card")
		check(strings.Contains(b, `href="/nodes">节点</a>`), "nodes navigation")
		if path == "/admin" {
			for _, s := range []string{"系统维护 · 6", "底座研发 · 8", "重点设计 · 1", "新 AIP 研发 · 5"} {
				check(strings.Contains(b, s), s)
			}
		}
		if path == "/production" {
			check(!strings.Contains(b, reg.ID), "premature registration")
		}
	}
	nodes := string(get("/nodes"))
	check(strings.Contains(nodes, "0 / 6 在线") && strings.Contains(nodes, "--ag-canvas"), "default federation page")
	check(json.Valid(get("/api/v1/federation/summary")), "federation summary")
	request("POST", "/api/v1/federation/heartbeat", 401, []byte(`{"node_id":"4060"}`), nil)
	mount := "/api/v1/production/apps/hello-aip/mount"
	headers := map[string]string{"Authorization": "Bearer " + token, "Content-Type": "application/json", "X-AIP-Stamp-SHA256": reg.Digest}
	request("POST", mount, 403, []byte(`{"app_id":"hello-aip","stamp_sha256":"`+reg.Digest+`"}`), headers)
	bad := reg
	bad.Stamp = bytes.Replace(reg.Stamp, []byte("debugkit"), []byte("modified"), 1)
	bad.Digest = sha(bad.Stamp)
	altered, err := json.Marshal(bad)
	must(err)
	headers["X-AIP-Stamp-SHA256"] = bad.Digest
	request("POST", mount, 403, altered, headers)
	headers["X-AIP-Stamp-SHA256"] = reg.Digest
	ok := request("POST", mount, 200, proof, headers)
	check(bytes.Equal(ok.body, proof), "registration response mismatch")
	prod := string(get("/production"))
	for _, s := range []string{"Hello AIP", reg.ID, "Ed25519 钢印", "验证通过", "<code>" + reg.Digest[:16] + "</code>", reg.Digest, "--ag-canvas"} {
		check(strings.Contains(prod, s), s)
	}
	t.Logf("Aero Hello AIP verified fingerprint=%s", reg.Digest[:16])
	check(bytes.Contains(runCLI("-check", "-pub", pub), []byte(reg.Digest)), "persistent registration")
	for _, tab := range []string{"input", "run", "output"} {
		get("/production/apps/hello-aip/" + tab)
	}
	headers["X-AIP-Stamp-SHA256"] = bad.Digest
	request("DELETE", mount, 409, nil, headers)
	headers["X-AIP-Stamp-SHA256"] = reg.Digest
	request("DELETE", mount, 204, nil, headers)
	request("GET", "/production/apps/hello-aip/input", 404, nil, nil)
	check(!bytes.Contains(get("/production"), []byte(reg.ID)), "stale entry")
	first := request("GET", "/live/", 200, nil, nil)
	next := request("GET", "/live/", 200, nil, nil)
	t.Logf("X-Office-Cache=%s,%s", first.header.Get("X-Office-Cache"), next.header.Get("X-Office-Cache"))
	check(first.header.Get("X-Office-Cache") == "miss" && next.header.Get("X-Office-Cache") == "hit" && bytes.Equal(first.body, next.body) && len(first.body) > 0, "cache")
	t.Logf("live SHA-256=%s", sha(next.body))
	data := read(filepath.Join(root, "sys", "assets", "office.svg"))
	path := "/asset/" + sha(data) + "/office/office.svg"
	ticket := strings.TrimSpace(string(runCLI("ticket", "-asset", path)))
	auth := map[string]string{"Origin": base, "Authorization": "Bearer " + ticket}
	fallback := request("GET", path, 200, nil, auth)
	must(os.WriteFile(filepath.Join(root, "etc", "direct.enabled"), nil, 0600))
	direct := request("GET", path, 200, nil, auth)
	check(fallback.header.Get("X-Office-Path") == "origin" && direct.header.Get("X-Office-Path") == "direct" && bytes.Equal(fallback.body, data) && bytes.Equal(direct.body, data), "direct data")
	var u quota.Usage
	must(json.Unmarshal(get("/api/v1/quota"), &u))
	check(u.Limit == 10_000_000_000_000 && u.Used == int64(2*len(first.body)+len(data)), "quota accounting")
	check(bytes.Contains(get("/admin"), []byte(fmt.Sprintf("%d B / 10 TB", u.Used))), "usage display")
	t.Logf("HMAC X-Office-Path=origin,direct used=%d limit=%d card=10 TB", u.Used, u.Limit)
	if host := os.Getenv("N34_SSH"); host != "" {
		// The installer only accepts loopback HTTP or HTTPS. Keep both listeners
		// on loopback and pass the one-use test credential on standard input.
		addr := strings.TrimPrefix(base, "http://")
		installer := func(action, want string) {
			t.Helper()
			remote := "cd /srv/office/workspaces/agi-factory/debugkit-v072 && " +
				"read -r AIP_PORTAL_TOKEN && export AIP_PORTAL_TOKEN && " +
				"exec go run ./cmd/aip-installer " + action + " --portal-url " + base +
				" --pub ../keys/factory.pub ../deliveries/v0.6.0/release/hello-aip.aip.tar.gz"
			c := exec.CommandContext(ctx, "ssh", "-T", "-o", "BatchMode=yes", "-o", "ExitOnForwardFailure=yes",
				"-R", addr+":"+addr, "--", host, remote)
			c.SysProcAttr = srv.SysProcAttr
			c.Stdin = strings.NewReader(token + "\n")
			output, err := c.CombinedOutput()
			if err != nil || !strings.Contains(string(output), action+": HTTP "+want) {
				t.Fatalf("installer %s: %v %s", action, err, output)
			}
			t.Logf("%s %s %s", host, addr, bytes.TrimSpace(output))
		}
		quotaPath := filepath.Join(root, "var", "quota.json")
		must(os.WriteFile(quotaPath, get("/api/v1/quota"), 0600))
		verify := func(count int) {
			t.Helper()
			var list gateway.List
			must(json.Unmarshal(get("/api/v1/production/mounts"), &list))
			check(!list.Partial && len(list.Items) == count, "installer mount count")
			if count > 0 {
				check(list.Items[0].ID == reg.ID && list.Items[0].Digest == reg.Digest, "installer stamp")
			}
			data := runCLI("doctor", "--pub", pub, "--quota-file", quotaPath, "--json")
			var result report
			must(json.Unmarshal(data, &result))
			check(result.Status == pass, "doctor result")
			mounted := 0
			for _, row := range result.Checks {
				if strings.HasPrefix(row.Name, "aip/") {
					check(row.Name == "aip/"+reg.ID && row.StampSHA256 == reg.Digest, "doctor stamp")
					mounted++
				}
			}
			check(mounted == count, "doctor mount count")
			t.Logf("mounts=%d partial=false doctor exit=0 %s", count, data)
		}
		installer("register", "200")
		verify(1)
		// Only change the staged proof in this run's root. Never edit the archive.
		stampPath := filepath.Join(root, "sys", "proofs", reg.ID, reg.Digest, "factory-stamp.json")
		stamp := read(stampPath)
		damaged := bytes.Replace(stamp, []byte("debugkit"), []byte("Debugkit"), 1)
		check(!bytes.Equal(damaged, stamp), "stamp mutation")
		must(os.WriteFile(stampPath, damaged, 0600))
		failed := cmd("doctor", "--pub", pub, "--quota-file", quotaPath, "--json")
		data, err := failed.Output()
		must(os.WriteFile(stampPath, stamp, 0600))
		check(err != nil && failed.ProcessState.ExitCode() == 1, "damaged stamp exit")
		var result report
		must(json.Unmarshal(data, &result))
		check(result.Status == fail && bytes.Contains(data, []byte("aip/"+reg.ID)), "damaged stamp result")
		t.Logf("damaged stamp exit=1 %s", data)
		verify(1)
		installer("unregister", "204")
		verify(0)
	}
}
