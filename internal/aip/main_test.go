package aip

import (
	"flag"
	"io"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"net/url"
	"os"
	"regexp"
	"strings"
	"testing"

	ui "agi.local/office-v6/uikit"
)

var update = flag.Bool("update", false, "write reviewed semantic HTML snapshots")

// Retain landmark order, names, descriptions, active links and native controls.
// Exclude decorative paths, style rules, script source and the base64 logo.
func snapshot(html string) string {
	_, body, _ := strings.Cut(html, "<body>")
	body, _, _ = strings.Cut(body, "<script>")
	body = regexp.MustCompile(`(?s)<svg [^>]*aria-hidden="true".*?</svg>`).ReplaceAllString(body, "")
	body = regexp.MustCompile(`src="data:image/[^"]+"`).ReplaceAllString(body, `src="[logo]"`)
	body = regexp.MustCompile(`\s+class="[^"]+"`).ReplaceAllString(body, "")
	body = regexp.MustCompile(`\s+`).ReplaceAllString(body, " ")
	body = regexp.MustCompile(`>\s*<`).ReplaceAllString(body, ">\n<")
	return strings.TrimSpace(body) + "\n"
}

func read(t *testing.T, r *http.Response) string {
	t.Helper()
	defer r.Body.Close()
	b, err := io.ReadAll(r.Body)
	if err != nil || r.StatusCode != http.StatusOK {
		t.Fatalf("HTTP %d %v", r.StatusCode, err)
	}
	return string(b)
}

func TestPagesHTTPAndAccessibility(t *testing.T) {
	s := httptest.NewServer(handler(ui.StampBadge{}))
	defer s.Close()
	c := s.Client()
	jar, err := cookiejar.New(nil)
	if err != nil {
		t.Fatal(err)
	}
	c.Jar = jar
	external := regexp.MustCompile(`(?i)https?://|(?:src|href|action)\s*=\s*["']?//|@import|url\(\s*["']?//`)
	for _, tab := range []string{"input", "run", "output"} {
		if tab == "run" {
			r, err := c.PostForm(s.URL+"/run", url.Values{"text": {"你好，OfficeOS\r\nGo"}})
			if err != nil {
				t.Fatal(err)
			}
			if r.Request.URL.Path != "/run" || !strings.Contains(read(t, r), "统计完成") {
				t.Fatal("missing run result")
			}
		}
		r, err := c.Get(s.URL + "/" + tab)
		if err != nil {
			t.Fatal(err)
		}
		html := read(t, r)
		if r.Header.Get("Content-Type") != "text/html; charset=utf-8" || !strings.HasSuffix(strings.TrimSpace(html), "</html>") {
			t.Fatal("incomplete " + tab)
		}
		for _, want := range []string{"<!doctype html>", `<html lang="zh-CN">`, "<style>", "--ag-canvas:", `href="/` + tab + `" aria-current="page"`, "<main>", "<script>", "navigator.clipboard", "</body>"} {
			if !strings.Contains(html, want) {
				t.Errorf("%s missing %q", tab, want)
			}
		}
		if external.MatchString(html) || strings.Contains(html, "ZgotmplZ") {
			t.Errorf("%s external reference or unsafe URL", tab)
		}
		path := "testdata/" + tab + ".golden"
		got := snapshot(html)
		if *update {
			if err = os.WriteFile(path, []byte(got), 0644); err != nil {
				t.Fatal(err)
			}
		}
		want, err := os.ReadFile(path)
		if err != nil {
			t.Fatal(err)
		}
		if got != strings.ReplaceAll(string(want), "\r\n", "\n") {
			t.Errorf("%s snapshot differs:\n%s", tab, got)
		}
		t.Logf("GET /%s HTTP %d, %d bytes, external references 0, snapshot %s", tab, r.StatusCode, len(html), path)
	}
	r, err := c.Get(s.URL + "/result.txt")
	if err != nil {
		t.Fatal(err)
	}
	if got := read(t, r); got != "字符数（含空白）　14\n字符数（不含空白）　13\n行数　2" {
		t.Error(got)
	}
}

func TestEmptyAndInvalidInput(t *testing.T) {
	s := httptest.NewServer(handler(ui.StampBadge{}))
	defer s.Close()
	c := s.Client()
	for path, want := range map[string]string{"/run": "请先输入文本", "/output": "暂无输出结果", "/admin": "管理站", "/production": "待统计文本"} {
		r, err := c.Get(s.URL + path)
		if err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(read(t, r), want) {
			t.Error(path)
		}
	}
	for _, text := range []string{"  \r\n", strings.Repeat("中", limit+1)} {
		r, err := c.PostForm(s.URL+"/run", url.Values{"text": {text}})
		if err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(read(t, r), `role="alert"`) {
			t.Error("missing validation message")
		}
	}
}
