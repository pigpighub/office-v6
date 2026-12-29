package main

import (
	"bytes"
	"crypto/rand"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"agi.local/office-v6/control"
	"agi.local/office-v6/federation"
	"agi.local/office-v6/fhs"
	"agi.local/office-v6/gateway"
	"agi.local/office-v6/netkernel"
	"agi.local/office-v6/netkernel/pkg/directgw"
	"agi.local/office-v6/netkernel/pkg/edgecache"
	"agi.local/office-v6/netkernel/pkg/quota"
	"agi.local/office-v6/portal"
	"agi.local/office-v6/uikit"
)

func createOnce(root *os.Root, name string, b []byte) error {
	f, err := root.OpenFile(name, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0600)
	if errors.Is(err, fs.ErrExist) {
		return nil
	}
	if err != nil {
		return err
	}
	_, err = f.Write(b)
	return errors.Join(err, f.Close())
}

func directConfig(root *os.Root, origin string) (directgw.Config, error) {
	var manifest struct {
		App, Version, Origin string
		Files                map[string]string
	}
	var cfg directgw.Config
	if err := root.MkdirAll("sys/assets", 0700); err != nil {
		return cfg, err
	}
	dir, err := fhs.Sub(root, "sys/assets")
	if err != nil {
		return cfg, err
	}
	defer dir.Close()
	data, err := root.ReadFile("etc/direct.json")
	if errors.Is(err, fs.ErrNotExist) {
		icon := uikit.Icon()
		if err = createOnce(dir, "office.svg", icon); err != nil {
			return cfg, err
		}
		manifest.App, manifest.Version = "office", "v6"
		manifest.Files = map[string]string{"office.svg": fmt.Sprintf("%x", sha256.Sum256(icon))}
	} else if err != nil {
		return cfg, err
	} else if err = json.Unmarshal(data, &manifest); err != nil {
		return cfg, err
	}
	if manifest.Origin != "" {
		origin = manifest.Origin
	}
	key := []byte(os.Getenv("OFFICEOS_DIRECT_ROUTE_KEY"))
	if len(key) == 0 {
		key, err = root.ReadFile("etc/direct.key")
		if errors.Is(err, fs.ErrNotExist) {
			key = make([]byte, 32)
			rand.Read(key)
			if err = createOnce(root, "etc/direct.key", key); err != nil {
				return cfg, err
			}
			key, err = root.ReadFile("etc/direct.key")
		}
		if err != nil {
			return cfg, err
		}
	}
	return directgw.Config{Root: dir.Name(), Origin: origin, App: manifest.App, Version: manifest.Version, Files: manifest.Files, Key: key}, nil
}

func issue(root *os.Root, asset string, out io.Writer) error {
	cfg, err := directConfig(root, "http://127.0.0.1")
	if err != nil {
		return err
	}
	gw, err := directgw.New(cfg)
	if err != nil {
		return err
	}
	defer gw.Close()
	token, err := gw.Issue(asset)
	if err != nil {
		return err
	}
	_, err = fmt.Fprintln(out, token)
	return err
}

// Only explicitly published files are shared. Never list directories.
func live(root *os.Root) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		name := strings.TrimPrefix(r.URL.Path, "/live/")
		if strings.HasSuffix(name, "/") || name == "" {
			name += "index.html"
		}
		if !fs.ValidPath(name) || strings.HasPrefix(name, ".") || strings.Contains(name, "/.") || strings.ContainsAny(name, "\\:") {
			http.NotFound(w, r)
			return
		}
		f, err := root.Open(name)
		if errors.Is(err, fs.ErrNotExist) && name == "index.html" {
			var b bytes.Buffer
			if err = uikit.RenderShell(&b, uikit.Shell{Title: "公开成果", Description: "此目录用于发布可公开访问的文件。", Station: &uikit.Station{}, AdminURL: "/admin"}); err != nil {
				w.WriteHeader(500)
				return
			}
			http.ServeContent(w, r, name, time.Time{}, bytes.NewReader(b.Bytes()))
			return
		}
		if err != nil {
			http.NotFound(w, r)
			return
		}
		defer f.Close()
		st, err := f.Stat()
		if err != nil || !st.Mode().IsRegular() {
			http.NotFound(w, r)
			return
		}
		http.ServeContent(w, r, name, st.ModTime(), f)
	})
}

func loadFederation(root *os.Root, roster string, cfg federation.Config) (*federation.Engine, error) {
	cfg.FactoryID = "4060"
	var data []byte
	var err error
	if roster == "" {
		data, err = root.ReadFile("etc/nodes.json")
		if errors.Is(err, fs.ErrNotExist) {
			return federation.Observe(cfg)
		}
	} else {
		data, err = os.ReadFile(roster)
	}
	if err != nil {
		return nil, err
	}
	if err := json.Unmarshal(data, &cfg.Nodes); err != nil {
		return nil, err
	}
	return federation.New(cfg)
}

func assemble(root *os.Root, c *gateway.Catalog, events portal.Publisher, origin string, used int64, engine *federation.Engine) (http.Handler, func(), error) {
	for _, d := range []string{"var/lib", "var/cache", "work/live"} {
		if err := root.MkdirAll(d, 0700); err != nil {
			return nil, nil, err
		}
		sub, err := fhs.Sub(root, d)
		if err != nil {
			return nil, nil, err
		}
		sub.Close()
	}
	cfg, err := directConfig(root, origin)
	if err != nil {
		return nil, nil, err
	}
	store, err := control.Open(filepath.Join(root.Name(), "var/lib/control"))
	if err != nil {
		return nil, nil, err
	}
	pub, err := fhs.Sub(root, "work/live")
	if err != nil {
		store.Close()
		return nil, nil, err
	}
	k, err := netkernel.New(netkernel.Config{
		Origin: live(pub), LocalAssets: true, Direct: cfg, Marker: filepath.Join(root.Name(), "etc/direct.enabled"),
		Cache: edgecache.Config{Dir: filepath.Join(root.Name(), "var/cache")},
		Quota: quota.Config{Alert: func(p int, u quota.Usage) { log.Printf("quota %d%% used=%d", p, u.Used) }},
	})
	if err != nil {
		pub.Close()
		store.Close()
		return nil, nil, err
	}
	closeAll := func() {
		if err := errors.Join(k.Close(), pub.Close(), store.Close()); err != nil {
			log.Print(err)
		}
	}
	if err = k.Meter.Merge(used, 0); err != nil {
		closeAll()
		return nil, nil, err
	}
	mux := http.NewServeMux()
	mux.Handle("GET /live/", k)
	mux.Handle("/asset/", k)
	mux.Handle("/v6/", store.Handler())
	mux.Handle("/api/v1/federation/", engine.Handler())
	mux.Handle("GET /nodes", portal.Nodes(engine))
	mount := c.MountHandler(os.Getenv("AIP_PORTAL_TOKEN"))
	mux.HandleFunc("POST /api/v1/production/apps/{id}/mount", mount)
	mux.HandleFunc("DELETE /api/v1/production/apps/{id}/mount", mount)
	mux.HandleFunc("GET /api/v1/quota", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")
		json.NewEncoder(w).Encode(k.Meter.Usage())
	})
	mux.Handle("/", portal.Stations(c, events, store, k.Meter))
	return http.NewCrossOriginProtection().Handler(mux), closeAll, nil
}
