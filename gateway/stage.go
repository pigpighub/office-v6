package gateway

import (
	"archive/tar"
	"bufio"
	"compress/gzip"
	"encoding/json"
	"errors"
	"io"
	"io/fs"
	"os"
	"path/filepath"
	"strings"

	"agi.local/office-v6/fhs"
)

// Staging only publishes fully verified proof material. The executable is data.
func (c *Catalog) Stage(path string) (Registration, error) {
	f, err := os.Open(path)
	if err != nil {
		return Registration{}, err
	}
	defer f.Close()
	tmp, err := os.MkdirTemp(filepath.Join(c.root.Name(), "tmp"), "proof-")
	if err != nil {
		return Registration{}, err
	}
	defer os.RemoveAll(tmp)
	dir, err := os.OpenRoot(tmp)
	if err != nil {
		return Registration{}, err
	}
	defer dir.Close()
	if err = unpack(dir, f); err != nil {
		return Registration{}, err
	}
	raw, err := readFile(dir, seal, 8<<20)
	if err != nil {
		return Registration{}, err
	}
	var s stamp
	if json.Unmarshal(raw, &s) != nil {
		return Registration{}, ErrInvalid
	}
	a, err := verifyPackage(dir, c.pub, s.ID, false)
	if err != nil {
		return Registration{}, err
	}
	if err = dir.Close(); err != nil {
		return Registration{}, err
	}
	parent := "sys/proofs/" + a.ID
	if err = c.root.MkdirAll(parent, 0700); err != nil {
		return Registration{}, err
	}
	dest := parent + "/" + a.Digest
	if err = c.root.Rename("tmp/"+filepath.Base(tmp), dest); err != nil {
		if _, statErr := c.root.Lstat(dest); statErr != nil {
			return Registration{}, err
		}
	}
	_, reg, err := c.proof(a.ID, a.Digest)
	return reg, err
}

func unpack(root *os.Root, source io.Reader) error {
	in := bufio.NewReader(source)
	gz, err := gzip.NewReader(in)
	if err != nil {
		return err
	}
	defer gz.Close()
	gz.Multistream(false)
	// Include a bounded allowance for tar headers, metadata and padding.
	limit := &io.LimitedReader{R: gz, N: maxPackage + (32 << 20)}
	tr := tar.NewReader(limit)
	seen := map[string]bool{}
	remaining := int64(maxPackage)
	for {
		h, err := tr.Next()
		if err == io.EOF {
			break
		}
		if err != nil {
			return err
		}
		p := strings.TrimSuffix(h.Name, "/")
		key := strings.ToLower(p)
		if !safe(p) || seen[key] || len(seen) >= 20000 {
			return ErrInvalid
		}
		seen[key] = true
		switch h.Typeflag {
		case tar.TypeDir:
			if h.Size != 0 {
				return ErrInvalid
			}
			if err = root.MkdirAll(p, 0700); err != nil {
				return err
			}
		case tar.TypeReg:
			if h.Size > remaining || p != h.Name {
				return ErrInvalid
			}
			remaining -= h.Size
			if i := strings.LastIndexByte(p, '/'); i > 0 {
				if err = root.MkdirAll(p[:i], 0700); err != nil {
					return err
				}
			}
			out, err := root.OpenFile(p, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0600)
			if err != nil {
				return err
			}
			_, err = io.CopyN(out, tr, h.Size)
			if err = errors.Join(err, out.Close()); err != nil {
				return err
			}
		default:
			return ErrInvalid
		}
	}
	// Read through the gzip checksum. Reject extra members or nonzero trailing data.
	buf := make([]byte, 32768)
	for {
		n, err := limit.Read(buf)
		for _, b := range buf[:n] {
			if b != 0 {
				return ErrInvalid
			}
		}
		if err == io.EOF {
			break
		}
		if err != nil {
			return err
		}
	}
	if _, err = in.Peek(1); limit.N == 0 || err != io.EOF {
		return ErrInvalid
	}
	return nil
}

type Link struct {
	URL string `json:"url"`
}
type Registration struct {
	ID     string          `json:"app_id"`
	Digest string          `json:"stamp_sha256"`
	Stamp  json.RawMessage `json:"factory_stamp"`
	Input  *Link           `json:"input,omitempty"`
	Run    *Link           `json:"run,omitempty"`
	Output *Link           `json:"output,omitempty"`
}

func (c *Catalog) proof(id, hash string) (App, Registration, error) {
	if !validID(id) || !spec.MatchString(hash) || strings.ToLower(hash) != hash {
		return App{}, Registration{}, ErrInvalid
	}
	dir, err := fhs.Sub(c.root, "sys/proofs/"+id+"/"+hash)
	if err != nil {
		return App{}, Registration{}, err
	}
	defer dir.Close()
	a, err := verifyPackage(dir, c.pub, id, false)
	if err != nil {
		return App{}, Registration{}, err
	}
	raw, err := readFile(dir, seal, 8<<20)
	if err != nil || a.Digest != hash || digest(raw) != hash {
		return App{}, Registration{}, ErrInvalid
	}
	reg := Registration{ID: id, Digest: hash, Stamp: raw}
	if a.Service != nil {
		base := "/live/" + id
		reg.Input = &Link{base + a.Pages.Input}
		reg.Run = &Link{base + a.Pages.Run}
		reg.Output = &Link{base + a.Pages.Output}
		// A remote port is not a local backend.
		a.Service = nil
		a.Remote = true
	}
	return a, reg, nil
}

func (c *Catalog) registered(id string) (string, error) {
	if !validID(id) {
		return "", ErrUnknown
	}
	data, err := readFile(c.root, "etc/registrations/"+id+".sha256", 64)
	if errors.Is(err, fs.ErrNotExist) {
		return "", ErrUnknown
	}
	if err != nil {
		return "", err
	}
	if !spec.Match(data) {
		return "", ErrInvalid
	}
	return string(data), nil
}
