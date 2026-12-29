package main

import (
	"bufio"
	"bytes"
	"context"
	"crypto/rand"
	"encoding/json"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"agi.local/office-v6/gateway"
)

// Always start our own process on a dynamic port. Never accept a deployment URL.
func TestStressBinary(t *testing.T) {
	exe := os.Getenv("N37_BINARY")
	if exe == "" {
		t.Skip("set N37_BINARY, N37_PACKAGES, N20_PUB and N03_MANIFEST")
	}
	root, pub := t.TempDir(), os.Getenv("N20_PUB")
	ctx, cancel := context.WithTimeout(t.Context(), 5*time.Minute)
	defer cancel()
	command := func(args ...string) *exec.Cmd {
		return exec.CommandContext(ctx, exe, append(args, "--root", root)...)
	}
	cli := func(args ...string) []byte {
		t.Helper()
		out, err := command(args...).CombinedOutput()
		if err != nil {
			t.Fatalf("%s: %v %s", args[0], err, out)
		}
		return out
	}
	cli("-init")
	t.Logf("migration=%s", cli("migrate", "--manifest", os.Getenv("N03_MANIFEST")))
	var regs []gateway.Registration
	for _, pkg := range filepath.SplitList(os.Getenv("N37_PACKAGES")) {
		var reg gateway.Registration
		requireOK(t, json.Unmarshal(cli("stage", "--pub", pub, "--package", pkg), &reg))
		t.Logf("stage %s %s", reg.ID, reg.Digest)
		regs = append(regs, reg)
	}
	if len(regs) < 2 {
		t.Fatal("N37_PACKAGES must list at least two signed packages")
	}
	token := rand.Text()
	srv := command("serve", "--pub", pub, "--port", "0", "--exit-on-eof")
	srv.Env = append(os.Environ(), "AIP_PORTAL_TOKEN="+token)
	var log bytes.Buffer
	srv.Stderr = &log
	in, err := srv.StdinPipe()
	requireOK(t, err)
	out, err := srv.StdoutPipe()
	requireOK(t, err)
	requireOK(t, srv.Start())
	defer func() {
		in.Close()
		if err := srv.Wait(); err != nil {
			t.Errorf("serve: %v %s", err, log.String())
		}
	}()
	addr, err := bufio.NewReader(out).ReadString('\n')
	requireOK(t, err)
	if !strings.HasPrefix(addr, "http://127.0.0.1:") {
		t.Fatal(addr)
	}
	t.Logf("pid=%d url=%s", srv.Process.Pid, strings.TrimSpace(addr))
	c := newStressClient(strings.TrimSpace(addr), token)
	defer c.CloseIdleConnections()
	doctorCheck := func(want []gateway.Registration) {
		t.Helper()
		quota, _, err := c.request("GET", "/api/v1/quota", nil)
		requireOK(t, err)
		path := filepath.Join(root, "var", "quota.json")
		requireOK(t, os.WriteFile(path, quota, 0600))
		data := cli("doctor", "--json", "--pub", pub, "--quota-file", path)
		t.Logf("doctor=%s", data)
		var result report
		requireOK(t, json.Unmarshal(data, &result))
		if result.Status != pass || len(result.Checks) != 13+len(want) {
			t.Fatal("unexpected doctor result")
		}
		stamps := map[string]string{}
		for _, row := range result.Checks {
			if row.Status != pass {
				t.Fatal(row)
			}
			if id, ok := strings.CutPrefix(row.Name, "aip/"); ok {
				stamps[id] = row.StampSHA256
			}
		}
		for _, reg := range want {
			if stamps[reg.ID] != reg.Digest {
				t.Fatalf("doctor stamp mismatch: %s", reg.ID)
			}
		}
	}
	c.prime(t)
	c.burst(t, nil, false)
	c.burst(t, nil, true)
	c.change(t, "POST", regs[:1])
	c.burst(t, regs[:1], true)
	c.change(t, "POST", regs[1:])
	requireOK(t, c.read(mountsPath, regs))
	doctorCheck(regs)
	c.burst(t, regs, true)
	c.change(t, "DELETE", regs)
	requireOK(t, c.read(mountsPath, nil))
	c.storm(t, regs, func(round int) { t.Logf("round=%d", round) })
	doctorCheck(nil)
}
