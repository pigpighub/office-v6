// Package router selects a handler once at request admission.
package router

import (
	"net/http"
	"os"
)

type Router struct {
	Marker         string
	Direct, Origin http.Handler
}

// Enabled treats an absent, unreadable or non-regular marker as disabled.
func (s Router) Enabled() bool {
	info, err := os.Lstat(s.Marker)
	return err == nil && info.Mode().IsRegular()
}

func (s Router) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if s.Enabled() {
		w.Header().Set("X-Office-Path", "direct")
		s.Direct.ServeHTTP(w, r)
		return
	}
	w.Header().Set("X-Office-Path", "origin")
	s.Origin.ServeHTTP(w, r)
}
