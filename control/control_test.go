package control

import (
	"bytes"
	"errors"
	"fmt"
	"net/http/httptest"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"testing"
)

func must(t *testing.T, err error) {
	t.Helper()
	if err != nil {
		t.Fatal(err)
	}
}
func openStore(t *testing.T, dir string) *Store {
	t.Helper()
	s, err := Open(dir)
	must(t, err)
	t.Cleanup(func() { must(t, s.Close()) })
	return s
}

func TestDomainAndState(t *testing.T) {
	dir := t.TempDir()
	s := openStore(t, dir)
	for n, d := range []string{"remote_ops", "infra_dev", "arch_design", "new_aip_dev"} {
		must(t, s.Create(fmt.Sprint(n), d, d))
	}
	for _, d := range []string{"review", "archive", "sales", " remote_ops", "INFRA_DEV"} {
		if !errors.Is(s.Create("x", d, "x"), ErrDomain) || !errors.Is(s.Update("1", d, "x"), ErrDomain) {
			t.Fatalf("accepted domain %q", d)
		}
	}
	if !errors.Is(s.Create("x", "", "x"), ErrDomain) {
		t.Fatal("missing domain")
	}
	if !errors.Is(s.Transition("0", "completed"), ErrTransition) {
		t.Fatal("skipped running")
	}
	must(t, s.Update("0", "infra_dev", "修订"))
	for _, next := range []string{"running", "failed", "pending", "running", "completed"} {
		must(t, s.Transition("0", next))
	}
	if !errors.Is(s.Transition("0", "pending"), ErrTransition) {
		t.Fatal("reopened terminal record")
	}
	got, err := s.Get("0")
	must(t, err)
	if got.Status != "completed" || got.Title != "修订" || got.Revision != 7 || got.Domain != "infra_dev" {
		t.Fatal(got)
	}
	must(t, s.Delete("1"))
	if _, err = s.Get("1"); !errors.Is(err, ErrNotFound) {
		t.Fatal(err)
	}
	raw, err := os.ReadFile(filepath.Join(dir, "events.jsonl"))
	must(t, err)
	if bytes.Count(raw, []byte("\n")) != 11 {
		t.Fatal("rejected operation changed ledger")
	}
	before := s.List()
	must(t, s.Close())
	if !slices.Equal(before, openStore(t, dir).List()) {
		t.Fatal("replay changed state")
	}
}

func TestBatchSnapshotAndRecovery(t *testing.T) {
	dir := t.TempDir()
	s := openStore(t, dir)
	if other, err := Open(dir); err == nil {
		other.Close()
		t.Fatal("second writer")
	}
	must(t, s.Create("1", "arch_design", "one"))
	must(t, s.Create("2", "remote_ops", "two"))
	must(t, s.Transition("2", "running"))
	before := s.List()
	for _, ids := range [][]string{nil, {"1", "1"}, {"1", "3"}} {
		if s.Archive("a", ids) == nil || !slices.Equal(before, s.List()) {
			t.Fatal("partial batch")
		}
	}
	must(t, s.Snapshot())
	must(t, s.Archive("a", []string{"1", "2"}))
	if len(s.List()) != 0 || !errors.Is(s.Create("1", "infra_dev", "new"), ErrConflict) {
		t.Fatal("archived ID reused")
	}
	b, err := s.Batch("a")
	must(t, err)
	b.Items[0].Title = "changed"
	must(t, s.Snapshot())
	must(t, s.Create("3", "new_aip_dev", "three"))
	must(t, s.Close())
	s = openStore(t, dir)
	if len(s.List()) != 1 {
		t.Fatal("missing log tail")
	}
	must(t, s.Rollback("a"))
	if !slices.Equal(s.List()[:2], before) {
		t.Fatal("rollback failed")
	}
	if !errors.Is(s.Rollback("a"), ErrConflict) || !errors.Is(s.Archive("a", []string{"3"}), ErrConflict) {
		t.Fatal("batch reused")
	}
	after := s.List()
	must(t, s.Close())
	must(t, os.WriteFile(filepath.Join(dir, "snapshot.json"), []byte("{"), 0600))
	s = openStore(t, dir)
	if !slices.Equal(s.List(), after) {
		t.Fatal("failed to rebuild damaged snapshot")
	}
	b, err = s.Batch("a")
	must(t, err)
	if !b.RolledBack || !slices.Equal(b.Items, before) {
		t.Fatal(b)
	}
}

func TestLedgerCorruption(t *testing.T) {
	for _, mode := range []string{"prefix", "tail", "partial", "domain"} {
		t.Run(mode, func(t *testing.T) {
			dir := t.TempDir()
			s := openStore(t, dir)
			must(t, s.Create("1", "infra_dev", "one"))
			if mode == "prefix" {
				must(t, s.Snapshot())
			}
			must(t, s.Close())
			path := filepath.Join(dir, "events.jsonl")
			raw, err := os.ReadFile(path)
			must(t, err)
			switch mode {
			case "partial":
				raw = raw[:len(raw)-1]
			case "domain":
				line, err := encode(2, event{Op: "create", Item: Item{ID: "2", Domain: "review", Title: "x", Status: "pending", Revision: 1}})
				must(t, err)
				raw = append(raw, line...)
			default:
				raw = bytes.Replace(raw, []byte("one"), []byte("two"), 1)
			}
			must(t, os.WriteFile(path, raw, 0600))
			if bad, err := Open(dir); err == nil {
				bad.Close()
				t.Fatal("corruption ignored")
			} else if mode == "domain" && !errors.Is(err, ErrDomain) {
				t.Fatal(err)
			}
			again, err := os.ReadFile(path)
			must(t, err)
			if !bytes.Equal(again, raw) {
				t.Fatal("unexpected log rewrite")
			}
		})
	}
}

func TestConcurrentReadersAndWriters(t *testing.T) {
	dir := t.TempDir()
	s := openStore(t, dir)
	var group sync.WaitGroup
	for n := 0; n < 16; n++ {
		group.Add(1)
		go func() {
			defer group.Done()
			id := fmt.Sprint(n)
			if err := s.Create(id, "infra_dev", id); err != nil {
				t.Error(err)
			}
			if _, err := s.Get(id); err != nil {
				t.Error(err)
			}
			s.List()
			if n%4 == 0 {
				if err := s.Snapshot(); err != nil {
					t.Error(err)
				}
			}
			if err := s.Transition(id, "running"); err != nil {
				t.Error(err)
			}
		}()
	}
	group.Wait()
	must(t, s.Close())
	got := openStore(t, dir).List()
	if len(got) != 16 {
		t.Fatal(len(got))
	}
	for _, i := range got {
		if i.Status != "running" || i.Revision != 2 {
			t.Fatal(i)
		}
	}
}

func TestHTTP(t *testing.T) {
	h := openStore(t, t.TempDir()).Handler()
	call := func(method, path, body string, want int) string {
		t.Helper()
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest(method, "/v6/"+path, strings.NewReader(body)))
		if w.Code != want {
			t.Fatalf("%s %s: %d %s", method, path, w.Code, w.Body.String())
		}
		return w.Body.String()
	}
	call("POST", "items", `{"id":"1","domain":"review","title":"one"}`, 400)
	call("POST", "items", `{"id":"1","domain":"review","domain":"infra_dev","title":"one"}`, 400)
	call("POST", "items", `{"id":"1","domain":"infra_dev","title":"one"}`, 204)
	call("PATCH", "items/1", `{"domain":"archive"}`, 400)
	call("PATCH", "items/1", `{"title":"two"}`, 204)
	call("POST", "items/1/transition", `{"status":"completed"}`, 409)
	call("POST", "items/1/transition", `{"status":"running"}`, 204)
	before := call("GET", "items/1", "", 200)
	call("POST", "batches", `{"batch_id":"a","ids":["1"]}`, 204)
	call("GET", "items/1", "", 404)
	call("GET", "batches/a", "", 200)
	call("POST", "snapshot", "", 204)
	call("POST", "batches/a/rollback", "", 204)
	if call("GET", "items/1", "", 200) != before {
		t.Fatal("changed after rollback")
	}
	call("DELETE", "items/1", "", 204)
	if call("GET", "items", "", 200) != "[]\n" {
		t.Fatal("delete failed")
	}
}
