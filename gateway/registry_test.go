package gateway

import (
	"bytes"
	"errors"
	"net/http/httptest"
	"os"
	"sync"
	"testing"

	"agi.local/office-v6/fhs"
)

// Use the original archive to exercise staging, verification and concurrent
// registry reads/writes inside the race-instrumented process.
func TestFactoryRegistry(t *testing.T) {
	pkg := os.Getenv("N20_PACKAGE")
	if pkg == "" {
		t.Skip("set N20_PACKAGE and N20_PUB")
	}
	root, err := fhs.Open(t.TempDir(), true)
	must(t, err)
	defer root.Close()
	pub, err := os.ReadFile(os.Getenv("N20_PUB"))
	must(t, err)
	c, err := New(root, pub)
	must(t, err)
	reg, err := c.Stage(pkg)
	must(t, err)
	_, err = c.Stage(pkg)
	must(t, err)
	if _, err = c.Lookup(reg.ID); !errors.Is(err, ErrUnknown) {
		t.Fatal(err)
	}
	h := c.MountHandler("local")
	request := func(method string) {
		var b []byte
		want := 204
		if method == "POST" {
			b = encode(reg)
			want = 200
		}
		req := httptest.NewRequest(method, "/", bytes.NewReader(b))
		req.SetPathValue("id", reg.ID)
		req.Header.Set("Authorization", "Bearer local")
		req.Header.Set("X-AIP-Stamp-SHA256", reg.Digest)
		w := httptest.NewRecorder()
		h(w, req)
		if w.Code != want {
			t.Errorf("%s: %d", method, w.Code)
		}
	}
	request("POST")
	var group sync.WaitGroup
	for range 4 {
		group.Go(func() {
			request("POST")
			list, err := c.List()
			if err != nil || list.Partial || len(list.Items) > 1 {
				t.Error(list, err)
			}
			if _, err := c.Lookup(reg.ID); err != nil && !errors.Is(err, ErrUnknown) {
				t.Error(err)
			}
			request("DELETE")
		})
	}
	group.Wait()
	request("POST")
	must(t, root.Remove("sys/proofs/"+reg.ID+"/"+reg.Digest+"/"+portal))
	if _, err = c.Lookup(reg.ID); err == nil {
		t.Fatal("accepted incomplete proof")
	}
	l, err := c.List()
	if err != nil || !l.Partial || len(l.Items) != 0 {
		t.Fatal(l, err)
	}
	request("DELETE")
	request("DELETE")
}
