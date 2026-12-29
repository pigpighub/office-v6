package control

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"unicode/utf8"
)

type endpoint func(*http.Request) (any, error)

func handle(fn endpoint) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		res, err := fn(r)
		if err != nil {
			code := http.StatusBadRequest
			switch {
			case errors.Is(err, ErrNotFound):
				code = http.StatusNotFound
			case errors.Is(err, ErrConflict), errors.Is(err, ErrTransition):
				code = http.StatusConflict
			case errors.Is(err, errStorage):
				code = http.StatusInternalServerError
			}
			w.WriteHeader(code)
			res = map[string]string{"error": err.Error()}
		} else if res == nil {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		json.NewEncoder(w).Encode(res)
	}
}

func body(r *http.Request, dst any) error {
	const maxSize = 1 << 20
	b, err := io.ReadAll(io.LimitReader(r.Body, maxSize+1))
	if err != nil {
		return err
	}
	if len(b) > maxSize || !utf8.Valid(b) || !json.Valid(b) {
		return errors.New("请求体须为不超过 1 MiB 的 UTF-8 JSON")
	}
	if err = uniqueObject(b); err != nil {
		return err
	}
	dec := json.NewDecoder(bytes.NewReader(b))
	dec.DisallowUnknownFields()
	return dec.Decode(dst)
}

// Handler serves the management API. Migration never accepts a remote path.
func (s *Store) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /v6/items", handle(func(r *http.Request) (any, error) { return s.List(), nil }))
	mux.HandleFunc("GET /v6/items/{id}", handle(func(r *http.Request) (any, error) { return s.Get(r.PathValue("id")) }))
	mux.HandleFunc("POST /v6/items", handle(func(r *http.Request) (any, error) {
		var v struct{ ID, Domain, Title string }
		if err := body(r, &v); err != nil {
			return nil, err
		}
		return nil, s.Create(v.ID, v.Domain, v.Title)
	}))
	mux.HandleFunc("PATCH /v6/items/{id}", handle(func(r *http.Request) (any, error) {
		var v map[string]string
		if err := body(r, &v); err != nil {
			return nil, err
		}
		for k, val := range v {
			if k != "domain" && k != "title" || val == "" {
				return nil, fmt.Errorf("字段 %q 无效", k)
			}
		}
		return nil, s.Update(r.PathValue("id"), v["domain"], v["title"])
	}))
	mux.HandleFunc("DELETE /v6/items/{id}", handle(func(r *http.Request) (any, error) { return nil, s.Delete(r.PathValue("id")) }))
	mux.HandleFunc("POST /v6/items/{id}/transition", handle(func(r *http.Request) (any, error) {
		var v struct{ Status string }
		if err := body(r, &v); err != nil {
			return nil, err
		}
		return nil, s.Transition(r.PathValue("id"), v.Status)
	}))
	mux.HandleFunc("POST /v6/batches", handle(func(r *http.Request) (any, error) {
		var v struct {
			ID  string   `json:"batch_id"`
			IDs []string `json:"ids"`
		}
		if err := body(r, &v); err != nil {
			return nil, err
		}
		return nil, s.Archive(v.ID, v.IDs)
	}))
	mux.HandleFunc("GET /v6/batches/{id}", handle(func(r *http.Request) (any, error) { return s.Batch(r.PathValue("id")) }))
	mux.HandleFunc("POST /v6/batches/{id}/rollback", handle(func(r *http.Request) (any, error) { return nil, s.Rollback(r.PathValue("id")) }))
	mux.HandleFunc("POST /v6/snapshot", handle(func(r *http.Request) (any, error) {
		if err := s.Snapshot(); err != nil {
			return nil, fmt.Errorf("%w: %w", errStorage, err)
		}
		return nil, nil
	}))
	return mux
}
