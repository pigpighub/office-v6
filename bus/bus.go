// Package bus implements the office-contract ipc.Bus method set in process.
package bus

import (
	"bytes"
	"context"
	"errors"
	"sync"
)

var ErrBusy = errors.New("subscriber queue full")
var ErrInvalid = errors.New("empty topic or nil callback")

type Bus struct {
	mu       sync.Mutex
	topics   map[string]map[chan []byte]struct{}
	capacity int
}

func New(capacity int) *Bus {
	return &Bus{topics: make(map[string]map[chan []byte]struct{}), capacity: max(1, capacity)}
}

// Publish enqueues for all current subscribers or none. No replay.
// Only publishers send, under mu. Receivers can only free capacity.
func (b *Bus) Publish(ctx context.Context, topic string, data []byte) error {
	if topic == "" {
		return ErrInvalid
	}
	b.mu.Lock()
	defer b.mu.Unlock()
	if err := ctx.Err(); err != nil {
		return err
	}
	for q := range b.topics[topic] {
		if len(q) == cap(q) {
			return ErrBusy
		}
	}
	for q := range b.topics[topic] {
		q <- bytes.Clone(data)
	}
	return nil
}

func (b *Bus) Count(topic string) int {
	b.mu.Lock()
	defer b.mu.Unlock()
	return len(b.topics[topic])
}

// Subscribe runs callbacks sequentially outside the lock. A callback in
// progress must return before cancellation can finish.
func (b *Bus) Subscribe(ctx context.Context, topic string, receive func([]byte) error) error {
	if topic == "" || receive == nil {
		return ErrInvalid
	}
	q := make(chan []byte, b.capacity)
	b.mu.Lock()
	if err := ctx.Err(); err != nil {
		b.mu.Unlock()
		return err
	}
	if b.topics[topic] == nil {
		b.topics[topic] = make(map[chan []byte]struct{})
	}
	b.topics[topic][q] = struct{}{}
	b.mu.Unlock()
	defer func() {
		b.mu.Lock()
		defer b.mu.Unlock()
		delete(b.topics[topic], q)
		if len(b.topics[topic]) == 0 {
			delete(b.topics, topic)
		}
	}()
	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case data := <-q:
			if err := ctx.Err(); err != nil {
				return err
			}
			if err := receive(data); err != nil {
				return err
			}
		}
	}
}
