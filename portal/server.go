// Package portal serves a local view of verified AIPs.
package portal

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"mime"
	"net/http"
	"net/url"
	"strings"
	"time"

	"agi.local/office-v6/control"
	"agi.local/office-v6/federation"
	"agi.local/office-v6/gateway"
	"agi.local/office-v6/netkernel/pkg/quota"
	"agi.local/office-v6/uikit"
)

type Publisher interface {
	Publish(context.Context, string, []byte) error
}

type Catalog interface {
	List() (gateway.List, error)
	Lookup(string) (gateway.App, error)
}

type server struct {
	catalog Catalog
	events  Publisher
	client  *http.Client
	store   *control.Store
	meter   *quota.Meter
}

func New(c Catalog, events Publisher) http.Handler {
	return Stations(c, events, nil, nil)
}
func Stations(c Catalog, events Publisher, store *control.Store, meter *quota.Meter) http.Handler {
	s := &server{store: store, meter: meter, catalog: c, events: events, client: &http.Client{
		Timeout:       5 * time.Second,
		Transport:     &http.Transport{DisableKeepAlives: true},
		CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
	}}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /{$}", s.list)
	mux.HandleFunc("GET /admin", s.list)
	mux.HandleFunc("GET /production", s.list)
	mux.HandleFunc("GET /api/v1/production/mounts", s.list)
	mux.HandleFunc("GET /production/{id}", s.app)
	mux.HandleFunc("GET /production/apps/{id}/{tab}", s.app)
	return protected(mux)
}

// Nodes remains available even if the AIP registry cannot be read.
func Nodes(engine *federation.Engine) http.Handler {
	return protected(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		summary := engine.Summary()
		station := &uikit.Station{Nodes: &summary, Paused: r.URL.Query().Get("refresh") == "off"}
		render(w, uikit.Shell{Title: "节点总览", AdminURL: "/admin", Station: station}, "")
	}))
}

func protected(mux http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; img-src data:; frame-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		mux.ServeHTTP(w, r)
	})
}

func render(w http.ResponseWriter, shell uikit.Shell, tab string) {
	var b bytes.Buffer
	if err := uikit.RenderHosted(&b, shell, tab); err != nil {
		http.Error(w, "页面不可用", 500)
		return
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Write(b.Bytes())
}

func badge(a gateway.App) uikit.StampBadge {
	return uikit.StampBadge{SHA256: a.Digest, State: uikit.Verified}
}

func gauge(u quota.Usage) *uikit.QuotaGauge {
	return &uikit.QuotaGauge{Label: "出站流量", Used: u.Used, Limit: u.Limit, Display: fmt.Sprintf("%d B / %g TB", u.Used, float64(u.Limit)/1e12)}
}

func (s *server) list(w http.ResponseWriter, r *http.Request) {
	l, err := s.catalog.List()
	if r.URL.Path == "/api/v1/production/mounts" {
		// Do not expose service arguments to viewers.
		type entry struct {
			ID      string        `json:"app_id"`
			Name    string        `json:"name"`
			Version string        `json:"version"`
			Path    string        `json:"mount_path"`
			Pages   gateway.Pages `json:"portal_mount"`
			Digest  string        `json:"stamp_sha256"`
		}
		items := []entry{}
		for _, a := range l.Items {
			items = append(items, entry{a.ID, a.Name, a.Version, a.Path, a.Pages, a.Digest})
		}
		w.Header().Set("Content-Type", "application/json")
		if err != nil {
			w.WriteHeader(503)
		}
		json.NewEncoder(w).Encode(map[string]any{"partial": l.Partial, "items": items})
		return
	}
	if err != nil {
		http.Error(w, "无法读取安装账本", 503)
		return
	}
	station := &uikit.Station{Partial: l.Partial}
	shell := uikit.Shell{Title: "生产总站", Station: station, AdminURL: "/admin"}
	if s.meter != nil {
		shell.Quota = gauge(s.meter.Usage())
	}
	for _, a := range l.Items {
		shell.Apps = append(shell.Apps, uikit.PortalCard{Name: a.Name, Href: a.Path})
	}
	switch r.URL.Path {
	case "/":
		station.Home = true
		shell.Title = "OfficeOS v6"
	case "/admin":
		shell.Admin = true
		shell.Title = "管理站"
		var records []control.Item
		if s.store != nil {
			records = s.store.List()
		}
		for _, d := range [][2]string{{"remote_ops", "系统维护"}, {"infra_dev", "底座研发"}, {"arch_design", "重点设计"}, {"new_aip_dev", "新 AIP 研发"}} {
			group := uikit.Domain{Name: d[1]}
			for _, item := range records {
				if item.Domain == d[0] {
					group.Items = append(group.Items, uikit.Row{Title: item.Title, Status: item.Status})
				}
			}
			station.Domains = append(station.Domains, group)
		}
	default:
		if len(l.Items) == 0 && !l.Partial {
			shell.Description = "暂无已注册的 AIP"
		}
	}
	if !station.Home {
		for _, a := range l.Items {
			station.Registry = append(station.Registry, uikit.Release{Name: a.Name, ID: a.ID, Version: a.Version, Run: a.Run, Path: a.Path, Stamp: badge(a)})
		}
	}
	render(w, shell, "")
}

func (s *server) app(w http.ResponseWriter, r *http.Request) {
	tab := r.PathValue("tab")
	if tab != "" && tab != "input" && tab != "run" && tab != "output" {
		http.NotFound(w, r)
		return
	}
	a, err := s.catalog.Lookup(r.PathValue("id"))
	if errors.Is(err, gateway.ErrUnknown) {
		http.NotFound(w, r)
		return
	}
	if errors.Is(err, gateway.ErrTransaction) {
		http.Error(w, "应用变更中", 503)
		return
	}
	if err != nil {
		http.Error(w, "应用校验失败", 403)
		return
	}
	batch := r.URL.Query().Get("batch")
	query := ""
	if batch != "" {
		query = "?batch=" + url.QueryEscape(batch)
	}
	if tab == "" {
		http.Redirect(w, r, "/production/apps/"+a.ID+"/input"+query, http.StatusTemporaryRedirect)
		return
	}
	m := &uikit.Hosted{}
	m.Route = map[string]string{"input": a.Pages.Input, "run": a.Pages.Run, "output": a.Pages.Output}[tab]
	if a.Service != nil {
		if err = s.fetch(r.Context(), a.Backend()+m.Route+query, m); err != nil {
			http.Error(w, "无法读取应用页面", 502)
			return
		}
	}
	event, _ := json.Marshal(map[string]string{"app_id": a.ID, "tab": tab, "stamp_sha256": a.Digest})
	if err = s.events.Publish(r.Context(), "portal.view", event); err != nil {
		log.Printf("portal.view: %v", err)
	}
	base := "/production/apps/" + a.ID + "/"
	stamp := badge(a)

	if a.Remote {
		m.Message = "此应用的常驻服务位于其他节点。仅显示签名包中的页面配置。"
	} else if a.Service == nil {
		m.Message = "此应用未声明常驻服务。仅显示签名包中的页面配置。"
	}
	render(w, uikit.Shell{Title: a.Name, AdminURL: "/admin", Description: a.ID + " · " + a.Version, Stamp: &stamp,
		Station: &uikit.Station{Page: m}, Apps: []uikit.PortalCard{{Name: a.Name, Href: a.Path, Current: true}},
		Routes: uikit.Routes{Input: base + "input" + query, Run: base + "run" + query, Output: base + "output" + query}}, tab)
}

// Fetch only a signed loopback route. Do not forward caller headers, cookies
// or arbitrary query parameters. Never follow a service redirect.
func (s *server) fetch(ctx context.Context, target string, m *uikit.Hosted) error {
	req, err := http.NewRequestWithContext(ctx, "GET", target, nil)
	if err != nil {
		return err
	}
	res, err := s.client.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return errors.New(res.Status)
	}
	const limit = 2 << 20
	b, err := io.ReadAll(io.LimitReader(res.Body, limit+1))
	if err != nil || len(b) > limit {
		return errors.New("unreadable page")
	}
	kind, _, _ := mime.ParseMediaType(res.Header.Get("Content-Type"))
	if kind != "application/json" && !strings.HasPrefix(kind, "text/") {
		return errors.New("unsupported page type")
	}
	m.HTML = kind == "text/html"
	m.Body = string(b)
	return nil
}
