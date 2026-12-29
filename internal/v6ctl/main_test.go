package v6ctl

import (
	"bytes"
	"encoding/json"
	"maps"
	"os"
	"path/filepath"
	"testing"

	"agi.local/office-v6/control"
	"agi.local/office-v6/fhs"
)

func TestCLI(t *testing.T) {
	dir := t.TempDir()
	root, err := fhs.Open(dir, true)
	if err != nil {
		t.Fatal(err)
	}
	root.Close()
	invoke := func(op string, args ...string) string {
		t.Helper()
		var b bytes.Buffer
		if err := Run(append([]string{op, "--root", dir}, args...), &b); err != nil {
			t.Fatal(op, err)
		}
		if !json.Valid(b.Bytes()) {
			t.Fatal(b.String())
		}
		return b.String()
	}
	for _, id := range []string{"1", "2"} {
		invoke("create", "--id", id, "--domain", "remote_ops", "--title", id)
	}
	invoke("update", "--id", "1", "--title", "更新")
	invoke("transition", "--id", "2", "--status", "running")
	before := invoke("list")
	invoke("archive", "--batch", "a", "--id", "1", "--id", "2")
	invoke("batch", "--batch", "a")
	if invoke("list") != "[]\n" {
		t.Fatal("archive")
	}
	invoke("snapshot")
	invoke("rollback", "--batch", "a")
	if before != invoke("list") {
		t.Fatal("rollback")
	}
	invoke("get", "--id", "1")
	invoke("delete", "--id", "1")
	var out bytes.Buffer
	for _, args := range [][]string{{"migrate-check"}, {"migrate-check", "--root", dir}, {"get", "--root", dir, "--id", "1"}, {"create", "--root", dir, "--domain", "review", "--id", "3", "--title", "3"}} {
		if Run(args, &out) == nil || out.Len() != 0 {
			t.Fatal(args)
		}
	}
}

func TestN03(t *testing.T) {
	path := os.Getenv("N03_MANIFEST")
	if path == "" {
		path = `G:\MyPrograms\办公体系\秘书处\办公厅秘书\汇报\夜间总攻20261230\N03-manifest.json`
		if _, err := os.Stat(path); os.IsNotExist(err) {
			t.Skip("set N03_MANIFEST to the original N03 manifest")
		}
	}
	original, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	var a, b bytes.Buffer
	args := []string{"migrate-check", "--manifest", path}
	for _, buf := range []*bytes.Buffer{&a, &b} {
		if err := Run(args, buf); err != nil {
			t.Fatal(err)
		}
	}
	after, err := os.ReadFile(path)
	if err != nil || !bytes.Equal(original, after) {
		t.Fatal("manifest changed", err)
	}
	want, err := os.ReadFile(filepath.Join("..", "..", "N03-report.json"))
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(a.Bytes(), b.Bytes()) || !bytes.Equal(a.Bytes(), want) {
		t.Fatal("N03 report mismatch", a.String())
	}
	var r control.Report
	if err = json.Unmarshal(a.Bytes(), &r); err != nil {
		t.Fatal(err)
	}
	if r.Total != 188 || r.Verified != 188 || r.Imported != 20 || r.Archived != 137 || r.Quarantined != 31 || !maps.Equal(r.Domains, map[string]int{"remote_ops": 6, "infra_dev": 8, "arch_design": 1, "new_aip_dev": 5}) {
		t.Fatal(r)
	}
}
