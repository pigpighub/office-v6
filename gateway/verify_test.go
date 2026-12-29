package gateway

import (
	"crypto/ed25519"
	"errors"
	"os"
	"runtime"
	"testing"

	"agi.local/office-v6/fhs"
)

const id = "demo"
const base = "sys/aips/demo/"
const mounts = "etc/portal-mounts.d/"

func must(t *testing.T, err error) {
	t.Helper()
	if err != nil {
		t.Fatal(err)
	}
}
func put(t *testing.T, r *os.Root, name string, b []byte) {
	t.Helper()
	must(t, r.WriteFile(name, b, 0600))
}

func installed(t *testing.T, change func(*stamp, *metadata)) (*Catalog, *os.Root) {
	t.Helper()
	pub, priv, err := ed25519.GenerateKey(nil)
	must(t, err)
	root, err := fhs.Open(t.TempDir(), true)
	must(t, err)
	t.Cleanup(func() { root.Close() })
	for _, dir := range []string{base + "bin", mounts + id, "var/lib"} {
		must(t, root.MkdirAll(dir, 0700))
	}
	binary := []byte("file")
	m := metadata{"aip-pkg/v1", id, "Demo", "1.0", runtime.GOOS + "/" + runtime.GOARCH, "bin/demo", &Service{9001, "/health", nil, true}, Pages{"/input", "/run", "/output"}, nil}
	s := stamp{Schema: "factory-stamp/v1", ID: id, Factory: "debugkit", Version: "v0.6.0", Run: "r1", Spec: digest(nil), Key: digest(pub), Issued: "2026-12-29T17:24:13Z"}
	for _, name := range []string{"W1_spec", "W3_build", "W3_review_1_2", "W3_review_3", "W4_test_green", "W5_pilot_verify"} {
		s.Gates = append(s.Gates, Gate{name, "pass"})
	}
	if change != nil {
		change(&s, &m)
	}
	mount := Mount{id, m.Version, "/production/demo", m.Pages, m.Service}
	doc := encode(mount)
	m.Files = map[string]string{"bin/demo": digest(binary), portal: digest(doc)}
	meta := encode(m)
	s.Hashes = map[string]string{manifest: digest(meta), "bin/demo": digest(binary), portal: digest(doc)}
	s.Signature = ed25519.Sign(priv, encode(s))
	raw := encode(s)
	hash := digest(raw)
	idx := index{id, m.Version, mount.Path, m.Pages, "http://127.0.0.1:9001", id + "/" + seal, hash, raw}
	for name, b := range map[string][]byte{
		base + "bin/demo": binary, base + seal: raw, base + manifest: meta, base + portal: doc,
		mounts + id + ".json": encode(idx), mounts + id + "/" + seal: raw, mounts + id + "/" + portal: doc,
		"var/lib/installed-aips.json": encode(map[string]record{id: {id, m.Version, hash, mount.Path, ""}}),
	} {
		put(t, root, name, b)
	}
	c, err := New(root, pub)
	must(t, err)
	clear(pub)
	return c, root
}

func TestCatalog(t *testing.T) {
	c, r := installed(t, nil)
	a, err := c.Lookup(id)
	must(t, err)
	if a.ID != id || a.Backend() != "http://127.0.0.1:9001" {
		t.Fatal(a)
	}
	l, err := c.List()
	must(t, err)
	if l.Partial || len(l.Items) != 1 {
		t.Fatal(l)
	}
	if _, err = c.Lookup("../demo"); err != ErrUnknown {
		t.Fatal(err)
	}
	must(t, r.Mkdir("var/lib/.aip-transaction", 0700))
	if _, err = c.Lookup(id); err != ErrTransaction {
		t.Fatal(err)
	}
	l, err = c.List()
	if !l.Partial || err != ErrTransaction {
		t.Fatal(l, err)
	}
}

func TestSignedButInvalid(t *testing.T) {
	cases := map[string]func(*stamp, *metadata){
		"wrong app":    func(s *stamp, m *metadata) { s.ID = "other" },
		"missing gate": func(s *stamp, m *metadata) { s.Gates = s.Gates[:5] },
		"order":        func(s *stamp, m *metadata) { s.Gates[1], s.Gates[2] = s.Gates[2], s.Gates[1] },
		"failed gate":  func(s *stamp, m *metadata) { s.Gates[5].Status = "fail" },
		"time":         func(s *stamp, m *metadata) { s.Issued = "now" },
		"spec":         func(s *stamp, m *metadata) { s.Spec = "invalid" },
		"route":        func(s *stamp, m *metadata) { m.Pages.Run = "/../run" },
		"duplicate":    func(s *stamp, m *metadata) { m.Pages.Input = m.Pages.Output },
		"arch":         func(s *stamp, m *metadata) { m.Arch = "wrong" },
		"entry":        func(s *stamp, m *metadata) { m.Entry = "bin/unknown" },
	}
	for name, change := range cases {
		t.Run(name, func(t *testing.T) {
			c, _ := installed(t, change)
			if _, err := c.Lookup(id); !errors.Is(err, ErrInvalid) {
				t.Fatal(err)
			}
		})
	}
}

func TestMutation(t *testing.T) {
	for _, p := range []string{base + seal, base + manifest, base + portal, base + "bin/demo", base + "bin/extra", mounts + id + ".json", mounts + id + "/" + portal, mounts + id + "/" + seal} {
		t.Run(p, func(t *testing.T) {
			c, r := installed(t, nil)
			put(t, r, p, []byte("changed"))
			if _, err := c.Lookup(id); err == nil {
				t.Fatal("accepted changed data")
			}
			l, err := c.List()
			if err != nil || !l.Partial || len(l.Items) > 0 {
				t.Fatal(l, err)
			}
		})
	}
}

func TestSignatureAndFiles(t *testing.T) {
	c, r := installed(t, nil)
	raw, err := r.ReadFile(base + seal)
	must(t, err)
	s, err := verifySeal(raw, c.pub, id)
	must(t, err)
	s.Signature = make([]byte, 64)
	if _, err = verifySeal(encode(s), c.pub, id); err == nil {
		t.Fatal("bad signature")
	}
	if _, err = verifySeal(raw, make([]byte, 32), id); err == nil {
		t.Fatal("wrong key")
	}
	if _, err = verifySeal(raw, nil, id); err == nil {
		t.Fatal("missing key")
	}
	if _, err = verifySeal(append(raw, '{', '}'), c.pub, id); err == nil {
		t.Fatal("trailing JSON")
	}
	must(t, r.Remove(base+"bin/demo"))
	if _, err = c.Lookup(id); err == nil {
		t.Fatal("missing file")
	}
	must(t, r.Symlink("../aip.json", base+"bin/demo"))
	if _, err = c.Lookup(id); err == nil {
		t.Fatal("link")
	}
}

func TestEmptyAndUnreadable(t *testing.T) {
	c, r := installed(t, nil)
	put(t, r, "var/lib/installed-aips.json", []byte("{}"))
	l, err := c.List()
	if err != nil || !l.Partial || len(l.Items) != 0 {
		t.Fatal(l, err)
	}
	put(t, r, "var/lib/installed-aips.json", []byte("null"))
	l, err = c.List()
	if err == nil || !l.Partial {
		t.Fatal(l, err)
	}
}
