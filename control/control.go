// Package control implements the OfficeOS v6 management ledger.
package control

import (
	"errors"
	"fmt"
	"slices"
	"strings"
	"unicode/utf8"
)

var (
	ErrDomain     = errors.New("管理域无效，仅支持 remote_ops、infra_dev、arch_design、new_aip_dev")
	ErrNotFound   = errors.New("记录不存在或已归档")
	ErrConflict   = errors.New("记录或批次冲突")
	ErrTransition = errors.New("不允许此状态流转")
)

func validDomain(d string) bool {
	switch d {
	case "remote_ops", "infra_dev", "arch_design", "new_aip_dev":
		return true
	}
	return false
}

func validText(s string) bool { return utf8.ValidString(s) && strings.TrimSpace(s) != "" }

func transition(from, to string) bool {
	switch from {
	case "staging":
		return to == "pending" || to == "cancelled"
	case "pending":
		return to == "running" || to == "cancelled"
	case "running":
		return to == "completed" || to == "failed" || to == "cancelled"
	case "failed":
		return to == "pending" || to == "cancelled"
	}
	return false
}

type Item struct {
	ID       string `json:"id"`
	Domain   string `json:"domain"`
	Title    string `json:"title"`
	Status   string `json:"status"`
	Revision uint64 `json:"revision"`
	Original string `json:"v5_json,omitempty"`
}

type Batch struct {
	ID         string `json:"batch_id"`
	Items      []Item `json:"items"`
	RolledBack bool   `json:"rolled_back"`
}

type index struct {
	Active  map[string]Item  `json:"active"`
	Batches map[string]Batch `json:"batches"`
}

func newIndex() index { return index{make(map[string]Item), make(map[string]Batch)} }

type event struct {
	Op      string   `json:"op"`
	Item    Item     `json:"item"`
	BatchID string   `json:"batch_id,omitempty"`
	IDs     []string `json:"ids,omitempty"`
}

// prepare validates the whole operation before the log write. The returned
// mutation runs under the same lock, only after the entry is durable.
func (x index) prepare(e event) (func(), error) {
	i := e.Item
	if i.Domain != "" && !validDomain(i.Domain) {
		return nil, fmt.Errorf("%w: %q", ErrDomain, i.Domain)
	}
	switch e.Op {
	case "create":
		if !validDomain(i.Domain) {
			return nil, ErrDomain
		}
		if !validText(i.ID) || !validText(i.Title) || i.Revision == 0 {
			return nil, errors.New("ID、标题和版本号无效")
		}
		// Native creates always start pending. Imported records keep their
		// exact v5 status, revision and source metadata.
		if i.Original != "" {
			source, err := parseRecord([]byte(i.Original))
			if err != nil || source != i {
				return nil, errors.New("管理项与 v5 原记录不一致")
			}
		} else if i.Status != "pending" || i.Revision != 1 {
			return nil, ErrTransition
		}
		if _, ok := x.Active[i.ID]; ok {
			return nil, ErrConflict
		}
		for _, b := range x.Batches {
			if !b.RolledBack {
				for _, v := range b.Items {
					if v.ID == i.ID {
						return nil, fmt.Errorf("%w: %s 已在批次 %s 中归档", ErrConflict, i.ID, b.ID)
					}
				}
			}
		}
		return func() { x.Active[i.ID] = i }, nil
	case "update", "transition", "delete":
		old, ok := x.Active[i.ID]
		if !ok {
			return nil, ErrNotFound
		}
		switch e.Op {
		case "delete":
			return func() { delete(x.Active, i.ID) }, nil
		case "update":
			if i.Title == "" && i.Domain == "" {
				return nil, errors.New("请指定标题或管理域")
			}
			if i.Title != "" {
				if !validText(i.Title) {
					return nil, errors.New("标题无效")
				}
				old.Title = i.Title
			}
			if i.Domain != "" {
				old.Domain = i.Domain
			}
		case "transition":
			if !transition(old.Status, i.Status) {
				return nil, fmt.Errorf("%w: %s -> %s", ErrTransition, old.Status, i.Status)
			}
			old.Status = i.Status
		}
		old.Revision++
		return func() { x.Active[old.ID] = old }, nil
	case "archive":
		if !validText(e.BatchID) || len(e.IDs) == 0 {
			return nil, errors.New("批次 ID 和记录 ID 列表不能为空")
		}
		if _, ok := x.Batches[e.BatchID]; ok {
			return nil, ErrConflict
		}
		b := Batch{ID: e.BatchID}
		seen := map[string]bool{}
		for _, id := range e.IDs {
			if seen[id] {
				return nil, fmt.Errorf("%w: 重复 ID %q", ErrConflict, id)
			}
			v, ok := x.Active[id]
			if !ok {
				return nil, fmt.Errorf("%w: %q", ErrNotFound, id)
			}
			seen[id] = true
			b.Items = append(b.Items, v)
		}
		return func() {
			for _, v := range b.Items {
				delete(x.Active, v.ID)
			}
			x.Batches[b.ID] = b
		}, nil
	case "rollback":
		b, ok := x.Batches[e.BatchID]
		if !ok {
			return nil, fmt.Errorf("%w: 批次 %q", ErrNotFound, e.BatchID)
		}
		if b.RolledBack {
			return nil, fmt.Errorf("%w: 批次已回滚", ErrConflict)
		}
		for _, v := range b.Items {
			if _, ok := x.Active[v.ID]; ok {
				return nil, ErrConflict
			}
		}
		return func() {
			for _, v := range b.Items {
				x.Active[v.ID] = v
			}
			b.RolledBack = true
			x.Batches[b.ID] = b
		}, nil
	}
	return nil, fmt.Errorf("未知操作 %q", e.Op)
}

func (s *Store) Get(id string) (Item, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	i, ok := s.state.Active[id]
	if !ok {
		return Item{}, ErrNotFound
	}
	return i, nil
}

func (s *Store) List() []Item {
	s.mu.RLock()
	defer s.mu.RUnlock()
	out := make([]Item, 0, len(s.state.Active))
	for _, v := range s.state.Active {
		out = append(out, v)
	}
	slices.SortFunc(out, func(a, b Item) int { return strings.Compare(a.ID, b.ID) })
	return out
}

func (s *Store) Batch(id string) (Batch, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	b, ok := s.state.Batches[id]
	if !ok {
		return Batch{}, ErrNotFound
	}
	b.Items = slices.Clone(b.Items)
	return b, nil
}

func (s *Store) Create(id, domain, title string) error {
	return s.commit(event{Op: "create", Item: Item{ID: id, Domain: domain, Title: title, Status: "pending", Revision: 1}})
}

// Update leaves the domain or title unchanged when its argument is empty.
func (s *Store) Update(id, domain, title string) error {
	return s.commit(event{Op: "update", Item: Item{ID: id, Domain: domain, Title: title}})
}
func (s *Store) Transition(id, status string) error {
	return s.commit(event{Op: "transition", Item: Item{ID: id, Status: status}})
}
func (s *Store) Delete(id string) error {
	return s.commit(event{Op: "delete", Item: Item{ID: id}})
}
func (s *Store) Archive(batchID string, ids []string) error {
	return s.commit(event{Op: "archive", BatchID: batchID, IDs: slices.Clone(ids)})
}
func (s *Store) Rollback(batchID string) error {
	return s.commit(event{Op: "rollback", BatchID: batchID})
}
