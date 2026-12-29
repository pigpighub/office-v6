// Package federation aggregates signed node heartbeats and read-only OfficeOS snapshots.
package federation

import (
	"bytes"
	"crypto/ed25519"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"regexp"
	"slices"
	"sync"
	"time"
)

type Role string

const (
	Main    Role = "main"
	Compute Role = "compute"
	Edge    Role = "edge"
	Backup  Role = "backup"
)

type Node struct {
	ID        string            `json:"id"`
	Name      string            `json:"name"`
	Role      Role              `json:"role"`
	PublicKey ed25519.PublicKey `json:"public_key"`
}

type Config struct {
	Nodes        []Node
	FactoryID    string
	StaleAfter   time.Duration
	ReplayWindow time.Duration
	QuotaFile    string
	HostlockFile string
	MaxSlots     int // fallback for a native hostlock.AcquireStats or CallStats record
}

type Slots struct {
	Used int `json:"used"`
	Max  int `json:"max"`
}

func (s Slots) valid() bool { return s.Used >= 0 && s.Max > 0 && s.Used <= s.Max }

type Heartbeat struct {
	NodeID             string `json:"node_id"`
	TimestampMS        int64  `json:"timestamp_ms"`
	DirectGatewayReady bool   `json:"direct_gateway_ready,omitempty"`
	Hostlock           *Slots `json:"hostlock,omitempty"`
}

type observation struct {
	Heartbeat
	received time.Time
}

type Engine struct {
	cfg    Config
	keys   map[string]ed25519.PublicKey
	now    func() time.Time
	mu     sync.RWMutex
	latest map[string]observation
}

var nodeID = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$`)

//go:embed nodes.example.json
var defaultRoster []byte

// Observe shows the built-in nodes and local snapshots without trusting any sender.
func Observe(cfg Config) (*Engine, error) {
	cfg.Nodes = nil
	if err := json.Unmarshal(defaultRoster, &cfg.Nodes); err != nil {
		return nil, err
	}
	return buildEngine(cfg, true)
}

// New preserves roster order and keeps its own copy of the trust configuration.
func New(cfg Config) (*Engine, error) {
	return buildEngine(cfg, false)
}

func buildEngine(cfg Config, readOnly bool) (*Engine, error) {
	if len(cfg.Nodes) == 0 || cfg.StaleAfter < 0 || cfg.ReplayWindow < 0 || cfg.MaxSlots < 0 {
		return nil, errors.New("invalid roster, duration or slot limit")
	}
	if cfg.StaleAfter == 0 {
		cfg.StaleAfter = 90 * time.Second
	}
	if cfg.ReplayWindow == 0 {
		cfg.ReplayWindow = 30 * time.Second
	}
	if cfg.MaxSlots == 0 {
		cfg.MaxSlots = 6
	}
	cfg.Nodes = slices.Clone(cfg.Nodes)
	keys := make(map[string]ed25519.PublicKey)
	seen := make(map[string]bool)
	for i, n := range cfg.Nodes {
		if _, duplicate := keys[n.ID]; !nodeID.MatchString(n.ID) || duplicate {
			return nil, fmt.Errorf("invalid or duplicate node ID %q", n.ID)
		}
		if !readOnly && (len(n.PublicKey) != ed25519.PublicKeySize || seen[string(n.PublicKey)]) {
			return nil, fmt.Errorf("invalid or duplicate public key for %q", n.ID)
		}
		switch n.Role {
		case Main, Compute, Edge, Backup:
		default:
			return nil, fmt.Errorf("invalid role for %q", n.ID)
		}
		if n.ID == cfg.FactoryID && n.Role != Compute {
			return nil, errors.New("factory must have compute role")
		}
		if n.Name == "" {
			cfg.Nodes[i].Name = n.ID
		}
		seen[string(n.PublicKey)] = true
		keys[n.ID] = slices.Clone(n.PublicKey)
		cfg.Nodes[i].PublicKey = nil
	}
	if _, ok := keys[cfg.FactoryID]; !ok && (cfg.FactoryID != "" || cfg.HostlockFile != "") {
		return nil, errors.New("factory node missing from roster")
	}
	if readOnly {
		clear(keys)
	}
	return &Engine{cfg: cfg, keys: keys, now: time.Now, latest: make(map[string]observation)}, nil
}

var (
	ErrMalformed    = errors.New("invalid heartbeat")
	ErrUnauthorized = errors.New("unrecognized node or invalid signature")
	ErrReplay       = errors.New("timestamp outside window or not increasing")
)

// Sign returns the exact JSON body and detached Ed25519 signature for a node.
func Sign(h Heartbeat, key ed25519.PrivateKey) ([]byte, []byte, error) {
	if len(key) != ed25519.PrivateKeySize {
		return nil, nil, errors.New("invalid private key length")
	}
	body, err := json.Marshal(h)
	if err != nil {
		return nil, nil, err
	}
	return body, ed25519.Sign(key, body), nil
}

// Accept verifies the unmodified request bytes. The timestamp check and update
// share a critical section so concurrent copies cannot both pass.
func (e *Engine) Accept(body, signature []byte) error {
	// Decode slot counts separately so an omitted "used" is not interpreted as zero.
	var wire struct {
		Heartbeat
		Counts *struct {
			Used *int `json:"used"`
			Max  int  `json:"max"`
		} `json:"hostlock"`
	}
	dec := json.NewDecoder(bytes.NewReader(body))
	dec.DisallowUnknownFields()
	if len(body) > maxHeartbeat || dec.Decode(&wire) != nil || dec.Decode(new(any)) != io.EOF {
		return ErrMalformed
	}
	h := wire.Heartbeat
	k, ok := e.keys[h.NodeID]
	if !ok || !ed25519.Verify(k, body, signature) {
		return ErrUnauthorized
	}
	if h.TimestampMS <= 0 || (h.NodeID != e.cfg.FactoryID && (h.DirectGatewayReady || wire.Counts != nil)) {
		return ErrMalformed
	}
	if c := wire.Counts; c != nil {
		if c.Used == nil {
			return ErrMalformed
		}
		h.Hostlock = &Slots{*c.Used, c.Max}
		if !h.Hostlock.valid() {
			return ErrMalformed
		}
	}
	e.mu.Lock()
	defer e.mu.Unlock()
	now := e.now().UTC()
	ts := time.UnixMilli(h.TimestampMS)
	if ts.Before(now.Add(-e.cfg.ReplayWindow)) || ts.After(now.Add(e.cfg.ReplayWindow)) || h.TimestampMS <= e.latest[h.NodeID].TimestampMS {
		return ErrReplay
	}
	e.latest[h.NodeID] = observation{h, now}
	return nil
}

type NodeStatus struct {
	ID       string     `json:"id"`
	Name     string     `json:"name"`
	Role     Role       `json:"role"`
	LastSeen *time.Time `json:"last_seen"`
	Stale    bool       `json:"stale"`
}

type Summary struct {
	AsOf               time.Time         `json:"as_of"`
	HeartbeatEnabled   bool              `json:"heartbeat_enabled"`
	Nodes              []NodeStatus      `json:"nodes"`
	StaleNodes         []string          `json:"stale_nodes"`
	EgressPercent      *float64          `json:"egress_percent"`
	Quota              *Quota            `json:"quota"`
	QuotaStale         bool              `json:"quota_stale"`
	FactoryName        string            `json:"factory_name,omitempty"`
	FactoryOnline      bool              `json:"factory_online"`
	FactorySlotsUsed   *int              `json:"factory_slots_used"`
	FactorySlotsMax    *int              `json:"factory_slots_max"`
	FactoryUpdatedAt   *time.Time        `json:"factory_updated_at"`
	FactoryStale       bool              `json:"factory_stale"`
	DirectGatewayReady bool              `json:"direct_gateway_ready"`
	Errors             map[string]string `json:"errors,omitempty"`
}

func (s *Summary) setSlots(slots Slots, at time.Time, stale bool) {
	s.FactorySlotsUsed = &slots.Used
	s.FactorySlotsMax = &slots.Max
	s.FactoryUpdatedAt = &at
	s.FactoryStale = stale
}

// Summary returns a detached snapshot. File I/O never blocks heartbeat updates.
func (e *Engine) Summary() Summary {
	s := Summary{StaleNodes: []string{}, QuotaStale: true, FactoryStale: true, Errors: map[string]string{}}
	s.HeartbeatEnabled = len(e.keys) != 0
	e.readSnapshots(&s)
	e.mu.RLock()
	defer e.mu.RUnlock()
	s.AsOf = e.now().UTC()
	if s.Quota != nil {
		s.QuotaStale = expired(s.AsOf, s.Quota.UpdatedAt, 10*time.Minute)
	}
	if s.FactoryUpdatedAt != nil {
		s.FactoryStale = expired(s.AsOf, *s.FactoryUpdatedAt, e.cfg.StaleAfter)
	}
	for _, n := range e.cfg.Nodes {
		state := NodeStatus{ID: n.ID, Name: n.Name, Role: n.Role, Stale: true}
		if n.ID == e.cfg.FactoryID {
			s.FactoryName = n.Name
		}
		if obs, ok := e.latest[n.ID]; ok {
			sent := time.UnixMilli(obs.TimestampMS).UTC()
			state.LastSeen = &sent
			// A fast node clock must not extend the time online after the last receipt.
			state.Stale = s.AsOf.Sub(sent) >= e.cfg.StaleAfter || s.AsOf.Sub(obs.received) >= e.cfg.StaleAfter
			if n.ID == e.cfg.FactoryID {
				s.FactoryOnline = !state.Stale
				s.DirectGatewayReady = !state.Stale && obs.DirectGatewayReady
				if e.cfg.HostlockFile == "" && obs.Hostlock != nil {
					s.setSlots(*obs.Hostlock, sent, state.Stale)
				}
			}
		}
		if state.Stale {
			s.StaleNodes = append(s.StaleNodes, n.ID)
		}
		s.Nodes = append(s.Nodes, state)
	}
	return s
}
