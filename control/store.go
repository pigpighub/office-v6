package control

import (
	"bufio"
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"hash"
	"io"
	"os"
	"path/filepath"
	"sync"
)

var errStorage = errors.New("存储错误")

func digest(b []byte) string { return fmt.Sprintf("%x", sha256.Sum256(b)) }

type entry struct {
	Seq      uint64 `json:"seq"`
	Event    event  `json:"event"`
	Checksum string `json:"sha256,omitempty"`
}

func encode(seq uint64, e event) ([]byte, error) {
	row := entry{Seq: seq, Event: e}
	raw, err := json.Marshal(row)
	if err != nil {
		return nil, err
	}
	row.Checksum = digest(raw)
	raw, err = json.Marshal(row)
	return append(raw, '\n'), err
}

type ledger struct {
	state  index
	seq    uint64
	size   int64
	prefix hash.Hash
}

func emptyLedger() ledger { return ledger{state: newIndex(), prefix: sha256.New()} }

func (l *ledger) advance(line []byte, apply func()) {
	apply()
	l.seq++
	l.size += int64(len(line))
	l.prefix.Write(line)
}

func (l *ledger) replay(input io.Reader) error {
	r := bufio.NewReader(input)
	for {
		line, err := r.ReadBytes('\n')
		if err == io.EOF {
			if len(line) == 0 {
				return nil
			}
			return fmt.Errorf("账本第 %d 行不完整", l.seq+1)
		}
		if err != nil {
			return err
		}
		var row entry
		if err = json.Unmarshal(line, &row); err != nil {
			return fmt.Errorf("账本第 %d 行: %w", l.seq+1, err)
		}
		want, err := encode(l.seq+1, row.Event)
		if err != nil || !bytes.Equal(line, want) {
			return fmt.Errorf("账本第 %d 行序号或 SHA-256 校验失败", l.seq+1)
		}
		apply, err := l.state.prepare(row.Event)
		if err != nil {
			return fmt.Errorf("账本第 %d 行: %w", l.seq+1, err)
		}
		l.advance(line, apply)
	}
}

// Store owns the directory until Close. Concurrent callers share one Store.
type Store struct {
	mu sync.RWMutex
	ledger
	dir        string
	file, lock *os.File
	failed     error
}

func Open(dir string) (*Store, error) {
	abs, err := filepath.Abs(dir)
	if err != nil {
		return nil, err
	}
	if err = os.MkdirAll(abs, 0700); err != nil {
		return nil, err
	}
	lock, err := lockDirectory(filepath.Join(abs, "writer.lock"))
	if err != nil {
		return nil, fmt.Errorf("无法独占数据目录 %s: %w", abs, err)
	}
	s := &Store{ledger: emptyLedger(), dir: abs, lock: lock}
	defer func() {
		if err != nil {
			s.Close()
		}
	}()
	data, err := os.ReadFile(filepath.Join(abs, "snapshot.json"))
	flags := os.O_RDWR | os.O_APPEND
	if errors.Is(err, os.ErrNotExist) {
		flags |= os.O_CREATE
	} else if err != nil {
		return nil, err
	}
	s.file, err = os.OpenFile(filepath.Join(abs, "events.jsonl"), flags, 0600)
	if err != nil {
		return nil, err
	}
	if flags&os.O_CREATE != 0 {
		if err = syncDir(abs); err != nil {
			return nil, err
		}
	}
	if len(data) > 0 {
		if err = s.restore(data); err != nil {
			return nil, err
		}
	}
	if err = s.replay(s.file); err != nil {
		return nil, err
	}
	return s, nil
}

func (s *Store) Close() error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.lock == nil {
		return nil
	}
	var err error
	if s.file != nil {
		err = s.file.Close()
	}
	err = errors.Join(err, s.lock.Close())
	s.lock = nil
	s.failed = os.ErrClosed
	return err
}

func (s *Store) commit(e event) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.failed != nil {
		return s.failed
	}
	apply, err := s.state.prepare(e)
	if err != nil {
		return err
	}
	line, err := encode(s.seq+1, e)
	if err != nil {
		return err
	}
	if _, err = s.file.Write(line); err == nil {
		err = s.file.Sync()
	}
	if err != nil {
		s.failed = fmt.Errorf("%w，账本写入结果不确定，请重新打开并检查账本: %w", errStorage, err)
		return s.failed
	}
	s.advance(line, apply)
	return nil
}

type snapshot struct {
	Seq      uint64 `json:"seq"`
	Size     int64  `json:"bytes"`
	Prefix   string `json:"ledger_sha256"`
	State    index  `json:"state"`
	Checksum string `json:"sha256,omitempty"`
}

func (s *Store) restore(data []byte) error {
	var snap snapshot
	if json.Unmarshal(data, &snap) != nil || snap.State.Active == nil || snap.State.Batches == nil || snap.Size < 0 {
		return nil // Discard an unreadable cache and replay the entire log.
	}
	checksum := snap.Checksum
	snap.Checksum = ""
	raw, err := json.Marshal(snap)
	if err != nil || digest(raw) != checksum {
		return nil
	}
	if _, err = io.CopyN(s.prefix, s.file, snap.Size); err != nil {
		return fmt.Errorf("快照对应的账本不完整: %w", err)
	}
	if hex.EncodeToString(s.prefix.Sum(nil)) != snap.Prefix {
		return errors.New("账本与快照的 SHA-256 不匹配")
	}
	for _, v := range snap.State.Active {
		if !validDomain(v.Domain) {
			return ErrDomain
		}
	}
	for _, b := range snap.State.Batches {
		for _, v := range b.Items {
			if !validDomain(v.Domain) {
				return ErrDomain
			}
		}
	}
	s.seq, s.size, s.state = snap.Seq, snap.Size, snap.State
	return nil
}

func (s *ledger) snapshotBytes() ([]byte, error) {
	snap := snapshot{Seq: s.seq, Size: s.size, Prefix: hex.EncodeToString(s.prefix.Sum(nil)), State: s.state}
	raw, err := json.Marshal(snap)
	if err != nil {
		return nil, err
	}
	snap.Checksum = digest(raw)
	return json.Marshal(snap)
}

// VerifyLedger replays the log without opening a writer or trusting cached state.
// Read the snapshot first so a concurrent append cannot make it newer than the log.
func VerifyLedger(dir *os.Root) (uint64, error) {
	for _, name := range []string{"events.jsonl", "snapshot.json"} {
		st, err := dir.Lstat(name)
		if name == "snapshot.json" && errors.Is(err, os.ErrNotExist) {
			continue
		}
		if err != nil {
			return 0, err
		}
		if !st.Mode().IsRegular() {
			return 0, fmt.Errorf("%s 不是普通文件", name)
		}
	}
	data, err := dir.ReadFile("snapshot.json")
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		return 0, err
	}
	hasSnapshot := err == nil
	f, err := dir.Open("events.jsonl")
	if err != nil {
		return 0, err
	}
	defer f.Close()
	st, err := f.Stat()
	if err != nil {
		return 0, err
	}
	l := emptyLedger()
	log := io.LimitReader(f, st.Size())
	if hasSnapshot {
		var header struct {
			Size int64 `json:"bytes"`
		}
		if json.Unmarshal(data, &header) != nil || header.Size < 0 || header.Size > st.Size() {
			return 0, errors.New("快照无效或账本不完整")
		}
		if err := l.replay(io.LimitReader(log, header.Size)); err != nil {
			return 0, err
		}
		want, err := l.snapshotBytes()
		if err != nil || !bytes.Equal(data, want) {
			return 0, errors.New("快照与账本重放结果不一致")
		}
	}
	if err := l.replay(log); err != nil {
		return 0, err
	}
	if l.size != st.Size() {
		return 0, io.ErrUnexpectedEOF
	}
	return l.seq, nil
}

// Snapshot writes a complete checkpoint without truncating the event log.
func (s *Store) Snapshot() error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.failed != nil {
		return s.failed
	}
	raw, err := s.snapshotBytes()
	if err != nil {
		return err
	}
	tmp, err := os.CreateTemp(s.dir, ".snapshot-*")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	if _, err = tmp.Write(raw); err == nil {
		err = tmp.Sync()
	}
	if err = errors.Join(err, tmp.Close()); err != nil {
		return err
	}
	if err = os.Rename(tmp.Name(), filepath.Join(s.dir, "snapshot.json")); err != nil {
		return err
	}
	return syncDir(s.dir)
}
