package main

import "errors"

// The Go syscall package does not expose NetBSD statvfs.
func freeBytes(string) (int64, error) { return 0, errors.ErrUnsupported }
