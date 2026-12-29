package main

import (
	"bytes"
	"crypto/ed25519"
	"io"
	"os"
	"path/filepath"
	"testing"
)

func TestCommands(t *testing.T) {
	dir := t.TempDir()
	root := filepath.Join(dir, "office")
	pub := filepath.Join(dir, "factory.pub")
	key, _, err := ed25519.GenerateKey(nil)
	if err != nil {
		t.Fatal(err)
	}
	if err = os.WriteFile(pub, key, 0600); err != nil {
		t.Fatal(err)
	}
	for _, args := range [][]string{{"-init", "-check", "-root", root}, {"-init"}, {"-root", root, "-pub", pub, "-check"}} {
		if run(args, io.Discard) == nil {
			t.Fatal(args)
		}
	}
	if err = run([]string{"-root", root, "-init"}, io.Discard); err != nil {
		t.Fatal(err)
	}
	var b bytes.Buffer
	check := []string{"-root", root, "-check", "-pub", pub}
	if err = run(check, &b); err != nil || b.String() != `{"items":[],"partial":false}`+"\n" {
		t.Fatal(b.String(), err)
	}
	if err = os.WriteFile(pub, []byte("short"), 0600); err != nil {
		t.Fatal(err)
	}
	if run(check, io.Discard) == nil {
		t.Fatal("accepted short public key")
	}
}
