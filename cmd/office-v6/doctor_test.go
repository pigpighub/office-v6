package main

import (
	"bytes"
	"crypto/ed25519"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"

	"agi.local/office-v6/control"
	"agi.local/office-v6/fhs"
)

func TestDoctor(t *testing.T) {
	base := t.TempDir()
	dir := filepath.Join(base, "office")
	pub := filepath.Join(base, "factory.pub")
	quota := filepath.Join(base, "quota.json")
	must := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}
	root, err := fhs.Open(dir, true)
	must(err)
	defer root.Close()
	must(root.Mkdir("var/cache", 0700))
	store, err := control.Open(filepath.Join(dir, "var/lib/control"))
	must(err)
	defer store.Close()
	must(store.Create("one", "infra_dev", "first"))
	must(store.Snapshot())
	must(store.Create("two", "infra_dev", "second"))
	key, _, err := ed25519.GenerateKey(nil)
	must(err)
	must(os.WriteFile(pub, key, 0600))
	writeQuota := func(at time.Time) {
		t.Helper()
		must(os.WriteFile(quota, []byte(`{"used_gb":12.5,"limit_gb":10240,"updated_at":"`+at.UTC().Format(time.RFC3339)+`"}`), 0600))
	}
	writeQuota(time.Now())
	args := []string{"doctor", "--root", dir, "--pub", pub, "--quota-file", quota}
	check := func(want, name string) {
		t.Helper()
		var buf bytes.Buffer
		err := run(append(args, "--json"), &buf)
		if want == fail && !errors.Is(err, errDoctorFailed) || want != fail && err != nil {
			t.Fatalf("exit mismatch: %v %s", err, buf.String())
		}
		var got report
		must(json.Unmarshal(buf.Bytes(), &got))
		seen := map[string]string{}
		for _, row := range got.Checks {
			seen[row.Name] = row.Status
		}
		if got.Status != want || seen[name] != want {
			t.Fatalf("want %s %s: %s", want, name, buf.String())
		}
		if want == pass {
			for _, item := range []string{"root", "fhs/bin", "fhs/etc", "fhs/sys", "fhs/kb", "fhs/work", "fhs/var", "fhs/tmp", "pub", "ledger", "aips", "cache", "quota"} {
				if seen[item] != pass {
					t.Errorf("missing PASS for %s", item)
				}
			}
		}
	}
	check(pass, "ledger")
	var table bytes.Buffer
	must(run(args, &table))
	for _, text := range []string{"STATUS", "PASS", "5 GiB", "10 TB", "2 条事件"} {
		if !strings.Contains(table.String(), text) {
			t.Error(table.String())
		}
	}
	old := time.Now().Add(-time.Hour)
	writeQuota(old)
	check(warn, "quota")
	writeQuota(time.Now())
	must(os.Chtimes(quota, old, old))
	check(warn, "quota")
	must(os.Remove(pub))
	check(fail, "pub") // WARN must not override FAIL.
	must(os.WriteFile(pub, key[:31], 0600))
	check(fail, "pub")
	must(os.WriteFile(pub, key, 0600))
	must(os.WriteFile(quota, []byte("bad"), 0600))
	check(fail, "quota")
	writeQuota(time.Now())
	if runtime.GOOS != "windows" {
		must(root.Chmod("kb", 0500))
		check(fail, "fhs/kb")
		must(root.Chmod("kb", 0700))
	}
	must(root.Remove("tmp"))
	check(fail, "fhs/tmp")
	must(root.Mkdir("tmp", 0700))
	must(root.MkdirAll("etc/registrations", 0700))
	hash := strings.Repeat("a", 64)
	must(root.WriteFile("etc/registrations/broken.sha256", []byte(hash), 0600))
	proof := "sys/proofs/broken/" + hash
	must(root.MkdirAll(proof, 0700))
	must(root.WriteFile(proof+"/factory-stamp.json", []byte("damaged"), 0600))
	check(fail, "aip/broken")
	must(root.Remove("etc/registrations/broken.sha256"))
	check(pass, "aips")
	must(root.Remove("var/cache"))
	check(fail, "cache")
	must(root.Mkdir("var/cache", 0700))
	must(store.Close())
	const events = "var/lib/control/events.jsonl"
	const snap = "var/lib/control/snapshot.json"
	must(root.WriteFile(snap, []byte("{}"), 0600))
	check(fail, "ledger")
	must(root.Remove(snap))
	data, err := root.ReadFile(events)
	must(err)
	must(root.WriteFile(events, bytes.Replace(data, []byte("first"), []byte("other"), 1), 0600))
	check(fail, "ledger")
	must(root.Remove(events))
	check(fail, "ledger")
	if _, err := root.Stat(events); !errors.Is(err, os.ErrNotExist) {
		t.Fatal("doctor created ledger", err)
	}
}
