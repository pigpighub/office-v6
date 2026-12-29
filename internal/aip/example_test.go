package aip

import (
	"bytes"
	"fmt"
	"io"
	"log"
	"net/http"
	"strings"
	"unicode"
	"unicode/utf8"

	ui "agi.local/office-v6/uikit"
)

const limit = 10000

// Only counts are kept in the browser. The submitted text is never persisted.
type counts struct{ Characters, NonSpace, Lines int }

func count(s string) counts {
	c := counts{Characters: utf8.RuneCountInString(s), Lines: strings.Count(s, "\n") + 1}
	for _, r := range s {
		if !unicode.IsSpace(r) {
			c.NonSpace++
		}
	}
	return c
}

func previous(r *http.Request) counts {
	cookie, err := r.Cookie("aip-counts")
	if err != nil {
		return counts{}
	}
	var c counts
	if _, err = fmt.Sscanf(cookie.Value, "%d-%d-%d", &c.Characters, &c.NonSpace, &c.Lines); err != nil ||
		c.Characters < 1 || c.Characters > limit || c.NonSpace < 1 || c.NonSpace > c.Characters || c.Lines < 1 || c.Lines > c.Characters {
		return counts{}
	}
	return c
}

func (c counts) report() string {
	if c.Characters == 0 {
		return ""
	}
	return fmt.Sprintf("字符数（含空白）　%d\n字符数（不含空白）　%d\n行数　%d", c.Characters, c.NonSpace, c.Lines)
}

func inputPage(shell ui.Shell) ui.InputPage {
	return ui.InputPage{Shell: shell, Submit: "开始统计", Fields: []ui.Field{{
		Name: "text", Label: "待统计文本", Placeholder: "在此输入或粘贴文本",
		Hint: "支持中文、英文和多行文本，最多输入 10,000 个字符。", Required: true, Multiline: true,
	}}}
}

func handler(stamp ui.StampBadge) http.Handler {
	mux := http.NewServeMux()
	app := func(admin bool) ui.Shell {
		return ui.Shell{
			Title: "文本统计", AdminURL: "/admin", Admin: admin,
			Apps:  []ui.PortalCard{{Name: "文本统计", Href: "/input", Current: !admin}},
			Stamp: &stamp,
		}
	}
	mux.HandleFunc("POST /run", func(w http.ResponseWriter, r *http.Request) {
		r.Body = http.MaxBytesReader(w, r.Body, limit*12+128)
		if err := r.ParseForm(); err != nil {
			http.Error(w, "无法读取文本，请检查输入长度。", http.StatusBadRequest)
			return
		}
		s := strings.ReplaceAll(r.PostForm.Get("text"), "\r\n", "\n")
		c := count(s)
		if c.NonSpace == 0 || c.Characters > limit || !utf8.ValidString(s) {
			p := inputPage(app(false))
			p.Fields[0].Value = strings.ToValidUTF8(s, "\uFFFD")
			p.Error = "请输入 1 至 10,000 个字符，内容不能全为空白。"
			w.Header().Set("Cache-Control", "no-store")
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			if err := ui.RenderInputPage(w, p); err != nil {
				log.Print(err)
			}
			return
		}
		http.SetCookie(w, &http.Cookie{Name: "aip-counts", Value: fmt.Sprintf("%d-%d-%d", c.Characters, c.NonSpace, c.Lines), Path: "/", HttpOnly: true, SameSite: http.SameSiteLaxMode})
		http.Redirect(w, r, "/run", http.StatusSeeOther)
	})
	page := func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		c := previous(r)
		shell := app(r.URL.Path == "/admin")
		var b bytes.Buffer
		var err error
		switch r.URL.Path {
		case "/admin":
			shell.Title = "管理站"
			shell.Description = "已加载 1 个标准 AIP。文本统计在本机运行，浏览器仅保留本次会话的统计结果。"
			err = ui.RenderShell(&b, shell)
		case "/run":
			p := ui.RunPage{Shell: shell, Status: "请先输入文本", Steps: []ui.Step{
				{Name: "读取文本", State: ui.Waiting}, {Name: "统计字符和行数", State: ui.Waiting}, {Name: "生成结果", State: ui.Waiting},
			}}
			if c.Characters > 0 {
				p.Ready = true
				p.Progress = 100
				p.Status = "统计完成"
				for i := range p.Steps {
					p.Steps[i].State = ui.Done
				}
				p.Quota = &ui.QuotaGauge{Label: "本次输入", Unit: "字符", Used: int64(c.Characters), Limit: limit}
			}
			err = ui.RenderRunPage(&b, p)
		case "/output":
			p := ui.OutputPage{Shell: shell, Result: c.report()}
			if p.Result != "" {
				p.DownloadURL = "/result.txt"
			}
			err = ui.RenderOutputPage(&b, p)
		case "/result.txt":
			if c.Characters == 0 {
				http.NotFound(w, r)
				return
			}
			w.Header().Set("Content-Type", "text/plain; charset=utf-8")
			w.Header().Set("Content-Disposition", "attachment; filename=counts.txt")
			io.WriteString(w, c.report())
			return
		default:
			err = ui.RenderInputPage(&b, inputPage(shell))
		}
		if err != nil {
			log.Print(err)
			http.Error(w, "页面加载失败", 500)
			return
		}
		w.Write(b.Bytes())
	}
	for _, route := range []string{"/{$}", "/admin", "/production", "/input", "/run", "/output", "/result.txt"} {
		mux.HandleFunc("GET "+route, page)
	}
	return mux
}
