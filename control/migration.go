package control

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"strings"
	"unicode/utf8"
)

// Summary is derived from the replayed ledger and the two read-only partitions.
type Summary struct {
	BatchID          string         `json:"batch_id"`
	Total            int            `json:"total"`
	Imported         int            `json:"imported"`
	Domains          map[string]int `json:"domains"`
	Archived         int            `json:"archived"`
	Quarantined      int            `json:"quarantined"`
	Verified         int            `json:"verified"`
	SourceSHA256     string         `json:"source_sha256"`
	ManagedSHA256    string         `json:"managed_sha256"`
	ArchiveSHA256    string         `json:"archive_sha256"`
	QuarantineSHA256 string         `json:"quarantine_sha256"`
}

type Report struct {
	Summary
	ReportSHA256 string `json:"report_sha256"`
}

// Reject ambiguous routing fields before encoding/json can overwrite them.
// Extra v5 fields remain in the raw record.
func uniqueObject(raw []byte) error {
	d := json.NewDecoder(bytes.NewReader(raw))
	tok, err := d.Token()
	if err != nil || tok != json.Delim('{') {
		return errors.New("需要 JSON 对象")
	}
	seen := map[string]bool{}
	for d.More() {
		k, err := d.Token()
		if err != nil {
			return err
		}
		name := strings.ToLower(k.(string))
		if seen[name] {
			return fmt.Errorf("字段重复 %q", k)
		}
		seen[name] = true
		var value json.RawMessage
		if err = d.Decode(&value); err != nil {
			return err
		}
	}
	_, err = d.Token()
	return err
}

type sourceRecord struct {
	Kind     string `json:"kind"`
	ID       string `json:"record_id"`
	Title    string `json:"title"`
	Status   string `json:"status"`
	Revision uint64 `json:"revision"`
	Decision string `json:"decision"`
}

func parseRecord(raw json.RawMessage) (Item, error) {
	var r sourceRecord
	if err := uniqueObject(raw); err != nil {
		return Item{}, err
	}
	if err := json.Unmarshal(raw, &r); err != nil {
		return Item{}, err
	}
	if (r.Kind != "task" && r.Kind != "todo") || !validText(r.ID) || !validText(r.Title) || !validText(r.Status) || r.Revision == 0 {
		return Item{}, errors.New("kind、record_id、title、status 或 revision 无效")
	}
	if !validDomain(r.Decision) && r.Decision != "archive" && r.Decision != "review" {
		return Item{}, fmt.Errorf("%w: decision=%q", ErrDomain, r.Decision)
	}
	return Item{ID: r.Kind + ":" + r.ID, Domain: r.Decision, Title: r.Title, Status: r.Status, Revision: r.Revision, Original: string(raw)}, nil
}

// MigrateCheck reads only the supplied manifest. The v6 event stream, archive
// and quarantine exist in memory and are discarded after verification.
func MigrateCheck(path string) (Report, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return Report{}, err
	}
	return checkManifest(data)
}

func checkManifest(data []byte) (Report, error) {
	return migrate(data, "")
}

func migrate(data []byte, dest string) (Report, error) {
	var m struct {
		BatchID string            `json:"batch_id"`
		Records []json.RawMessage `json:"records"`
	}
	if !utf8.Valid(data) {
		return Report{}, errors.New("清单不是有效的 UTF-8 文件")
	}
	if err := json.Unmarshal(data, &m); err != nil {
		return Report{}, err
	}
	if err := uniqueObject(data); err != nil {
		return Report{}, err
	}
	if !validText(m.BatchID) || len(m.Records) == 0 {
		return Report{}, errors.New("batch_id 和 records 不能为空")
	}

	var log bytes.Buffer
	archive, quarantine := []string{}, []string{}
	seen := map[string]bool{}
	expected := make([]Item, 0, len(m.Records))
	var seq uint64
	for n, raw := range m.Records {
		i, err := parseRecord(raw)
		if err != nil {
			return Report{}, fmt.Errorf("records[%d]: %w", n, err)
		}
		if seen[i.ID] {
			return Report{}, fmt.Errorf("records[%d]: 重复 ID %q", n, i.ID)
		}
		seen[i.ID] = true
		expected = append(expected, i)
		switch i.Domain {
		case "archive":
			archive = append(archive, i.Original)
		case "review":
			quarantine = append(quarantine, i.Original)
		default:
			seq++
			line, err := encode(seq, event{Op: "create", Item: i})
			if err != nil {
				return Report{}, err
			}
			log.Write(line)
		}
	}
	managed := emptyLedger()
	if err := managed.replay(bytes.NewReader(log.Bytes())); err != nil {
		return Report{}, fmt.Errorf("预演导入失败: %w", err)
	}
	// Keep the two non-management sets out of the business ledger entirely.
	archived, archiveHash, err := roundTrip(archive)
	if err != nil {
		return Report{}, err
	}
	isolated, isolateHash, err := roundTrip(quarantine)
	if err != nil {
		return Report{}, err
	}
	summary := Summary{
		BatchID: m.BatchID, Total: len(m.Records), Imported: len(managed.state.Active),
		Domains:  map[string]int{"remote_ops": 0, "infra_dev": 0, "arch_design": 0, "new_aip_dev": 0},
		Archived: len(archived), Quarantined: len(isolated), SourceSHA256: digest(data),
		ArchiveSHA256: archiveHash, QuarantineSHA256: isolateHash,
	}
	for _, i := range managed.state.Active {
		summary.Domains[i.Domain]++
	}
	if summary.Imported+summary.Archived+summary.Quarantined != summary.Total {
		return Report{}, errors.New("记录总数不一致")
	}
	for n, want := range expected {
		var original string
		switch want.Domain {
		case "archive":
			original, archived = archived[0], archived[1:]
		case "review":
			original, isolated = isolated[0], isolated[1:]
		default:
			got := managed.state.Active[want.ID]
			if got != want {
				return Report{}, fmt.Errorf("管理项 %s 与原记录不一致", want.ID)
			}
			original = got.Original
		}
		if original != string(m.Records[n]) {
			return Report{}, fmt.Errorf("records[%d] 原文校验失败", n)
		}
		summary.Verified++
	}
	active, err := json.Marshal(managed.state.Active)
	if err != nil {
		return Report{}, err
	}
	summary.ManagedSHA256 = digest(active)
	payload, err := json.Marshal(summary)
	if err != nil {
		return Report{}, err
	}
	report := Report{Summary: summary, ReportSHA256: digest(payload)}
	if dest != "" {
		if err := persist(dest, log.Bytes(), archive, quarantine, report); err != nil {
			return Report{}, err
		}
	}
	return report, nil
}

func roundTrip(records []string) ([]string, string, error) {
	raw, err := json.Marshal(records)
	if err != nil {
		return nil, "", err
	}
	var out []string
	if err = json.Unmarshal(raw, &out); err != nil {
		return nil, "", err
	}
	return out, digest(raw), nil
}
