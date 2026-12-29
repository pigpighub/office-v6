package bus

import (
	"context"
	"errors"
	"runtime"
	"sync"
	"testing"
	"time"
)

func waitCount(t *testing.T, b *Bus, n int) {
	t.Helper()
	deadline := time.Now().Add(5 * time.Second)
	for b.Count("topic") != n {
		if time.Now().After(deadline) {
			t.Fatal("subscription count", b.Count("topic"))
		}
		runtime.Gosched()
	}
}

func TestFanout(t *testing.T) {
	b := New(2)
	ctx, cancel := context.WithTimeout(t.Context(), 5*time.Second)
	defer cancel()
	done := make(chan error, 2)
	stop := errors.New("stop")
	for range 2 {
		go func() {
			done <- b.Subscribe(ctx, "topic", func(p []byte) error {
				if string(p) != "a" {
					return errors.New("payload shared or wrong topic")
				}
				p[0] = 'z'
				return stop
			})
		}()
	}
	waitCount(t, b, 2)
	if err := b.Publish(ctx, "another", nil); err != nil {
		t.Fatal(err)
	}
	data := []byte("a")
	if err := b.Publish(ctx, "topic", data); err != nil {
		t.Fatal(err)
	}
	data[0] = 'x'
	for range 2 {
		if err := <-done; err != stop {
			t.Fatal(err)
		}
	}
	waitCount(t, b, 0)
}

func TestFullQueueAndCancellation(t *testing.T) {
	b := New(1)
	ctx, cancel := context.WithTimeout(t.Context(), 5*time.Second)
	defer cancel()
	done := make(chan error, 2)
	entered := make(chan struct{})
	go func() {
		done <- b.Subscribe(ctx, "topic", func([]byte) error {
			close(entered)
			<-ctx.Done()
			return nil
		})
	}()
	waitCount(t, b, 1)
	if err := b.Publish(ctx, "topic", nil); err != nil {
		t.Fatal(err)
	}
	select {
	case <-entered:
	case <-ctx.Done():
		t.Fatal(ctx.Err())
	}
	if err := b.Publish(ctx, "topic", nil); err != nil {
		t.Fatal(err)
	}
	go func() {
		done <- b.Subscribe(ctx, "topic", func([]byte) error { return errors.New("partial delivery") })
	}()
	waitCount(t, b, 2)
	if err := b.Publish(ctx, "topic", nil); err != ErrBusy {
		t.Fatal(err)
	}
	cancel()
	for range 2 {
		if err := <-done; err != context.Canceled {
			t.Fatal(err)
		}
	}
	if err := b.Publish(ctx, "topic", nil); err != context.Canceled {
		t.Fatal(err)
	}
	waitCount(t, b, 0)
}

func TestConcurrentPublish(t *testing.T) {
	const writers = 8
	const messages = 100
	ctx, cancel := context.WithTimeout(t.Context(), 5*time.Second)
	defer cancel()
	b := New(writers * messages)
	done := make(chan error, 1)
	go func() {
		next := [writers]byte{}
		count := 0
		done <- b.Subscribe(ctx, "topic", func(data []byte) error {
			if data[1] != next[data[0]] {
				return errors.New("out of order")
			}
			next[data[0]]++
			count++
			if count == writers*messages {
				cancel()
			}
			return nil
		})
	}()
	waitCount(t, b, 1)
	var wg sync.WaitGroup
	for i := range writers {
		wg.Go(func() {
			for j := range messages {
				if err := b.Publish(ctx, "topic", []byte{byte(i), byte(j)}); err != nil {
					t.Error(err)
					return
				}
			}
		})
	}
	wg.Wait()
	if err := <-done; err != context.Canceled {
		t.Fatal(err)
	}
}
