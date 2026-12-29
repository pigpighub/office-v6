// Package netkernel composes a read-only asset gateway and a metered public origin.
package netkernel

import (
	"errors"
	"net/http"
	"path"
	"strings"

	"agi.local/office-v6/netkernel/pkg/directgw"
	"agi.local/office-v6/netkernel/pkg/edgecache"
	"agi.local/office-v6/netkernel/pkg/quota"
	"agi.local/office-v6/netkernel/pkg/router"
)

type Config struct {
	Origin      http.Handler
	LocalAssets bool
	Marker      string
	Direct      directgw.Config
	Cache       edgecache.Config
	Quota       quota.Config
}

type Kernel struct {
	handler http.Handler
	gateway *directgw.Gateway
	cache   *edgecache.Cache
	Meter   *quota.Meter
}

func New(c Config) (*Kernel, error) {
	if c.Origin == nil || c.Marker == "" {
		return nil, errors.New("origin and marker path required")
	}
	meter, err := quota.New(c.Quota)
	if err != nil {
		return nil, err
	}
	gw, err := directgw.New(c.Direct)
	if err != nil {
		return nil, err
	}
	cache, err := edgecache.New(c.Cache)
	if err != nil {
		gw.Close()
		return nil, err
	}
	selector := router.Router{Marker: c.Marker}
	fallback := c.Origin
	if c.LocalAssets {
		fallback = http.HandlerFunc(gw.LocalOrigin)
	}
	assets := gw.WithFallback(selector.Enabled, meter.Wrap(fallback))
	public := meter.Wrap(cache.Wrap(c.Origin))
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/asset/") || strings.HasPrefix(path.Clean(r.URL.Path), "/asset/") {
			assets.ServeHTTP(w, r)
			return
		}
		w.Header().Set("X-Office-Path", "origin")
		public.ServeHTTP(w, r)
	})
	return &Kernel{handler: h, gateway: gw, cache: cache, Meter: meter}, nil
}

func (k *Kernel) ServeHTTP(w http.ResponseWriter, r *http.Request) { k.handler.ServeHTTP(w, r) }

// Issue signs a manifest path. The host must authorize the caller first.
func (k *Kernel) Issue(path string) (string, error) { return k.gateway.Issue(path) }

// Close after the HTTP server has drained.
func (k *Kernel) Close() error { return errors.Join(k.gateway.Close(), k.cache.Close()) }
