package fhs

import (
	"io/fs"
	"os"
	"path/filepath"
	"testing"
)

func TestLayout(t *testing.T) {
	dir := filepath.Join(t.TempDir(), "os")
	if _, err := Open(dir, false); err == nil {
		t.Fatal("opened missing root")
	}
	for _, init := range []bool{true, true, false} {
		r, err := Open(dir, init)
		if err != nil {
			t.Fatal(err)
		}
		entries, err := fs.ReadDir(r.FS(), ".")
		if err != nil || len(entries) != 7 {
			t.Fatal(entries, err)
		}
		for _, name := range []string{"bin", "etc", "sys", "kb", "work", "var", "tmp"} {
			d, err := Sub(r, name)
			if err != nil {
				t.Fatal(err)
			}
			d.Close()
		}
		for _, name := range []string{"", "..", "etc/../var", "/sys", "sys\\..", "unknown", "."} {
			if _, err := Sub(r, name); err == nil {
				t.Fatal(name)
			}
		}
		r.Close()
	}
}

func TestConflict(t *testing.T) {
	for _, entry := range []string{"etc", "legacy"} {
		dir := t.TempDir()
		if err := os.WriteFile(filepath.Join(dir, entry), []byte("keep"), 0600); err != nil {
			t.Fatal(err)
		}
		if _, err := Open(dir, true); err == nil {
			t.Fatal(entry)
		}
		entries, err := os.ReadDir(dir)
		if err != nil || len(entries) != 1 {
			t.Fatal(entries, err)
		}
	}
	if _, err := Open(".", true); err == nil {
		t.Fatal("relative root accepted")
	}
}

func TestRejectAliases(t *testing.T) {
	dir := t.TempDir()
	r, err := Open(dir, true)
	if err != nil {
		t.Fatal(err)
	}
	defer r.Close()
	if err = os.Symlink(filepath.Join(dir, "work"), filepath.Join(dir, "sys", "aips")); err != nil {
		t.Fatal(err)
	}
	if _, err = Sub(r, "sys/aips"); err == nil {
		t.Fatal("followed link")
	}
}
