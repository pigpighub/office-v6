package uikit

import (
	"bytes"
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"io"
	"regexp"
	"strings"
	"testing"
)

func renderString(t *testing.T, f func(io.Writer) error) string {
	t.Helper()
	var b bytes.Buffer
	if err := f(&b); err != nil {
		t.Fatal(err)
	}
	return b.String()
}

func TestEscaping(t *testing.T) {
	const attack = "\"></textarea></pre></title><script>alert(1)</script><img src=x onerror=alert(2)>"
	const unsafe = "javascript:alert(3)"
	shell := Shell{Title: attack, Description: attack, AdminURL: unsafe, PortalURL: "//outside.test",
		Routes: Routes{unsafe, "/\\outside.test", "/\n/outside.test"},
		Apps:   []PortalCard{{Name: attack, Href: unsafe}},
		Stamp:  &StampBadge{SHA256: attack, State: Verified}, Quota: &QuotaGauge{Label: attack, Unit: attack, Used: 1, Limit: 2}}
	field := Field{Name: attack, Label: attack, Hint: attack, Value: attack, Placeholder: attack}
	area := field
	area.Multiline = true
	for name, f := range map[string]func(io.Writer) error{
		"shell": func(w io.Writer) error { return RenderShell(w, shell) },
		"input": func(w io.Writer) error {
			return RenderInputPage(w, InputPage{Shell: shell, Fields: []Field{field, area}, Action: unsafe, Submit: attack, Error: attack})
		},
		"run": func(w io.Writer) error {
			return RenderRunPage(w, RunPage{Shell: shell, Status: attack, Steps: []Step{{attack, StepState(attack)}}})
		},
		"output": func(w io.Writer) error {
			return RenderOutputPage(w, OutputPage{Shell: shell, Result: attack, DownloadURL: unsafe})
		},
		"card":  func(w io.Writer) error { return RenderPortalCard(w, shell.Apps[0]) },
		"quota": func(w io.Writer) error { return RenderQuotaGauge(w, *shell.Quota) },
	} {
		t.Run(name, func(t *testing.T) {
			body := renderString(t, f)
			for _, bad := range []string{"<script>alert", "<img src=x", unsafe, "outside.test", "验证通过", "ZgotmplZ"} {
				if strings.Contains(body, bad) {
					t.Errorf("unexpected %q", bad)
				}
			}
			if !strings.Contains(body, "&lt;script&gt;alert(1)&lt;/script&gt;") {
				t.Fatal("missing escaped text")
			}
		})
	}
}

func TestStampBadge(t *testing.T) {
	pub, priv, err := ed25519.GenerateKey(nil)
	if err != nil {
		t.Fatal(err)
	}
	msg := []byte("OfficeOS v6")
	sig := ed25519.Sign(priv, msg)
	if !ed25519.Verify(pub, msg, sig) {
		t.Fatal("signature")
	}
	raw := append(msg, sig...)
	sum := sha256.Sum256(raw)
	digest := hex.EncodeToString(sum[:])
	good := NewStampBadge(raw, Verified)
	if good.SHA256 != digest || good.Fingerprint() != digest[:16] {
		t.Fatal("incorrect fingerprint")
	}
	for _, tc := range []struct {
		s    StampBadge
		want string
	}{
		{good, "验证通过"}, {StampBadge{digest, Invalid}, "验证失败"}, {StampBadge{digest, Unverified}, "未验证"},
		{StampBadge{digest, 99}, "未验证"}, {StampBadge{"<script>", Verified}, "摘要格式错误"},
		{NewStampBadge(nil, Verified), "未提供钢印"},
	} {
		html := renderString(t, func(w io.Writer) error { return RenderStampBadge(w, tc.s) })
		if !strings.Contains(html, tc.want) || strings.Contains(html, "<script>") || strings.Contains(html, digest) ||
			(tc.s.SHA256 == digest && !strings.Contains(html, "SHA-256 <code>"+digest[:16]+"</code>")) {
			t.Error(html)
		}
	}
}

func TestEmbeddedAssets(t *testing.T) {
	// An SVG namespace identifies the vocabulary, not a fetched resource.
	external := regexp.MustCompile(`(?i)https?://|(?:src|href|action)\s*=\s*["']?//|@import|url\(\s*["']?//`)
	entries, err := assets.ReadDir("web")
	if err != nil {
		t.Fatal(err)
	}
	for _, file := range entries {
		b, err := assets.ReadFile("web/" + file.Name())
		if err != nil {
			t.Fatal(err)
		}
		b = bytes.ReplaceAll(b, []byte(`xmlns="http://www.w3.org/2000/svg"`), nil)
		if external.Match(b) {
			t.Errorf("external resource in %s", file.Name())
		}
	}
	html := renderString(t, func(w io.Writer) error { return RenderShell(w, Shell{}) })
	if !strings.Contains(html, "暂无已注册的 AIP") || external.MatchString(html) {
		t.Fatal("invalid empty state")
	}
}

type brokenWriter struct{}

func (brokenWriter) Write([]byte) (int, error) { return 0, io.ErrClosedPipe }

func TestMountedRoutes(t *testing.T) {
	p := InputPage{Shell: Shell{Routes: Routes{"/production/apps/a/input", "/production/apps/a/run?x=1&y=2", "/production/apps/a/output"}}}
	body := renderString(t, func(w io.Writer) error { return RenderInputPage(w, p) })
	if !strings.Contains(body, `action="/production/apps/a/run?x=1&amp;y=2"`) {
		t.Fatal("missing POST route")
	}
	if err := RenderStyles(brokenWriter{}); err == nil {
		t.Error("lost write error")
	}
}

func TestConcurrentRendering(t *testing.T) {
	for i := 0; i < 24; i++ {
		t.Run(fmt.Sprint(i), func(t *testing.T) {
			t.Parallel()
			title := fmt.Sprintf("应用-%d", i)
			b := renderString(t, func(w io.Writer) error {
				return RenderRunPage(w, RunPage{Shell: Shell{Title: title}, Progress: i * 10, Steps: []Step{{"读取", Running}}})
			})
			if !strings.Contains(b, "<title>"+title+" · 运行 · OfficeOS</title>") ||
				!strings.Contains(b, fmt.Sprintf(`value="%d" max="100"`, min(100, i*10))) {
				t.Error("incorrect title or progress")
			}
		})
	}
}
