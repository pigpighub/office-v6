//go:build linux || darwin || freebsd || dragonfly || openbsd || netbsd

package main

import (
	"os"
	"syscall"
)

func directoryAccess(path string) error {
	st, err := os.Stat(path)
	if err != nil {
		return err
	}
	// Even a privileged diagnostic process should flag read-only mounts.
	mode := st.Mode().Perm()
	if mode&0444 == 0 || mode&0222 == 0 || mode&0111 == 0 {
		return os.ErrPermission
	}
	return syscall.Access(path, 7) // R_OK | W_OK | X_OK
}
