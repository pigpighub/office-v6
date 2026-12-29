package control

import (
	"errors"
	"reflect"
	"strings"
	"testing"
)

func TestLosslessRouting(t *testing.T) {
	const one = `{"kind":"todo","record_id":"1","title":"甲","status":"staging","revision":5,"decision":"infra_dev","extra":{"n":1234567890123456789}}`
	const two = `{"kind":"task","record_id":"1","title":"乙","status":"completed","revision":2,"decision":"review"}`
	const three = `{"kind":"todo","record_id":"2","title":"丙","status":"done","revision":3,"decision":"archive"}`
	manifest := func(records ...string) []byte {
		return []byte(`{"batch_id":"b","records":[` + strings.Join(records, ",") + `]}`)
	}
	raw := manifest(one, two, three)
	if _, err := checkManifest(manifest(strings.Replace(one, "staging", "completed", 1))); err != nil {
		t.Fatal(err)
	}
	a, err := checkManifest(raw)
	must(t, err)
	b, err := checkManifest(raw)
	must(t, err)
	if !reflect.DeepEqual(a, b) || a.Verified != 3 || a.Imported != 1 || a.Archived != 1 || a.Quarantined != 1 || a.Domains["infra_dev"] != 1 {
		t.Fatal(a, b)
	}
	for n, record := range []string{one, two, three} {
		changed, err := checkManifest([]byte(strings.Replace(string(raw), record, strings.Replace(record, "}", `,"note":"原文"}`, 1), 1)))
		must(t, err)
		if changed.ReportSHA256 == a.ReportSHA256 || (changed.ManagedSHA256 != a.ManagedSHA256) != (n == 0) || (changed.QuarantineSHA256 != a.QuarantineSHA256) != (n == 1) || (changed.ArchiveSHA256 != a.ArchiveSHA256) != (n == 2) {
			t.Fatal("lost metadata", n)
		}
	}
	if _, err = checkManifest(manifest(strings.Replace(one, "infra_dev", "other", 1))); !errors.Is(err, ErrDomain) {
		t.Fatal(err)
	}
	for _, bad := range [][]byte{manifest(), manifest(one, one), manifest(one, strings.Replace(two, "task", "todo", 1)), manifest("null"), manifest(strings.Replace(one, `"decision"`, `"decision":"review","decision"`, 1)), append(raw, '{'), {0xff}} {
		if _, err := checkManifest(bad); err == nil {
			t.Fatal("invalid input accepted")
		}
	}
}
