// Package quota meters public HTTP response bodies within one billing period.
package quota

import (
	"errors"
	"net/http"
	"strconv"
	"sync"
)

const DefaultLimit int64 = 10_000_000_000_000

type Config struct {
	Limit int64
	// Thresholds are percentages in strictly increasing order. Default: 80,90,100.
	Thresholds []int
	// Alert runs outside the lock once per crossing. It may run concurrently.
	Alert func(percent int, usage Usage)
}

type Usage struct {
	Local, External, Used, Reserved, Limit int64
}

type Meter struct {
	mu         sync.Mutex
	usage      Usage
	thresholds []int
	alert      func(int, Usage)
}

func New(c Config) (*Meter, error) {
	if c.Limit == 0 {
		c.Limit = DefaultLimit
	}
	if c.Limit < 0 {
		return nil, errors.New("negative quota")
	}
	if c.Thresholds == nil {
		c.Thresholds = []int{80, 90, 100}
	}
	prev := 0
	for _, p := range c.Thresholds {
		if p <= prev || p > 100 {
			return nil, errors.New("expected increasing thresholds within 1..100")
		}
		prev = p
	}
	return &Meter{usage: Usage{Limit: c.Limit}, thresholds: append([]int(nil), c.Thresholds...), alert: c.Alert}, nil
}

func (m *Meter) Usage() Usage {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.usage
}

// Merge accepts a cumulative external count including exactly localAtSample
// bytes from this meter. Replayed and older samples cannot reduce usage.
func (m *Meter) Merge(total, localAtSample int64) error {
	m.mu.Lock()
	if localAtSample < 0 || localAtSample > m.usage.Local || total < localAtSample {
		m.mu.Unlock()
		return errors.New("inconsistent external snapshot")
	}
	m.usage.External = max(m.usage.External, total-localAtSample)
	m.updateAndUnlock()
	return nil
}

func (m *Meter) updateAndUnlock() {
	u := m.usage
	u.Used = u.Local + u.External
	if u.Used < 0 {
		u.Used = 1<<63 - 1
	}
	m.usage = u
	pending := m.thresholds
	for len(m.thresholds) > 0 {
		p := int64(m.thresholds[0])
		if u.Used < u.Limit/100*p+(u.Limit%100*p+99)/100 {
			break
		}
		m.thresholds = m.thresholds[1:]
	}
	pending = pending[:len(pending)-len(m.thresholds)]
	m.mu.Unlock()
	if m.alert != nil {
		for _, p := range pending {
			m.alert(p, u)
		}
	}
}

// Reserve before writing to prevent concurrent requests spending the same bytes.
func (m *Meter) reserve(n int64) bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	u := &m.usage
	if u.Used >= u.Limit || n > u.Limit-u.Used-u.Reserved {
		return false
	}
	u.Reserved += n
	return true
}

func (m *Meter) settle(reserved, written int64) {
	m.mu.Lock()
	m.usage.Reserved -= reserved
	m.usage.Local += written
	m.updateAndUnlock()
}

var ErrLimit = errors.New("public egress quota exceeded")

type writer struct {
	http.ResponseWriter
	meter                          *Meter
	head, committed, denied, fixed bool
	left                           int64
}

func (w *writer) Unwrap() http.ResponseWriter { return w.ResponseWriter }

func (w *writer) reject() {
	w.denied = true
	h := w.Header()
	h.Del("Content-Range")
	h.Del("Content-Encoding")
	h.Del("ETag")
	h.Set("Cache-Control", "no-store")
	h.Set("Content-Length", "0")
	w.ResponseWriter.WriteHeader(http.StatusTooManyRequests)
}

func (w *writer) WriteHeader(code int) {
	if w.denied || w.committed {
		return
	}
	if code < 200 {
		w.ResponseWriter.WriteHeader(code)
		return
	}
	w.committed = true
	if !w.head && code != 204 && code != 304 {
		if n, err := strconv.ParseInt(w.Header().Get("Content-Length"), 10, 64); err == nil && n >= 0 {
			if !w.meter.reserve(n) {
				w.reject()
				return
			}
			w.left = n
			w.fixed = true
		}
	}
	w.ResponseWriter.WriteHeader(code)
}

func (w *writer) Write(p []byte) (int, error) {
	size := int64(len(p))
	if w.denied {
		return 0, ErrLimit
	}
	if w.head {
		if !w.committed {
			w.WriteHeader(200)
		}
		return len(p), nil
	}
	if !w.committed && w.Header().Get("Content-Length") != "" {
		w.WriteHeader(200)
	}
	if w.denied {
		return 0, ErrLimit
	}
	if w.fixed {
		if size > w.left {
			return 0, http.ErrContentLength
		}
	} else if !w.meter.reserve(size) {
		if w.committed {
			panic(http.ErrAbortHandler)
		}
		w.reject()
		return 0, ErrLimit
	} else {
		w.left = size
	}
	w.committed = true
	n, err := w.ResponseWriter.Write(p)
	charge := int64(n)
	if !w.fixed {
		charge = size
	}
	w.left -= charge
	w.meter.settle(charge, int64(n))
	return n, err
}

func (w *writer) FlushError() error {
	if !w.committed {
		w.WriteHeader(200)
	}
	if w.denied {
		return ErrLimit
	}
	return http.NewResponseController(w.ResponseWriter).Flush()
}

func (m *Meter) Wrap(next http.Handler) http.Handler {
	return http.HandlerFunc(func(out http.ResponseWriter, r *http.Request) {
		w := &writer{ResponseWriter: out, meter: m, head: r.Method == "HEAD"}
		u := m.Usage()
		if !w.head && u.Used >= u.Limit {
			w.reject()
			return
		}
		defer func() {
			if w.left != 0 {
				m.settle(w.left, 0)
			}
			// ReverseProxy aborts on downstream write errors. A rejected
			// response already has a complete, empty 429 to deliver.
			if w.denied {
				if v := recover(); v != nil && v != http.ErrAbortHandler {
					panic(v)
				}
			}
		}()
		next.ServeHTTP(w, r)
	})
}
