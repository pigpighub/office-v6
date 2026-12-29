package main

import (
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"io/fs"
	"os"
	"strconv"
	"text/tabwriter"
	"time"

	"agi.local/office-v6/control"
	"agi.local/office-v6/fhs"
	"agi.local/office-v6/gateway"
	"agi.local/office-v6/netkernel/pkg/edgecache"
)

const (
	pass = "PASS"
	warn = "WARN"
	fail = "FAIL"
)

var errDoctorFailed = errors.New("doctor: checks failed")

type diagnosis struct {
	Name        string `json:"name"`
	Status      string `json:"status"`
	Detail      string `json:"detail"`
	StampSHA256 string `json:"stamp_sha256,omitempty"`
}

type report struct {
	Status string      `json:"status"`
	Checks []diagnosis `json:"checks"`
}

func (r *report) add(name, status, detail string) *diagnosis {
	if status == fail || r.Status == pass {
		r.Status = status
	}
	r.Checks = append(r.Checks, diagnosis{Name: name, Status: status, Detail: detail})
	return &r.Checks[len(r.Checks)-1]
}

func (r *report) result(name, detail string, err error) {
	if err != nil {
		r.add(name, fail, err.Error())
		return
	}
	r.add(name, pass, detail)
}

func (r report) print(out io.Writer, asJSON bool) error {
	if asJSON {
		return json.NewEncoder(out).Encode(r)
	}
	w := tabwriter.NewWriter(out, 0, 0, 2, ' ', 0)
	cell := func(s string) string {
		q := strconv.QuoteToGraphic(s)
		return q[1 : len(q)-1]
	}
	fmt.Fprintln(w, "STATUS\tCHECK\tDETAIL")
	for _, c := range r.Checks {
		fmt.Fprintf(w, "%s\t%s\t%s", c.Status, cell(c.Name), cell(c.Detail))
		if c.StampSHA256 != "" {
			fmt.Fprintf(w, "  stamp_sha256=%s", c.StampSHA256)
		}
		fmt.Fprintln(w)
	}
	fmt.Fprintf(w, "%s\tTOTAL\t%d\n", r.Status, len(r.Checks))
	return w.Flush()
}

func doctor(args []string, out io.Writer) error {
	flags := flag.NewFlagSet("office-v6 doctor", flag.ContinueOnError)
	flags.SetOutput(out)
	dir := flags.String("root", "", "absolute OfficeOS root")
	pub := flags.String("pub", "", "trusted raw Ed25519 public key file")
	quota := flags.String("quota-file", os.Getenv("OFFICE_SG_QUOTA_FILE"), "10 TB usage snapshot (default OFFICE_SG_QUOTA_FILE)")
	asJSON := flags.Bool("json", false, "print JSON")
	if err := flags.Parse(args); err != nil {
		if errors.Is(err, flag.ErrHelp) {
			return nil
		}
		return err
	}
	if flags.NArg() != 0 {
		return errors.New("doctor: unexpected arguments")
	}
	r := report{Status: pass}
	root, err := fhs.OpenForInspection(*dir)
	if err == nil {
		defer root.Close()
		err = fhs.CheckEntries(root)
	}
	r.result("root", *dir, err)
	if root != nil {
		for _, name := range fhs.Names() {
			d, err := openDirectory(root, name)
			if err == nil {
				d.Close()
			}
			r.result("fhs/"+name, "可读、可写、可访问", err)
		}
	}
	key, _, err := readInput(*pub, ed25519.PublicKeySize)
	if err == nil && len(key) != ed25519.PublicKeySize {
		err = errors.New("需要 32 字节的 Ed25519 公钥")
	}
	r.result("pub", fmt.Sprintf("Ed25519 SHA-256=%x", sha256.Sum256(key)), err)
	r.checkQuota(*quota, time.Now())
	if root != nil {
		r.checkCache(root)
		r.checkLedger(root)
		r.checkApps(root, key)
	} else {
		for _, name := range fhs.Names() {
			r.add("fhs/"+name, fail, "无法打开根目录")
		}
		for _, name := range []string{"cache", "ledger", "aips"} {
			r.add(name, fail, "无法打开根目录")
		}
	}
	if err := r.print(out, *asJSON); err != nil {
		return err
	}
	if r.Status == fail {
		return errDoctorFailed
	}
	return nil
}

func readInput(path string, maxSize int64) ([]byte, time.Time, error) {
	st, err := os.Stat(path)
	if err != nil {
		return nil, time.Time{}, err
	}
	if !st.Mode().IsRegular() || st.Size() > maxSize {
		return nil, time.Time{}, fmt.Errorf("%s 需要指定不超过 %d 字节的普通文件", path, maxSize)
	}
	f, err := os.Open(path)
	if err != nil {
		return nil, time.Time{}, err
	}
	defer f.Close()
	st, err = f.Stat()
	if err != nil {
		return nil, time.Time{}, err
	}
	b, err := io.ReadAll(io.LimitReader(f, maxSize+1))
	if int64(len(b)) > maxSize {
		err = fmt.Errorf("%s 超过 %d 字节", path, maxSize)
	}
	return b, st.ModTime(), err
}

func (r *report) checkQuota(path string, now time.Time) {
	if path == "" {
		r.add("quota", warn, "未指定 10 TB 流量文件")
		return
	}
	b, modified, err := readInput(path, 1<<20)
	if errors.Is(err, fs.ErrNotExist) {
		r.add("quota", warn, err.Error())
		return
	}
	var snapshot struct {
		Updated time.Time `json:"updated_at"`
		GB      *float64  `json:"used_gb"`
		Bytes   *int64    `json:"used"`
	}
	if err == nil {
		err = json.Unmarshal(b, &snapshot)
	}
	if err != nil {
		r.result("quota", "", err)
		return
	}
	if (snapshot.GB == nil && snapshot.Bytes == nil) ||
		(snapshot.GB != nil && *snapshot.GB < 0) || (snapshot.Bytes != nil && *snapshot.Bytes < 0) {
		r.add("quota", fail, "流量文件缺少有效的 used_gb 或 Used")
		return
	}
	status := pass
	detail := "10 TB"
	for _, t := range []time.Time{modified, snapshot.Updated} {
		if t.IsZero() {
			continue
		}
		age := now.Sub(t)
		if age > 15*time.Minute {
			status = warn
			detail += " 流量文件已超过 15 分钟未更新"
			break
		}
		if age < -5*time.Minute {
			status = warn
			detail += " 时间比系统时间快 5 分钟以上"
			break
		}
	}
	detail += " mtime=" + modified.UTC().Format(time.RFC3339)
	if !snapshot.Updated.IsZero() {
		detail += " updated_at=" + snapshot.Updated.UTC().Format(time.RFC3339)
	}
	r.add("quota", status, detail)
}

func openDirectory(root *os.Root, name string) (*os.Root, error) {
	d, err := fhs.Sub(root, name)
	if err != nil {
		return nil, err
	}
	if err := directoryAccess(d.Name()); err != nil {
		d.Close()
		return nil, fmt.Errorf("%s: %w", name, err)
	}
	return d, nil
}

func (r *report) checkCache(root *os.Root) {
	d, err := openDirectory(root, "var/cache")
	if err != nil {
		r.result("cache", "", err)
		return
	}
	defer d.Close()
	var used int64
	err = fs.WalkDir(d.FS(), ".", func(path string, e fs.DirEntry, err error) error {
		if err != nil || e.IsDir() {
			return err
		}
		st, err := e.Info()
		if err == nil {
			used += st.Size()
		}
		return err
	})
	if err != nil {
		r.result("cache", "", err)
		return
	}
	free, err := freeBytes(d.Name())
	if errors.Is(err, errors.ErrUnsupported) {
		r.add("cache", warn, fmt.Sprintf("var/cache 5 GiB  used=%d B  无法查询磁盘可用空间", used))
		return
	}
	if err != nil {
		r.result("cache", "", err)
		return
	}
	status := pass
	if used > edgecache.DefaultCapacity || free < edgecache.DefaultCapacity-used {
		status = warn
	}
	r.add("cache", status, fmt.Sprintf("var/cache 5 GiB  used=%d B  free=%d B", used, free))
}

func (r *report) checkLedger(root *os.Root) {
	dir, err := fhs.Sub(root, "var/lib/control")
	if err != nil {
		r.result("ledger", "", err)
		return
	}
	defer dir.Close()
	n, err := control.VerifyLedger(dir)
	r.result("ledger", fmt.Sprintf("events.jsonl  %d 条事件", n), err)
}

func (r *report) checkApps(root *os.Root, key []byte) {
	c, err := gateway.New(root, key)
	if err != nil {
		r.add("aips", fail, "公钥不可用，无法验证钢印")
		return
	}
	l, err := c.List()
	for _, app := range l.Items {
		r.add("aip/"+app.ID, pass, "钢印验证通过").StampSHA256 = app.Digest
	}
	for _, issue := range l.Issues {
		name := issue.ID
		if name == "" {
			name = "本机安装目录"
		}
		r.result("aip/"+name, "", issue.Err)
	}
	if l.Partial && err == nil {
		err = errors.New("挂牌清单不完整或钢印校验失败")
	}
	r.result("aips", fmt.Sprintf("%d 款 AIP", len(l.Items)), err)
}
