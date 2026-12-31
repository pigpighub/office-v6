// Package inspector serves private AIP exports behind the host's human session.
package inspector

import (
	"bytes"
	"crypto/sha256"
	"embed"
	"encoding/hex"
	"encoding/json"
	"io/fs"
	"log"
	"net/http"
	"os"
	"path"
	"strings"
)

// The build copies only the shared reader code into web, never an export.
//
//go:embed web
var assets embed.FS

const (
	page = "/production/inspector/"
	api  = "/api/v1/production/inspects"
)

// Register requires a human login for the document, every asset and the JSON.
func Register(mux *http.ServeMux, directory string, signedIn func(*http.Request) bool) {
	serve := func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("Cache-Control", "private, no-store, no-transform")
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("Referrer-Policy", "no-referrer")
		h.Set("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
		if !signedIn(r) {
			if r.URL.Path == page || r.URL.Path == strings.TrimSuffix(page, "/") {
				http.Redirect(w, r, "/", http.StatusFound)
			} else {
				http.Error(w, "session required", http.StatusUnauthorized)
			}
			return
		}
		if r.URL.Path == api {
			packs, err := catalog(directory, h)
			if err != nil || len(packs) == 0 {
				log.Printf("inspector: no exports available: %v", err)
				http.Error(w, "无法读取流水线", http.StatusServiceUnavailable)
				return
			}
			data, err := json.Marshal(packs)
			if err != nil {
				http.Error(w, "无法读取流水线", http.StatusInternalServerError)
				return
			}
			// Revalidate only after checking the session. No browser storage is needed.
			tag := `"` + digest(data) + `"`
			h.Set("ETag", tag)
			if r.Header.Get("If-None-Match") == tag {
				w.WriteHeader(http.StatusNotModified)
				return
			}
			h.Set("Content-Type", "application/json; charset=utf-8")
			w.Write(data)
			return
		}
		if r.URL.Path == strings.TrimSuffix(page, "/") {
			http.Redirect(w, r, page, http.StatusFound)
			return
		}
		name := strings.TrimPrefix(r.URL.Path, page)
		switch name {
		case "":
			name = "index.html"
			h.Set("Content-Type", "text/html; charset=utf-8")
		case "graph.js", "reader.js", "marked.umd.js", "purify.min.js":
			h.Set("Content-Type", "text/javascript; charset=utf-8")
		case "style.css", "reader.css":
			h.Set("Content-Type", "text/css; charset=utf-8")
		default:
			http.NotFound(w, r)
			return
		}
		data, err := assets.ReadFile("web/" + name)
		if err != nil {
			http.NotFound(w, r)
			return
		}
		w.Write(data)
	}
	mux.HandleFunc("GET "+page, serve)
	mux.HandleFunc("GET "+strings.TrimSuffix(page, "/"), serve)
	mux.HandleFunc("GET "+api, serve)
}

// Each registration is one atomic rename of a standard inspect export.
// Resolve IDs from the signed-off manifest, never from a URL or filename.
func catalog(directory string, header http.Header) (map[string]json.RawMessage, error) {
	root, err := os.OpenRoot(directory)
	if err != nil {
		return nil, err
	}
	defer root.Close()
	// Sync time can advance without changing the catalog ETag (including on 304).
	if stamp, err := root.Lstat(".synced"); err == nil && stamp.Mode().IsRegular() {
		header.Set("X-AIP-Synced-At", stamp.ModTime().UTC().Format(http.TimeFormat))
	}
	packs := make(map[string]json.RawMessage)
	// A directly registered export takes precedence over a mirrored copy.
	for _, dir := range []string{".", "compiled"} {
		files, err := fs.ReadDir(root.FS(), dir)
		if dir == "compiled" && os.IsNotExist(err) {
			continue
		}
		if err != nil {
			return nil, err
		}
		for _, file := range files {
			if !file.Type().IsRegular() || !strings.HasSuffix(file.Name(), ".json") {
				continue
			}
			data, err := root.ReadFile(path.Join(dir, file.Name()))
			id := manifestID(data)
			if err != nil || id == "" {
				log.Printf("inspector: skipped invalid export %q", file.Name())
				continue
			}
			if _, exists := packs[id]; !exists {
				packs[id] = data
			}
		}
	}
	return packs, nil
}

func digest(data []byte) string {
	sum := sha256.Sum256(data)
	return hex.EncodeToString(sum[:])
}

type document struct {
	Path, SHA256, Content string
	Bytes                 int
}

func (d document) valid() bool {
	return d.Path != "" && !strings.HasPrefix(d.Path, "/") && path.Clean(d.Path) == d.Path &&
		!strings.HasPrefix(d.Path, "../") && d.Bytes == len(d.Content) && digest([]byte(d.Content)) == d.SHA256
}

func manifestID(data []byte) string {
	var pack struct {
		Schema   string `json:"schema_version"`
		ID       string
		Revision struct{ GraphID string }
		Skills   []document
		Stations []struct {
			Dir     string `json:"station_dir"`
			Prompts []document
			Paths   []string `json:"skill_paths"`
		}
	}
	if json.Unmarshal(data, &pack) != nil || pack.Schema != "aip-inspect/v1" ||
		pack.ID != pack.Revision.GraphID || len(pack.Stations) == 0 || pack.Skills == nil {
		return ""
	}
	// Match aipboot's sorted, non-HTML-escaped JSON, preserving numeric literals.
	var body map[string]any
	dec := json.NewDecoder(bytes.NewReader(data))
	dec.UseNumber()
	if dec.Decode(&body) != nil {
		return ""
	}
	hash := body["manifest_sha256"]
	delete(body, "manifest_sha256")
	var buf bytes.Buffer
	enc := json.NewEncoder(&buf)
	enc.SetEscapeHTML(false)
	if enc.Encode(body) != nil || hash != digest(bytes.TrimSuffix(buf.Bytes(), []byte("\n"))) {
		return ""
	}
	skills := make(map[string]bool)
	for _, file := range pack.Skills {
		if !file.valid() || path.Base(file.Path) != "SKILL.md" {
			return ""
		}
		skills[file.Path] = true
	}
	for _, station := range pack.Stations {
		if len(station.Prompts) == 0 || station.Prompts[0].Path != station.Dir+"/AGENTS.md" || station.Paths == nil {
			return ""
		}
		for _, file := range station.Prompts {
			if !file.valid() {
				return ""
			}
		}
		for _, key := range station.Paths {
			if !skills[key] {
				return ""
			}
		}
	}
	return pack.ID
}
