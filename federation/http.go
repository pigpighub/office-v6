package federation

import (
	"bytes"
	_ "embed"
	"encoding/base64"
	"encoding/json"
	"errors"
	"html/template"
	"io"
	"net/http"
)

const (
	HeartbeatPath   = "/api/v1/federation/heartbeat"
	SummaryPath     = "/api/v1/federation/summary"
	CardsPath       = "/api/v1/federation/cards"
	SignatureHeader = "X-Federation-Signature"
	maxHeartbeat    = 8192
)

//go:embed cards.html
var cardsHTML string

// ParseCards shares the same escaped template with the OfficeOS document.
func ParseCards(t *template.Template) (*template.Template, error) {
	return t.New("federation").Funcs(template.FuncMap{
		"online": func(s Summary) int { return len(s.Nodes) - len(s.StaleNodes) },
		"role": func(r Role) string {
			return map[Role]string{Main: "主节点", Compute: "计算节点", Edge: "边缘节点", Backup: "备份节点"}[r]
		},
	}).Parse(cardsHTML)
}

var cards = template.Must(ParseCards(template.New("cards")))

func RenderCards(w io.Writer, s Summary) error { return cards.Execute(w, s) }

func (e *Engine) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST "+HeartbeatPath, e.receive)
	mux.HandleFunc("GET "+SummaryPath, func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		_ = json.NewEncoder(w).Encode(e.Summary())
	})
	mux.HandleFunc("GET "+CardsPath, func(w http.ResponseWriter, r *http.Request) {
		var buf bytes.Buffer
		if err := RenderCards(&buf, e.Summary()); err != nil {
			http.Error(w, "render failed", 500)
			return
		}
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		_, _ = buf.WriteTo(w)
	})
	return mux
}

func (e *Engine) receive(w http.ResponseWriter, r *http.Request) {
	b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxHeartbeat))
	if err != nil {
		var limit *http.MaxBytesError
		if errors.As(err, &limit) {
			http.Error(w, "heartbeat too large", 413)
		} else {
			http.Error(w, "invalid body", 400)
		}
		return
	}
	signature, err := base64.StdEncoding.DecodeString(r.Header.Get(SignatureHeader))
	if err != nil || len(signature) == 0 {
		http.Error(w, "signature required", 401)
		return
	}
	switch err = e.Accept(b, signature); err {
	case nil:
		w.WriteHeader(http.StatusNoContent)
	case ErrUnauthorized, ErrReplay:
		http.Error(w, err.Error(), 401)
	default:
		http.Error(w, err.Error(), 400)
	}
}
