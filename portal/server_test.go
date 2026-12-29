package portal

import (
	"context"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"

	"agi.local/office-v6/gateway"
)

type catalog struct {
	a   gateway.App
	err error
}

func (c catalog) List() (gateway.List, error) {
	return gateway.List{Items: []gateway.App{c.a}, Partial: c.err != nil}, c.err
}
func (c catalog) Lookup(id string) (gateway.App, error) {
	if c.err != nil {
		return gateway.App{}, c.err
	}
	if c.a.ID != id {
		return gateway.App{}, gateway.ErrUnknown
	}
	return c.a, nil
}

type events []string

func (e *events) Publish(_ context.Context, topic string, data []byte) error {
	*e = append(*e, topic+string(data))
	return nil
}
func request(h http.Handler, method, path string) *httptest.ResponseRecorder {
	r := httptest.NewRequest(method, path, nil)
	r.Header.Set("Authorization", "not-for-app")
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	return w
}
func demo() gateway.App {
	return gateway.App{Mount: gateway.Mount{ID: "demo", Version: "1.0", Path: "/production/demo", Pages: gateway.Pages{Input: "/in", Run: "/progress", Output: "/out"}}, Name: "<demo>", Run: "factory-run"}
}
func TestPages(t *testing.T) {
	var e events
	h := New(catalog{a: demo()}, &e)
	for tab, route := range map[string]string{"input": "/in", "run": "/progress", "output": "/out"} {
		w := request(h, "GET", "/production/apps/demo/"+tab+"?batch=1%26a")
		body := w.Body.String()
		if w.Code != 200 || !strings.Contains(body, route) || strings.Contains(body, "<demo>") || !strings.Contains(body, "batch=1%26a") || !strings.Contains(body, "未声明常驻服务") {
			t.Fatal(w.Code, body)
		}
	}
	if len(e) != 3 || !strings.Contains(e[0], "portal.view") {
		t.Fatal(e)
	}
	w := request(h, "GET", "/production/demo?batch=1")
	if w.Code != 307 || w.Header().Get("Location") != "/production/apps/demo/input?batch=1" {
		t.Fatal(w)
	}
	for _, p := range []string{"/production", "/admin"} {
		w = request(h, "GET", p)
		if w.Code != 200 || !strings.Contains(w.Body.String(), "&lt;demo&gt;") {
			t.Fatal(w)
		}
	}
	w = request(h, "GET", "/api/v1/production/mounts")
	if w.Code != 200 || !json.Valid(w.Body.Bytes()) || !strings.Contains(w.Body.String(), `"partial":false`) {
		t.Fatal(w)
	}
}
func TestReject(t *testing.T) {
	var e events
	for _, test := range []struct {
		method, path string
		err          error
		status       int
	}{
		{"GET", "/production/apps/demo/work", nil, 404},
		{"GET", "/production/apps/other/input", nil, 404},
		{"POST", "/production/apps/demo/input", nil, 405},
		{"GET", "/production/apps/demo/input", gateway.ErrInvalid, 403},
		{"GET", "/production/apps/demo/input", gateway.ErrTransaction, 503},
		{"GET", "/api/v1/production/mounts", gateway.ErrTransaction, 503},
	} {
		w := request(New(catalog{demo(), test.err}, &e), test.method, test.path)
		if w.Code != test.status {
			t.Fatal(test, w.Code)
		}
	}
	if len(e) != 0 {
		t.Fatal(e)
	}
}
func TestSignedRoute(t *testing.T) {
	backend := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") != "" || r.URL.RawQuery != "batch=42" {
			t.Errorf("unexpected upstream request: %v", r)
		}
		switch r.URL.Path {
		case "/progress":
			fmt.Fprint(w, "<html><script>bad()</script></html>")
		case "/in":
			http.Redirect(w, r, "/progress", 302)
		case "/out":
			http.Error(w, "down", 503)
		default:
			t.Error(r.URL)
		}
	}))
	defer backend.Close()
	_, p, err := net.SplitHostPort(backend.Listener.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	port, err := strconv.Atoi(p)
	if err != nil {
		t.Fatal(err)
	}
	a := demo()
	a.Service = &gateway.Service{Port: port, Args: []string{"private-argument"}}
	var e events
	h := New(catalog{a: a}, &e)
	for tab, status := range map[string]int{"input": 502, "run": 200, "output": 502} {
		w := request(h, "GET", "/production/apps/demo/"+tab+"?batch=42&unused=x")
		if w.Code != status || strings.Contains(w.Body.String(), "<script>") {
			t.Fatal(w)
		}
		if tab == "run" && !strings.Contains(w.Body.String(), "sandbox srcdoc") {
			t.Fatal(w)
		}
	}
	if len(e) != 1 {
		t.Fatal(e)
	}
	if strings.Contains(request(h, "GET", "/api/v1/production/mounts").Body.String(), "private-argument") {
		t.Fatal("exposed arguments")
	}
}
