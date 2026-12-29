package federation

import (
	"encoding/json"
	"math"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func write(t *testing.T, path string, b []byte) {
	t.Helper()
	if err := os.WriteFile(path, b, 0600); err != nil {
		t.Fatal(err)
	}
}

// Both files are verbatim JSON blocks from N32, 04:51:20 and 04:51:38 CST.
func TestN32Replay(t *testing.T) {
	dir := t.TempDir()
	cfg, _ := roster(t)
	cfg.QuotaFile = filepath.Join(dir, "sg-outbound-quota.json")
	cfg.HostlockFile = filepath.Join(dir, "hostlock.json")
	write(t, cfg.HostlockFile, []byte(`{"SlotID":2,"ActiveEstimate":3,"QueueDurationMs":43,"MaxSlots":8,"updated_at":"2026-12-29T20:51:20Z"}`))
	e := newEngine(t, cfg)
	handler := e.Handler()
	now := time.Date(2026, 12, 29, 20, 51, 20, 0, time.UTC)
	e.now = func() time.Time { return now }
	var prev Quota
	for i, record := range []struct {
		file string
		used float64
		tx   int64
	}{
		{"sg-outbound-quota-first.json", 296.769076077729, 58624745111},
		{"sg-outbound-quota.json", 297.127325107729, 58982994141},
	} {
		data := read(t, "testdata/"+record.file)
		write(t, cfg.QuotaFile, data)
		raw := get(t, handler, SummaryPath)
		var s Summary
		if err := json.Unmarshal([]byte(raw), &s); err != nil {
			t.Fatal(err)
		}
		q := s.Quota
		if q == nil || q.UsedGB != record.used || q.LimitGB != 10240 || q.TXDeltaBytes != record.tx || !q.IncludesObjectStorage || !q.UpdatedAt.Equal(now) || q.ObjectStorageGB != 2.722255e-06 || s.QuotaStale || math.Abs(*s.EgressPercent-record.used*100/10240) > 1e-12 {
			t.Fatal(raw)
		}
		if *s.FactorySlotsUsed != 3 || *s.FactorySlotsMax != 8 || s.FactoryStale != (i == 1) || len(s.Errors) != 0 {
			t.Fatal(raw)
		}
		if i == 1 && (q.TXDeltaBytes-prev.TXDeltaBytes != 358249030 || math.Round((q.UsedGB-prev.UsedGB)*1e9) != 358249030) {
			t.Fatal("N32 delta mismatch")
		}
		if string(read(t, cfg.QuotaFile)) != string(data) {
			t.Fatal("quota changed")
		}
		t.Logf("%s %.12f / %.0f GB = %.12f%%", q.UpdatedAt.Format(time.RFC3339), q.UsedGB, q.LimitGB, *s.EgressPercent)
		prev = *q
		now = now.Add(18 * time.Second)
	}
	now = prev.UpdatedAt.Add(10 * time.Minute)
	if !e.Summary().QuotaStale || !strings.Contains(get(t, handler, CardsPath), "快照已过期") {
		t.Fatal("missing expiry warning")
	}
}

func TestHostlock(t *testing.T) {
	now := time.Now()
	for _, tc := range []struct {
		record string
		want   Slots
	}{
		{`{"SlotID":1,"QueueDurationMs":0,"ActiveEstimate":2}`, Slots{2, 6}},
		{`{"SlotID":-1,"ActiveEstimate":6,"QueueMs":40,"CallMs":0,"CanceledBeforeCall":true}`, Slots{6, 6}},
		{`{"active_estimate":0,"max_slots":4}`, Slots{0, 4}},
		{`{"used":1,"max":2}`, Slots{1, 2}},
	} {
		h, err := ParseHostlock([]byte(tc.record), 6, now)
		if err != nil || h.Slots != tc.want || !h.UpdatedAt.Equal(now) {
			t.Fatal(h, err)
		}
	}
	for _, bad := range []string{`{}`, `{"SlotID":4}`, `{"used":-1}`, `{"used":7}`, `{"used":1,"max":0}`, `{"used":1,"ActiveEstimate":2}`, `{"used":1,"max_slots":6,"max":5}`} {
		if _, err := ParseHostlock([]byte(bad), 6, now); err == nil {
			t.Error(bad)
		}
	}
}

func TestMissingAndInvalidFiles(t *testing.T) {
	cfg, keys := roster(t)
	dir := t.TempDir()
	cfg.QuotaFile = filepath.Join(dir, "missing.json")
	cfg.HostlockFile = filepath.Join(dir, "hostlock.json")
	e := newEngine(t, cfg)
	b, sig := sign(t, Heartbeat{"4060", time.Now().UnixMilli(), true, &Slots{2, 6}}, keys["4060"])
	if err := e.Accept(b, sig); err != nil {
		t.Fatal(err)
	}
	for _, reason := range []string{"unavailable", "invalid"} {
		s := e.Summary()
		if s.Errors["quota"] != reason || s.Errors["hostlock"] != reason || s.EgressPercent != nil || s.FactorySlotsUsed != nil || !s.DirectGatewayReady || !s.FactoryStale || !s.QuotaStale {
			t.Fatal(s)
		}
		write(t, cfg.QuotaFile, []byte("{"))
		write(t, cfg.HostlockFile, []byte(`{"SlotID":0}`))
	}
	write(t, cfg.QuotaFile, read(t, "testdata/sg-outbound-quota.json"))
	write(t, cfg.HostlockFile, []byte(`{"ActiveEstimate":0}`))
	s := e.Summary()
	if *s.FactorySlotsUsed != 0 || *s.FactorySlotsMax != 6 || len(s.Errors) != 0 || s.EgressPercent == nil {
		t.Fatal(s)
	}
}

func TestQuotaValidation(t *testing.T) {
	const valid = `{"month":"2026-12","unit":"GB","used_gb":0,"limit_gb":10,"updated_at":"2026-12-29T20:51:38Z"}`
	for _, bad := range []string{
		strings.Replace(valid, "GB", "MB", 1), strings.Replace(valid, "2026-12", "2026-11", 1),
		strings.Replace(valid, `"used_gb":0,`, "", 1), strings.Replace(valid, `"used_gb":0`, `"used_gb":-1`, 1),
		strings.Replace(valid, ":10,", ":0,", 1),
	} {
		if _, err := ParseQuota([]byte(bad)); err == nil {
			t.Error(bad)
		}
	}
	for _, v := range []struct {
		used string
		want float64
	}{{":0,", 0}, {":11,", 110}} {
		q, err := ParseQuota([]byte(strings.Replace(valid, ":0,", v.used, 1)))
		if err != nil || math.Abs(q.Percent()-v.want) > 1e-10 {
			t.Fatal(q, err)
		}
	}
}
