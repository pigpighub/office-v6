package control

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
)

// Migrate publishes all three partitions together. Never replace a live ledger.
func Migrate(path, dest string) (Report, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return Report{}, err
	}
	return migrate(data, dest)
}

func persist(dest string, log []byte, archive, quarantine []string, report Report) error {
	if _, err := os.Lstat(dest); !errors.Is(err, os.ErrNotExist) {
		if err != nil {
			return err
		}
		return ErrConflict
	}
	parent := filepath.Dir(dest)
	stage, err := os.MkdirTemp(parent, ".migration-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(stage)
	files := map[string][]byte{"events.jsonl": log}
	for name, v := range map[string]any{"archive.json": archive, "quarantine.json": quarantine, "report.json": report} {
		data, err := json.Marshal(v)
		if err != nil {
			return err
		}
		files[name] = data
	}
	for name, b := range files {
		path := filepath.Join(stage, name)
		f, err := os.OpenFile(path, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0600)
		if err != nil {
			return err
		}
		if _, err = f.Write(b); err == nil {
			err = f.Sync()
		}
		if err = errors.Join(err, f.Close()); err != nil {
			return err
		}
		actual, err := os.ReadFile(path)
		if err != nil {
			return err
		}
		if digest(actual) != digest(b) {
			return errors.New("迁移文件回读不一致")
		}
	}
	store, err := Open(stage)
	if err != nil {
		return err
	}
	active, err := json.Marshal(store.state.Active)
	if err = errors.Join(err, store.Close()); err != nil {
		return err
	}
	if digest(active) != report.ManagedSHA256 {
		return errors.New("管理账本重放结果不一致")
	}
	if err = syncDir(stage); err != nil {
		return err
	}
	if err = os.Rename(stage, dest); err != nil {
		return err
	}
	return syncDir(parent)
}
