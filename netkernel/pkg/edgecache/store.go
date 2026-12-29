// Package edgecache caches public, immutable or short-lived HTTP responses.
package edgecache

import (
	"bytes"
	"container/list"
	"errors"
	"io"
	"net/http"
	"os"
	"sync"
	"time"
)

const (
	DefaultCapacity int64 = 5 << 30
	DefaultTTL            = 2 * time.Hour
	maxEntries            = 65536
)

type Config struct {
	Dir              string
	Capacity, Memory int64
	TTL              time.Duration
}

type Stats struct {
	Entries      int
	Disk, Memory int64
}

type entry struct {
	key, path string
	size      int64
	expires   time.Time
	header    http.Header
	hot       []byte
	active    int
	elem      *list.Element
}

type Cache struct {
	cfg          Config
	dir          string
	mu           sync.Mutex
	disk, memory int64
	lru          list.List
	byKey        map[string]*entry
	filling      map[string]chan struct{}
}

func New(c Config) (*Cache, error) {
	if c.Capacity == 0 {
		c.Capacity = DefaultCapacity
	}
	if c.Memory == 0 {
		c.Memory = min(64<<20, c.Capacity/4)
	}
	if c.TTL == 0 {
		c.TTL = DefaultTTL
	}
	if c.Dir == "" || c.Capacity < 1 || c.Memory < 0 || c.Memory > c.Capacity || c.TTL < 0 {
		return nil, errors.New("invalid cache configuration")
	}
	if err := os.MkdirAll(c.Dir, 0700); err != nil {
		return nil, err
	}
	dir, err := os.MkdirTemp(c.Dir, "edge-")
	if err != nil {
		return nil, err
	}
	return &Cache{cfg: c, dir: dir, byKey: make(map[string]*entry), filling: make(map[string]chan struct{})}, nil
}

// Close removes this instance's disposable cache after requests drain.
func (c *Cache) Close() error { return os.RemoveAll(c.dir) }

func (c *Cache) Stats() Stats {
	c.mu.Lock()
	defer c.mu.Unlock()
	return Stats{len(c.byKey), c.disk, c.memory}
}

// Active readers keep their entry pinned, including on Windows.
func (c *Cache) remove(e *entry) bool {
	if e.active != 0 {
		return false
	}
	if err := os.Remove(e.path); err != nil && !os.IsNotExist(err) {
		return false
	}
	c.disk -= e.size
	c.memory -= int64(len(e.hot))
	c.lru.Remove(e.elem)
	delete(c.byKey, e.key)
	return true
}

// Account for in-progress writes and memory replicas in the same byte budget.
func (c *Cache) reserve(n int64) bool {
	c.mu.Lock()
	defer c.mu.Unlock()
	if n > c.cfg.Capacity {
		return false
	}
	room := c.cfg.Capacity - n
	for p := c.lru.Back(); c.memory > 0 && c.disk+c.memory > room && p != nil; p = p.Prev() {
		e := p.Value.(*entry)
		if e.active == 0 {
			c.memory -= int64(len(e.hot))
			e.hot = nil
		}
	}
	for p := c.lru.Back(); c.disk+c.memory > room || c.lru.Len() >= maxEntries; {
		if p == nil {
			return false
		}
		e := p.Value.(*entry)
		p = p.Prev()
		c.remove(e)
	}
	c.disk += n
	return true
}

func (c *Cache) lookup(key string, fill bool) (*entry, bool, <-chan struct{}) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if e := c.byKey[key]; e != nil {
		if time.Now().Before(e.expires) {
			c.lru.MoveToFront(e.elem)
			e.active++
			return e, false, nil
		}
		if !c.remove(e) {
			return nil, false, nil
		}
	}
	if fill {
		if pending := c.filling[key]; pending != nil {
			return nil, false, pending
		}
		c.filling[key] = make(chan struct{})
		return nil, true, nil
	}
	return nil, false, nil
}

func (c *Cache) release(e *entry) {
	c.mu.Lock()
	e.active--
	c.mu.Unlock()
}

func (c *Cache) reader(e *entry) (io.ReadSeeker, func(), error) {
	c.mu.Lock()
	hot := e.hot
	c.mu.Unlock()
	if hot != nil {
		return bytes.NewReader(hot), func() {}, nil
	}
	f, err := os.Open(e.path)
	if err != nil {
		return nil, nil, err
	}
	return f, func() { f.Close() }, nil
}

func (c *Cache) publish(e *entry) {
	c.mu.Lock()
	defer c.mu.Unlock()
	// Only small hot responses are duplicated. Bound both the allocation and
	// the read under the lock. Large responses stay on disk.
	if e.size <= 256<<10 && e.size <= c.cfg.Memory-c.memory && e.size <= c.cfg.Capacity-c.disk-c.memory {
		if b, err := os.ReadFile(e.path); err == nil && int64(len(b)) == e.size {
			e.hot = b
			c.memory += e.size
		}
	}
	e.elem = c.lru.PushFront(e)
	c.byKey[e.key] = e
}
