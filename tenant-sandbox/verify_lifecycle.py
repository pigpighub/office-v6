"""Exercise the three real tenant accounts on the 4060 loopback API."""
from concurrent.futures import ThreadPoolExecutor
from contextlib import ExitStack
import fcntl
import hashlib
from http.client import HTTPConnection
import itertools
import json
import os
from pathlib import Path
import secrets
import signal
import socket
import subprocess
import sys
import threading

from tenant_ctl import (BOOT_HASH, HERE, LABEL, STATE, USERS, VERSION, docker,
                        elapsed, now, require, volume)


def inventory():
    label = "label=" + LABEL
    processes = []
    for path in Path("/proc").glob("[0-9]*/cmdline"):
        try:
            argv = path.read_bytes().split(b"\0")
        except (FileNotFoundError, PermissionError, ProcessLookupError):
            continue
        if any(Path(os.fsdecode(arg)).name in {"tenant_api.py", "tenant_ctl.py"}
               for arg in argv[:4]):
            processes.append(int(path.parent.name))
    return dict(containers=docker("ps", "-aq", "--filter", label).splitlines(),
                volumes=docker("volume", "ls", "-q", "--filter", label).splitlines(),
                run_directories=[str(p) for n in USERS for p in (STATE / n).glob("*") if p.is_dir()],
                processes=processes)


def control(name, **limits):
    cmd = [sys.executable, "-B", str(HERE / "tenant_ctl.py"), "limit" if limits else "bill", name]
    for key, value in limits.items():
        cmd.extend(["--" + key.replace("_", "-"), str(value)])
    return json.loads(subprocess.check_output(cmd))


def request(port, tokens, action, caller=None, tenant=None):
    method = "POST" if action == "run-inspect" else "GET"
    path = f"/tenants/{tenant}/{action}" if tenant else "/health"
    headers = {"Authorization": "Bearer " + tokens[caller]} if caller else {}
    conn = HTTPConnection("127.0.0.1", port, timeout=120)
    try:
        start = now()
        conn.request(method, path, headers=headers)
        response = conn.getresponse()
        body = json.loads(response.read())
        return dict(method=method, path=path, caller=caller, started=start,
                    finished=now(), status=response.status, body=body)
    finally:
        conn.close()


def wave(call, copies):
    group = list(USERS) * copies
    barrier = threading.Barrier(len(group), timeout=10)

    def run(name):
        barrier.wait()
        return call("run-inspect", name, name)

    with ThreadPoolExecutor(len(group)) as pool:
        return list(pool.map(run, group))


def check_wave(rows, initial, number, events):
    settled, inspected = [], []
    for name in USERS:
        own = [r for r in rows if r["caller"] == name]
        require(sorted(r["status"] for r in own) == ([200, 429] if number == 1 else [200]), own)
        body = next(r["body"] for r in own if r["status"] == 200)
        bill = body["bill"]
        require(body["tenant"] == bill["tenant"] == name and bill["active_run"] is None
                and bill["runs"] == initial[name]["runs"] + number, bill)
        if number == 1:
            denied = next(r["body"] for r in own if r["status"] == 429)
            require(denied["exit_code"] == 4 and denied["reason"] == "max_runs"
                    and denied["bill"] == bill and bill["remaining_runs"] == 0, denied)
        run = [e for e in events if e["run_id"] == body["run_id"]]
        require([e["event"] for e in run] == ["started", "inspect", "settled", "destroyed"]
                and all(e["tenant"] == name for e in run), run)
        manifest = body["inspect"]
        require(manifest["schema_version"] == "aip-inspect/v1" and manifest["id"] == "agent-maker"
                and len(manifest["stations"]) == 3
                and manifest["manifest_sha256"] == run[1]["manifest_sha256"], "Bad manifest")
        inspected.append(run[1])
        settled.append(run[2])
    overlap = elapsed(max(e["started_at"] for e in settled), min(e["finished_at"] for e in settled))
    require(overlap > 0, "No simultaneous Docker lifetimes")
    start, end = max(e["exec_started"] for e in inspected), min(e["exec_finished"] for e in inspected)
    return dict(container_overlap_us=overlap, docker_exec_overlap_us=elapsed(start, end) if start < end else 0)


def exercise(report, call):
    initial = report["initial_bills"]
    health = report["health"] = call("health")
    require(health["status"] == 200 and health["body"] == dict(status="ok", version=VERSION), health)
    cross = report["cross_tenant"] = []
    for caller, target in itertools.permutations(USERS, 2):
        for action in ("quota", "bill", "run-inspect"):
            row = call(action, caller, target)
            require(row["status"] == 403 and row["body"] == {"error": "Forbidden"}, row)
            cross.append(row)
    for name, bill in initial.items():
        row = call("bill", name, name)
        require(row["status"] == 200 and row["body"] == bill, row)

    # Compete for one remaining start per tenant. Always restore the original
    # caps after all workers have drained, even if a response is invalid.
    with ExitStack() as restore:
        for name, bill in initial.items():
            restore.callback(control, name, **bill["limits"])
            control(name, max_runs=bill["runs"] + 1)
        report["last_slot"] = wave(call, 2)
        seconds = {}
        for name in USERS:
            seconds[name] = control(name, max_runs=initial[name]["limits"]["max_runs"], max_seconds=0)
        report["seconds_denied"] = wave(call, 1)
        for row in report["seconds_denied"]:
            body = row["body"]
            require(row["status"] == 429 and body["exit_code"] == 4 and body["reason"] == "max_seconds"
                    and body["bill"] == seconds[row["caller"]], row)

    report["after_restore"] = wave(call, 1)
    report["final_bills"] = {}
    report["final_quota"] = {}
    for name in USERS:
        row = call("bill", name, name)
        bill = row["body"]
        require(row["status"] == 200 and bill == control(name)
                and bill["limits"] == initial[name]["limits"] and bill["active_run"] is None, row)
        report["final_bills"][name] = bill
        row = call("quota", name, name)
        require(row["status"] == 200 and row["body"] == {k: bill[k] for k in (
            "tenant", "limits", "runs", "total_seconds", "remaining_runs", "remaining_seconds")}, row)
        report["final_quota"][name] = row["body"]


def main():
    os.umask(0o077)
    signal.signal(signal.SIGTERM, signal.default_int_handler)
    host = socket.gethostname()
    require(host == "office-4060" and docker("info", "--format", "{{.Name}}") == host, "Use 4060")
    STATE.mkdir(parents=True, exist_ok=True)
    with (STATE / "lifecycle.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        run_lifecycle(host)


def run_lifecycle(host):
    files = ["tenant_api.py", "tenant_ctl.py", "verify_lifecycle.py", "Dockerfile", "README.md"]
    report = dict(version=VERSION, host=host, started=now(), compiler_sha256=BOOT_HASH,
                  files_sha256={f: hashlib.sha256((HERE / f).read_bytes()).hexdigest() for f in files},
                  initial_resources=inventory())
    require(not any(report["initial_resources"].values()), report["initial_resources"])
    names = docker("ps", "-a", "--format", "{{.Names}}").splitlines()
    volumes = docker("volume", "ls", "-q").splitlines()
    for name in USERS:
        require(name not in names and volume(name) not in volumes, f"Resource in use: {name}")
    initial = report["initial_bills"] = {n: control(n) for n in USERS}
    for bill in initial.values():
        require(not bill["active_run"] and bill["remaining_runs"] >= 2
                and bill["remaining_seconds"] >= 10, bill)
    log = STATE / "quota.jsonl"
    offset = log.stat().st_size if log.exists() else 0
    tokens = {n: secrets.token_urlsafe(32) for n in USERS}
    env = {n.upper().replace("-", "_") + "_TOKEN": v for n, v in tokens.items()}
    api = subprocess.Popen([sys.executable, "-B", str(HERE / "tenant_api.py"), "--port", "0"],
                           env={**os.environ, **env}, stdout=subprocess.PIPE, start_new_session=True)
    try:
        address = json.loads(api.stdout.readline())
        require(address["host"] == "127.0.0.1" and address["version"] == VERSION, address)
        report["api"] = dict(address, pid=api.pid)
        port = address["port"]
        exercise(report, lambda *args: request(port, tokens, *args))
    finally:
        api.terminate()
        api.wait()
    with log.open("rb") as stream:
        stream.seek(offset)
        events = [json.loads(line) for line in stream]
    report["events"] = events
    cleanup = report["cleanup"] = inventory()
    pids = {api.pid} | {e["pid"] for e in events} | {e["container_pid"] for e in events if "container_pid" in e}
    cleanup["recorded_pids_remaining"] = sorted(p for p in pids if Path(f"/proc/{p}").exists())
    with socket.socket() as probe:
        cleanup["listener_remaining"] = probe.connect_ex(("127.0.0.1", port)) == 0
    require(api.returncode == 0 and not any(cleanup.values()), cleanup)
    report["api"]["exit_code"] = api.returncode
    report["overlap"] = {key: check_wave(report[key], initial, i, events)
                         for i, key in enumerate(("last_slot", "after_restore"), 1)}
    require(len({e["run_id"] for e in events if e["event"] == "started"}) == 2 * len(USERS),
            "Unexpected number of runs")
    for name, final in report["final_bills"].items():
        own = [e for e in events if e["tenant"] == name]
        require([e["reason"] for e in own if e["event"] == "denied"] == ["max_runs", "max_seconds"],
                "Unexpected denial history")
        settled = [e for e in own if e["event"] == "settled"]
        require(len(settled) == 2 and all(e["duration_us"] == elapsed(e["started_at"], e["finished_at"])
                                         for e in settled), name)
        require(final["settled_us"] == initial[name]["settled_us"] + sum(e["duration_us"] for e in settled)
                and final["runs"] == initial[name]["runs"] + 2
                and final["remaining_runs"] == initial[name]["remaining_runs"] - 2, final)
    report.update(finished=now(), result="PASS")
    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
