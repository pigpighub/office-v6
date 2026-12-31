// Package results serves internal documents using the inspector's login check.
package results

import (
	"compress/gzip"
	"embed"
	"net/http"
	"os"
	"strings"
)

//go:embed index.html results.js style.css
var assets embed.FS

const page = "/production/results/"
const api = "/api/v1/production/results"

func Register(mux *http.ServeMux, catalog string, signedIn func(*http.Request) bool) {
	base := strings.TrimSuffix(page, "/")
	serve := func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("Cache-Control", "private, no-store, no-transform")
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("Referrer-Policy", "no-referrer")
		h.Set("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
		path := r.URL.Path
		if !signedIn(r) {
			if path == page || path == base || path == page+"index.html" {
				http.Redirect(w, r, "/", http.StatusFound)
			} else {
				http.Error(w, "session required", http.StatusUnauthorized)
			}
			return
		}
		switch path {
		case base:
			http.Redirect(w, r, page, http.StatusFound)
			return
		case api, api + "/":
			data, err := os.ReadFile(catalog)
			if err != nil {
				http.Error(w, "无法读取成果索引", http.StatusServiceUnavailable)
				return
			}
			h.Set("Content-Type", "application/json; charset=utf-8")
			h.Add("Vary", "Accept-Encoding")
			for _, coding := range strings.Split(r.Header.Get("Accept-Encoding"), ",") {
				if strings.EqualFold(strings.TrimSpace(coding), "gzip") {
					h.Set("Content-Encoding", "gzip")
					writer := gzip.NewWriter(w)
					writer.Write(data)
					writer.Close()
					return
				}
			}
			w.Write(data)
			return
		}
		name := strings.TrimPrefix(path, page)
		switch name {
		case "", "index.html":
			name = "index.html"
			h.Set("Content-Type", "text/html; charset=utf-8")
		case "results.js":
			h.Set("Content-Type", "text/javascript; charset=utf-8")
		case "style.css":
			h.Set("Content-Type", "text/css; charset=utf-8")
		default:
			http.NotFound(w, r)
			return
		}
		data, err := assets.ReadFile(name)
		if err != nil {
			http.NotFound(w, r)
			return
		}
		w.Write(data)
	}
	for _, path := range []string{base, page, api, api + "/"} {
		mux.HandleFunc("GET "+path, serve)
	}
}
