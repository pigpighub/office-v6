package v6ctl

import (
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"path/filepath"

	"agi.local/office-v6/control"
	"agi.local/office-v6/fhs"
)

const usage = `office-v6 doctor --root ROOT --pub FILE [--quota-file FILE] [--json]
office-v6 migrate --root ROOT --manifest <path>
office-v6 migrate-check --manifest <path>
office-v6 <command> --root ROOT [options]

  create       --id ID --domain DOMAIN --title TITLE
  list
  get          --id ID
  update       --id ID [--domain DOMAIN] [--title TITLE]
  transition   --id ID --status STATUS
  delete       --id ID
  archive      --batch ID --id ID [--id ID ...]
  batch        --batch ID
  rollback     --batch ID
  snapshot

`

func Run(args []string, out io.Writer) (err error) {
	if len(args) == 0 {
		return errors.New(usage)
	}
	op := args[0]
	if op == "help" || op == "--help" || op == "-h" {
		_, err = io.WriteString(out, usage)
		return err
	}
	f := flag.NewFlagSet(op, flag.ContinueOnError)
	f.SetOutput(io.Discard)
	var manifest, id, domain, title, status, batch, root string
	var ids []string
	switch op {
	case "migrate-check", "migrate":
		f.StringVar(&manifest, "manifest", "", "")
	case "create", "update", "get", "transition", "delete":
		f.StringVar(&id, "id", "", "")
		if op == "create" || op == "update" {
			f.StringVar(&domain, "domain", "", "")
			f.StringVar(&title, "title", "", "")
		}
		if op == "transition" {
			f.StringVar(&status, "status", "", "")
		}
	case "batch", "rollback", "archive":
		f.StringVar(&batch, "batch", "", "")
		if op == "archive" {
			f.Func("id", "", func(v string) error { ids = append(ids, v); return nil })
		}

	case "list", "snapshot":
	default:
		return fmt.Errorf("未知命令 %q\n%s", op, usage)
	}
	if op != "migrate-check" {
		f.StringVar(&root, "root", "", "")
	}
	if err = f.Parse(args[1:]); err != nil {
		if errors.Is(err, flag.ErrHelp) {
			_, err = io.WriteString(out, usage)
		}
		return err
	}
	if f.NArg() != 0 {
		return fmt.Errorf("多余参数 %q", f.Arg(0))
	}
	enc := json.NewEncoder(out)
	enc.SetIndent("", "  ")
	if (op == "migrate-check" || op == "migrate") && manifest == "" {
		return errors.New("请指定 --manifest <path>")
	}
	if op == "migrate-check" {
		report, err := control.MigrateCheck(manifest)
		if err != nil {
			return err
		}
		return enc.Encode(report)
	}
	f.Visit(func(v *flag.Flag) {
		if !(op == "archive" && v.Name == "id") && v.Value.String() == "" {
			err = fmt.Errorf("--%s 不能为空", v.Name)
		}
	})
	if err != nil {
		return err
	}
	r, err := fhs.Open(root, false)
	if err != nil {
		return err
	}
	defer r.Close()
	if err = r.MkdirAll("var/lib", 0700); err != nil {
		return err
	}
	lib, err := fhs.Sub(r, "var/lib")
	if err != nil {
		return err
	}
	defer lib.Close()
	dir := filepath.Join(lib.Name(), "control")
	if op == "migrate" {
		report, err := control.Migrate(manifest, dir)
		if err != nil {
			return err
		}
		return enc.Encode(report)
	}
	s, err := control.Open(dir)
	if err != nil {
		return err
	}
	defer func() { err = errors.Join(err, s.Close()) }()
	var result any = map[string]bool{"ok": true}
	switch op {
	case "create":
		err = s.Create(id, domain, title)
	case "list":
		result = s.List()
	case "get":
		result, err = s.Get(id)
	case "update":
		err = s.Update(id, domain, title)
	case "transition":
		err = s.Transition(id, status)
	case "delete":
		err = s.Delete(id)
	case "archive":
		err = s.Archive(batch, ids)
	case "batch":
		result, err = s.Batch(batch)
	case "rollback":
		err = s.Rollback(batch)
	case "snapshot":
		err = s.Snapshot()

	}
	if err != nil {
		return err
	}
	return enc.Encode(result)
}
