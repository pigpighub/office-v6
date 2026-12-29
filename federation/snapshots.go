package federation

import (
	"encoding/json"
	"errors"
	"io"
	"math"
	"os"
	"time"
)

// Quota is the subscription total from N32. It already includes the TX delta.
type Quota struct {
	Month                 string    `json:"month"`
	Unit                  string    `json:"unit"`
	HostGB                float64   `json:"host_gb"`
	ObjectStorageGB       float64   `json:"object_storage_gb"`
	UsedGB                float64   `json:"used_gb"`
	LimitGB               float64   `json:"limit_gb"`
	IncludesObjectStorage bool      `json:"includes_object_storage"`
	UpdatedAt             time.Time `json:"updated_at"`
	LastIntervalEnd       time.Time `json:"last_interval_end"`
	TXDeltaBytes          int64     `json:"tx_delta_bytes"`
}

func (q Quota) Percent() float64 { return q.UsedGB / q.LimitGB * 100 }

func ParseQuota(data []byte) (Quota, error) {
	var q Quota
	// A missing total must not turn into an apparent zero-usage month.
	var fields struct {
		*Quota
		Used *float64 `json:"used_gb"`
	}
	fields.Quota = &q
	if json.Unmarshal(data, &fields) != nil || fields.Used == nil || *fields.Used < 0 || q.LimitGB <= 0 || q.Unit != "GB" || q.UpdatedAt.IsZero() || q.Month != q.UpdatedAt.UTC().Format("2006-01") {
		return Quota{}, errors.New("invalid N32 snapshot")
	}
	q.UsedGB = *fields.Used
	if math.IsInf(q.Percent(), 0) {
		return Quota{}, errors.New("invalid quota ratio")
	}
	return q, nil
}

type Hostlock struct {
	Slots
	UpdatedAt time.Time `json:"updated_at"`
}

// ParseHostlock accepts native AcquireStats/CallStats or a used/max snapshot.
// Native records have no capacity or timestamp. The caller supplies those.
func ParseHostlock(data []byte, defaultMax int, mtime time.Time) (Hostlock, error) {
	var record struct {
		ActiveEstimate *int
		MaxSlots       *int
		Active         *int      `json:"active_estimate"`
		Capacity       *int      `json:"max_slots"`
		Used           *int      `json:"used"`
		Max            *int      `json:"max"`
		UpdatedAt      time.Time `json:"updated_at"`
	}
	invalid := errors.New("invalid hostlock snapshot")
	if json.Unmarshal(data, &record) != nil {
		return Hostlock{}, invalid
	}
	var used, limit *int
	for _, v := range []*int{record.ActiveEstimate, record.Active, record.Used} {
		if v != nil {
			if used != nil && *used != *v {
				return Hostlock{}, invalid
			}
			used = v
		}
	}
	for _, v := range []*int{record.MaxSlots, record.Capacity, record.Max} {
		if v != nil {
			if limit != nil && *limit != *v {
				return Hostlock{}, invalid
			}
			limit = v
		}
	}
	if limit == nil {
		limit = &defaultMax
	}
	if record.UpdatedAt.IsZero() {
		record.UpdatedAt = mtime.UTC()
	}
	if used == nil || record.UpdatedAt.IsZero() {
		return Hostlock{}, invalid
	}
	h := Hostlock{Slots{*used, *limit}, record.UpdatedAt}
	if !h.valid() {
		return Hostlock{}, invalid
	}
	return h, nil
}

func expired(now, at time.Time, ttl time.Duration) bool {
	return at.After(now) || now.Sub(at) >= ttl
}

// Stat and read through the same handle when a producer replaces a snapshot.
func readFile(path string) ([]byte, time.Time, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, time.Time{}, err
	}
	defer f.Close()
	info, err := f.Stat()
	if err != nil {
		return nil, time.Time{}, err
	}
	const maxSize = 1 << 20
	if !info.Mode().IsRegular() || info.Size() > maxSize {
		return nil, time.Time{}, errors.New("invalid snapshot file")
	}
	b, err := io.ReadAll(io.LimitReader(f, maxSize+1))
	if len(b) > maxSize {
		return nil, time.Time{}, errors.New("snapshot too large")
	}
	return b, info.ModTime(), err
}

func (e *Engine) readSnapshots(s *Summary) {
	if path := e.cfg.QuotaFile; path != "" {
		b, _, err := readFile(path)
		if err != nil {
			s.Errors["quota"] = "unavailable"
		} else if q, err := ParseQuota(b); err != nil {
			s.Errors["quota"] = "invalid"
		} else {
			pct := q.Percent()
			s.EgressPercent = &pct
			s.Quota = &q
		}
	}
	if path := e.cfg.HostlockFile; path != "" {
		b, mtime, err := readFile(path)
		if err != nil {
			s.Errors["hostlock"] = "unavailable"
		} else if h, err := ParseHostlock(b, e.cfg.MaxSlots, mtime); err != nil {
			s.Errors["hostlock"] = "invalid"
		} else {
			s.setSlots(h.Slots, h.UpdatedAt, false)
		}
	}
}
