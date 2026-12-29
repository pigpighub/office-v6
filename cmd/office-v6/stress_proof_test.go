package main

import (
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"os"
	"testing"

	"agi.local/office-v6/gateway"
)

// Reproduce the signed v1 wire order with a fresh test-only key. No factory
// key or external package is required for the default race run.
func signedProof(t *testing.T, root *os.Root, key ed25519.PrivateKey, id string) gateway.Registration {
	t.Helper()
	digest := func(b []byte) string { return fmt.Sprintf("%x", sha256.Sum256(b)) }
	encode := func(v any) []byte { b, err := json.Marshal(v); requireOK(t, err); return b }
	pages := gateway.Pages{Input: "/input", Run: "/run", Output: "/output"}
	mount := gateway.Mount{ID: id, Version: "1", Path: "/production/" + id, Pages: pages}
	files := map[string][]byte{"bin/test": []byte(id), "portal-mount.json": encode(mount)}
	hashes := map[string]string{}
	for path, data := range files {
		hashes[path] = digest(data)
	}
	meta := fmt.Sprintf(`{"schema_version":"aip-pkg/v1","app_id":%q,"name":%q,"version":"1","arch":"linux/amd64","entrypoint":"bin/test","service":null,"portal_mount":%s,"files":%s}`, id, id, encode(pages), encode(hashes))
	files["aip.json"] = []byte(meta)
	hashes["aip.json"] = digest(files["aip.json"])
	var gates []gateway.Gate
	for _, name := range []string{"W1_spec", "W3_build", "W3_review_1_2", "W3_review_3", "W4_test_green", "W5_pilot_verify"} {
		gates = append(gates, gateway.Gate{Name: name, Status: "pass"})
	}
	unsigned := fmt.Sprintf(`{"schema_version":"factory-stamp/v1","factory_id":"stress","factory_version":"1","run_id":"test","app_id":%q,"spec_sha256":%q,"artifact_hashes":%s,"pipeline_gates":%s,"issued_at":"2026-12-30T00:00:00Z","public_key_id":%q}`, id, digest([]byte(id)), encode(hashes), encode(gates), digest(key.Public().(ed25519.PublicKey)))
	signature := ed25519.Sign(key, []byte(unsigned))
	stamp := []byte(unsigned[:len(unsigned)-1] + `,"signature":` + string(encode(signature)) + "}")
	files["factory-stamp.json"] = stamp
	dir := "sys/proofs/" + id + "/" + digest(stamp) + "/"
	requireOK(t, root.MkdirAll(dir+"bin", 0700))
	for path, data := range files {
		requireOK(t, root.WriteFile(dir+path, data, 0600))
	}
	return gateway.Registration{ID: id, Digest: digest(stamp), Stamp: stamp}
}
