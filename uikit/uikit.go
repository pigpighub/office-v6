// Package uikit renders self-contained OfficeOS Aero documents and components.
package uikit

import (
	"crypto/sha256"
	"embed"
	"encoding/base64"
	"encoding/hex"
	"html/template"
	"io"
	"net/url"
	"strings"
	"unicode"

	"agi.local/office-v6/federation"
)

//go:embed web/*
var assets embed.FS

var views = parseViews()

func parseViews() *template.Template {
	icon, err := assets.ReadFile("web/favicon.svg")
	if err != nil {
		panic(err)
	}
	// The only data URL is the embedded OfficeOS mark. Caller input never enters it.
	logo := template.URL("data:image/svg+xml;base64," + base64.StdEncoding.EncodeToString(icon))
	t := template.Must(template.New("ui").Funcs(template.FuncMap{
		"logo":    func() template.URL { return logo },
		"local":   localPath,
		"percent": func(n int) int { return min(100, max(0, n)) },
	}).ParseFS(assets, "web/*.html", "web/*.css", "web/*.js"))
	template.Must(federation.ParseCards(t))
	return t
}

// Only root-relative paths are valid navigation and form targets.
func localPath(s string) string {
	if !strings.HasPrefix(s, "/") || strings.HasPrefix(s, "//") || strings.Contains(s, "\\") ||
		strings.IndexFunc(s, unicode.IsControl) >= 0 {
		return ""
	}
	u, err := url.ParseRequestURI(s)
	if err != nil || u.Host != "" || u.IsAbs() {
		return ""
	}
	return s
}

// Routes defaults to /input, /run and /output. Set all three for a mounted AIP.
type Routes struct{ Input, Run, Output string }

type Shell struct {
	Station             *Station
	Title, Description  string
	AdminURL, PortalURL string
	Admin               bool
	Routes              Routes
	Apps                []PortalCard
	Quota               *QuotaGauge
	Stamp               *StampBadge
}

type PortalCard struct {
	Name, Href string
	Current    bool
}

type QuotaGauge struct {
	Display     string
	Label, Unit string
	Used, Limit int64
}

type Verification uint8

const (
	Unverified Verification = iota
	Verified
	Invalid
)

// StampBadge receives the full stamp_sha256 and the gateway's verification result.
// A digest alone does not establish authenticity.
type StampBadge struct {
	SHA256 string
	State  Verification
}

// NewStampBadge hashes the exact bytes of a signed stamp, including its signature.
func NewStampBadge(raw []byte, state Verification) StampBadge {
	if len(raw) == 0 {
		return StampBadge{}
	}
	digest := sha256.Sum256(raw)
	return StampBadge{hex.EncodeToString(digest[:]), state}
}

func (s StampBadge) Fingerprint() string {
	if len(s.SHA256) != sha256.Size*2 {
		return ""
	}
	if _, err := hex.DecodeString(s.SHA256); err != nil {
		return ""
	}
	return strings.ToLower(s.SHA256[:16])
}

func (s StampBadge) Status() string {
	if s.SHA256 == "" {
		return "未提供钢印"
	}
	if s.Fingerprint() == "" {
		return "摘要格式错误"
	}
	switch s.State {
	case Verified:
		return "验证通过"
	case Invalid:
		return "验证失败"
	default:
		return "未验证"
	}
}

// Field is a plain text input. Multiline renders a textarea.
type Field struct {
	Name, Label, Hint, Value, Placeholder string
	Multiline, Required                   bool
	MaxLength                             int
}

type InputPage struct {
	Shell
	Fields                []Field
	Action, Submit, Error string
}

type Step struct {
	Name  string
	State StepState
}
type StepState string

const (
	Waiting StepState = "waiting"
	Running StepState = "running"
	Done    StepState = "done"
	Failed  StepState = "failed"
)

func (s StepState) Label() string {
	switch s {
	case Running:
		return "运行中"
	case Done:
		return "已完成"
	case Failed:
		return "失败"
	default:
		return "等待中"
	}
}

type RunPage struct {
	Shell
	Status   string
	Progress int
	Steps    []Step
	Ready    bool
}

type OutputPage struct {
	Shell
	Result, DownloadURL string
}

type document struct {
	Shell
	Tab, Heading string
	Input        *InputPage
	Run          *RunPage
	Output       *OutputPage
}

func render(w io.Writer, d document) error {
	if d.Title == "" {
		d.Title = "生产总站"
	}
	if d.PortalURL = localPath(d.PortalURL); d.PortalURL == "" {
		d.PortalURL = "/production"
	}
	if d.Routes.Input = localPath(d.Routes.Input); d.Routes.Input == "" {
		d.Routes.Input = "/input"
	}
	if d.Routes.Run = localPath(d.Routes.Run); d.Routes.Run == "" {
		d.Routes.Run = "/run"
	}
	if d.Routes.Output = localPath(d.Routes.Output); d.Routes.Output == "" {
		d.Routes.Output = "/output"
	}
	return views.ExecuteTemplate(w, "document", d)
}

func RenderShell(w io.Writer, s Shell) error {
	return render(w, document{Shell: s})
}
func RenderInputPage(w io.Writer, p InputPage) error {
	return render(w, document{Shell: p.Shell, Tab: "input", Heading: "输入", Input: &p})
}
func RenderRunPage(w io.Writer, p RunPage) error {
	return render(w, document{Shell: p.Shell, Tab: "run", Heading: "运行", Run: &p})
}
func RenderOutputPage(w io.Writer, p OutputPage) error {
	return render(w, document{Shell: p.Shell, Tab: "output", Heading: "输出", Output: &p})
}

// RenderStyles writes the embedded style element for hosts using fragments.
func RenderStyles(w io.Writer) error                   { return views.ExecuteTemplate(w, "styles", nil) }
func RenderPortalCard(w io.Writer, c PortalCard) error { return views.ExecuteTemplate(w, "card", c) }
func RenderQuotaGauge(w io.Writer, q QuotaGauge) error { return views.ExecuteTemplate(w, "quota", q) }
func RenderStampBadge(w io.Writer, s StampBadge) error { return views.ExecuteTemplate(w, "stamp", s) }

// Station supplies the shared navigation, registry and management details.
type Station struct {
	Home, Partial bool
	Nodes         *federation.Summary
	Paused        bool
	Registry      []Release
	Domains       []Domain
	Page          *Hosted
}

type Release struct {
	Name, ID, Version, Run, Path string
	Stamp                        StampBadge
}

type Domain struct {
	Name  string
	Items []Row
}
type Row struct{ Title, Status string }

type Hosted struct {
	Route, Body, Message string
	HTML                 bool
}

func RenderHosted(w io.Writer, s Shell, tab string) error {
	return render(w, document{Shell: s, Tab: tab, Heading: map[string]string{"input": "输入", "run": "运行", "output": "输出"}[tab]})
}

func Icon() []byte { b, _ := assets.ReadFile("web/favicon.svg"); return b }
