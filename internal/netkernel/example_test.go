package netkernel

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"

	kernel "agi.local/office-v6/netkernel"
	"agi.local/office-v6/netkernel/pkg/directgw"
	"agi.local/office-v6/netkernel/pkg/edgecache"
	"agi.local/office-v6/netkernel/pkg/quota"
)

func run(file string, serve func(http.Handler) error) error {
	var cfg struct {
		Upstream, Marker, CacheDir, Root, Origin, App, Version string
		Files                                                  map[string]string
		Snapshot                                               int64
	}
	raw, err := os.ReadFile(file)
	if err != nil {
		return err
	}
	if err = json.Unmarshal(raw, &cfg); err != nil {
		return err
	}
	u, err := url.Parse(cfg.Upstream)
	if err != nil || u.Host == "" || u.Scheme != "http" && u.Scheme != "https" {
		return errors.New("expected HTTP(S) upstream URL")
	}
	transport := http.DefaultTransport.(*http.Transport).Clone()
	transport.Proxy = nil
	transport.DisableCompression = true
	defer transport.CloseIdleConnections()
	origin := &httputil.ReverseProxy{Transport: transport, Rewrite: func(p *httputil.ProxyRequest) { p.SetURL(u) }}
	k, err := kernel.New(kernel.Config{
		Origin: origin, Marker: cfg.Marker,
		Cache:  edgecache.Config{Dir: cfg.CacheDir},
		Direct: directgw.Config{Root: cfg.Root, Origin: cfg.Origin, App: cfg.App, Version: cfg.Version, Files: cfg.Files, Key: []byte(os.Getenv("OFFICEOS_DIRECT_ROUTE_KEY"))},
		Quota:  quota.Config{Alert: func(p int, u quota.Usage) { log.Printf("quota %d%% used=%d", p, u.Used) }},
	})
	if err != nil {
		return err
	}
	defer k.Close()
	if err = k.Meter.Merge(cfg.Snapshot, 0); err != nil {
		return err
	}
	return serve(k)
}
