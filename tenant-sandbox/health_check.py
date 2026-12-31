"""Check the idle v0.7 sandbox on 4060 without starting a tenant run."""
from collections import defaultdict
import fcntl
from itertools import chain
import json
import os
import socket
import subprocess
import sys

from tenant_ctl import (BOOT, BOOT_HASH, DEFAULT_LIMITS, LABEL, SANDBOX, STATE, TOOL,
                        USERS, VERSION, checked, elapsed, now, registry, require, valid_name)

IMAGE = "office-tenant-sandbox:v0.8"
PROBE = "office.tenant-sandbox.health"


def docker(*args):
    return subprocess.run(["docker", *args], capture_output=True, text=True,
                          timeout=30, check=True).stdout.strip()


def daemon():
    version, cgroup = docker("info", "--format", "{{.ServerVersion}} {{.CgroupVersion}}").split()
    require(cgroup == "2", "Expected cgroup v2")
    return dict(server_version=version, cgroup=cgroup)


def sdk():
    checked(BOOT, BOOT_HASH)
    require(os.access(BOOT, os.X_OK), "SDK is not executable")
    # File modes on the host cannot establish that the bind mount is read-only.
    output = docker("run", "--rm", "--pull=never", "--label", PROBE + "=1",
                    "--network=none", "--read-only", "--cap-drop=ALL",
                    "--security-opt=no-new-privileges", "--user=41001:41001",
                    "--cpus=0.5", "--memory=256m", "--pids-limit=64",
                    "--mount", f"type=bind,src={BOOT},dst={TOOL},readonly",
                    "--entrypoint=/bin/sh", IMAGE, "-ec",
                    'test -x "$1"; sha256sum "$1"; cat /proc/self/mountinfo', "sh", TOOL)
    digest, *mounts = output.splitlines()
    require(digest.split() == [BOOT_HASH, TOOL], "Container SDK mismatch")
    flags = [m.split()[5].split(",") for m in mounts if m.split()[4] == TOOL]
    require(len(flags) == 1 and "ro" in flags[0], "SDK mount is not read-only")
    return dict(source=str(BOOT), destination=TOOL, sha256=BOOT_HASH, readonly=True)


def idle():
    # Docker combines multiple label filters with AND. Include legacy runs too.
    ids = set()
    for selector in ("label=" + SANDBOX + "=1", "label=" + LABEL,
                     "label=" + PROBE, "ancestor=" + IMAGE):
        ids.update(docker("ps", "-aq", "--filter", selector).splitlines())
    volumes = docker("volume", "ls", "-q", "--filter", "label=" + LABEL).splitlines()
    require(not ids and not volumes,
            f"Sandbox not idle: {len(ids)} containers, {len(volumes)} output volumes")
    return dict(containers=len(ids), output_volumes=len(volumes))


def events(path):
    if path.exists():
        with path.open(encoding="utf-8") as stream:
            yield from map(json.loads, stream)


def reconcile(name, rows):
    account = json.loads((STATE / name / "ledger.json").read_bytes())
    require(account["tenant"] == name and account["active_run"] is None,
            f"{name}: wrong tenant or unsettled run")
    limits = account["limits"]
    fields = ("runs", "settled_us", "imported_runs", "imported_us")
    require(limits.keys() == DEFAULT_LIMITS.keys() and all(
        type(v) is int and v >= 0 for v in [*limits.values(), *(account[k] for k in fields)]
    ), f"{name}: invalid limits or usage")

    # Before v0.2 the only timestamps were started/destroyed. These runs
    # contribute to both imported usage and total usage, exactly once.
    starts, settled = {}, set()
    legacy_runs = legacy_us = total_us = 0
    for row in rows:
        event, run = row["event"], row["run_id"]
        if event == "started":
            require(run and run not in starts, f"{name}: duplicate or missing run ID")
            starts[run] = row["time"] if "version" not in row else None
        elif event == "settled" or (event == "destroyed" and "version" not in row):
            require(run in starts and run not in settled, f"{name}: unmatched settlement")
            if event == "destroyed":
                require(starts[run] is not None, f"{name}: invalid legacy run")
                duration = elapsed(starts[run], row["time"])
                legacy_runs += 1
                legacy_us += duration
            else:
                require(starts[run] is None, f"{name}: unexpected legacy settlement")
                duration = row["duration_us"]
                require(type(duration) is int and duration >= 0, f"{name}: invalid duration")
                if "started_at" in row or "finished_at" in row:
                    require(elapsed(row["started_at"], row["finished_at"]) == duration,
                            f"{name}: Docker timestamps disagree")
            settled.add(run)
            total_us += duration
    require(starts.keys() == settled, f"{name}: unsettled events")
    totals = (len(settled), total_us, legacy_runs, legacy_us)
    require(tuple(account[k] for k in fields) == totals, f"{name}: ledger and history disagree")
    return dict(zip(fields, totals))


def ledgers():
    profiles = registry()
    require(isinstance(profiles, dict) and all(
        valid_name(n) and n not in USERS for n in profiles), "Invalid registry")
    names = set(profiles) | {n for n in USERS if (STATE / n).exists()}
    current = defaultdict(list)
    for row in events(STATE / "quota.jsonl"):
        name = row["tenant"]
        if name in USERS:
            names.add(name)
        # The log also contains retired tenants and earlier uses of the same ID.
        if name in names and row["time"] >= profiles.get(name, {}).get("created", ""):
            if row["event"] in ("started", "settled", "destroyed"):
                current[name].append(row)
    require(names and names == {p.parent.name for p in STATE.glob("*/ledger.json")},
            "Missing or unregistered ledger")
    result = {}
    for name in sorted(names):
        # Restored events keep the source tenant ID. Only this tenant's private
        # history belongs here, never the source's later quota.jsonl entries.
        history = events(STATE / name / "history.jsonl")
        result[name] = reconcile(name, chain(history, current[name]))
    return dict(tenants=result)


def check(operation):
    try:
        return dict(ok=True, **operation())
    except subprocess.SubprocessError as exc:
        return dict(ok=False, error=type(exc).__name__, returncode=getattr(exc, "returncode", None))
    except (OSError, RuntimeError, ValueError, KeyError, TypeError,
            AttributeError, OverflowError) as exc:
        return dict(ok=False, error=str(exc))


def main():
    checks = {}
    report = dict(version=VERSION, host=socket.gethostname(), started=now(), checks=checks)
    checks["docker"] = check(daemon)
    unavailable = dict(ok=False, error="Docker unavailable")
    checks["sdk"] = check(sdk) if checks["docker"]["ok"] else unavailable
    try:
        # Take one consistent snapshot after the SDK probe. Do not wait on live runs.
        with (STATE / "lock").open("rb") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            checks["idle"] = check(idle) if checks["docker"]["ok"] else unavailable
            checks["ledgers"] = check(ledgers)
    except OSError as exc:
        checks["lock"] = dict(ok=False, error=str(exc))
    code = int(any(not v["ok"] for v in checks.values()))
    report.update(finished=now(), result="FAIL" if code else "PASS", exit_code=code)
    print(json.dumps(report, indent=2))
    return code


if __name__ == "__main__":
    sys.exit(main())
