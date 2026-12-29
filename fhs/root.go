// Package fhs owns the AIOS-FHS v1 directory layout.
package fhs

import (
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"slices"
	"strings"
)

var names = []string{"bin", "etc", "sys", "kb", "work", "var", "tmp"}

// Open creates missing top-level directories only when initialize is true.
// The parent of the dedicated OfficeOS root must be trusted by the operator.
func Open(dir string, initialize bool) (*os.Root, error) {
	if !filepath.IsAbs(dir) || filepath.Dir(filepath.Clean(dir)) == filepath.Clean(dir) {
		return nil, errors.New("specify an absolute, dedicated OfficeOS root")
	}
	dir = filepath.Clean(dir)
	if initialize {
		if err := os.MkdirAll(dir, 0750); err != nil {
			return nil, err
		}
	}
	info, err := os.Lstat(dir)
	if err != nil {
		return nil, err
	}
	if !info.IsDir() {
		return nil, fmt.Errorf("invalid root %s", dir)
	}
	r, err := os.OpenRoot(dir)
	if err != nil {
		return nil, err
	}
	if err = check(r, initialize); err != nil {
		r.Close()
		return nil, err
	}
	return r, nil
}

func check(r *os.Root, initialize bool) error {
	entries, err := fs.ReadDir(r.FS(), ".")
	if err != nil {
		return err
	}
	for _, e := range entries {
		if !slices.Contains(names, e.Name()) || !e.IsDir() {
			return fmt.Errorf("unexpected root entry %q", e.Name())
		}
	}
	for _, name := range names {
		if initialize {
			if err := r.Mkdir(name, 0750); err != nil && !errors.Is(err, fs.ErrExist) {
				return err
			}
		}
		if err := directory(r, name); err != nil {
			return err
		}
	}
	return nil
}

func directory(r *os.Root, name string) error {
	info, err := r.Lstat(name)
	if err != nil {
		return err
	}
	if !info.IsDir() {
		return fmt.Errorf("not a directory: %s", name)
	}
	return nil
}

// Sub opens an existing directory and rejects aliases between mount points.
func Sub(r *os.Root, name string) (*os.Root, error) {
	if !fs.ValidPath(name) || strings.ContainsAny(name, "\\:") || !slices.Contains(names, strings.Split(name, "/")[0]) {
		return nil, fs.ErrInvalid
	}
	prefix := ""
	for _, part := range strings.Split(name, "/") {
		prefix += part
		if err := directory(r, prefix); err != nil {
			return nil, err
		}
		prefix += "/"
	}
	return r.OpenRoot(name)
}
