"""Reap expired office tenant containers on the local Docker engine."""
import argparse
from contextlib import ExitStack
import fcntl
import json
import os
import re
import subprocess
import sys
import time

from tenant_ctl import (LABEL, LIFETIME, QUOTA, SANDBOX, SECOND, STATE, VERSION,
                        docker, down, elapsed, ledger, now, record, require, valid_name)


def reap(cid):
    require(re.fullmatch("[0-9a-f]{64}", cid), "Expected full container ID")
    info = json.loads(docker("container", "inspect", cid))[0]
    labels = info["Config"]["Labels"] or {}
    require(info["Id"] == cid and labels.get(SANDBOX) == "1", "Sandbox label mismatch")
    state = info["State"]
    if state["Status"] not in ("running", "exited"):
        return "inactive"
    maximum = QUOTA["lifetime_seconds"] * SECOND
    limit = int(labels.get(LIFETIME, maximum))
    require(0 < limit <= maximum, "Invalid lifetime")
    age = elapsed(state["StartedAt"], now())
    if age <= limit:
        return "within_limit"
    name = info["Name"].removeprefix("/")
    run = labels.get(LABEL)
    details = dict(container=cid, started_at=state["StartedAt"], status=state["Status"],
                   age_us=age, lifetime_us=limit)
    with ExitStack() as locks:
        if run is not None:
            require(valid_name(name) and re.fullmatch("[0-9a-f]{32}", run), "Invalid run")
            lock = locks.enter_context((STATE / (name + ".lock")).open("a"))
            try:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError:
                return "busy"
            account = ledger(name)
            require(account["active_run"] in (None, run), "Different active run")
        # Pin both the immutable Docker ID and the start time. Never delete
        # by tenant name, even if a new run replaced the original candidate.
        current = json.loads(docker("container", "inspect", cid))[0]
        require(current["Id"] == cid and current["State"]["StartedAt"] == state["StartedAt"]
                and current["Config"]["Labels"] == labels and current["Name"] == info["Name"],
                "Container changed during scan")
        record(name, run, "reap_requested", **details)
        if run is None:
            docker("container", "rm", "--force", cid)
        else:
            down(account, run, expected_id=cid)
        record(name, run, "reaped", **details)
    return "reaped"


def scan():
    result = dict(version=VERSION, time=now(), reaped=[], skipped={}, errors={})
    with (STATE / "lock").open("a") as shared, (STATE / ".reaper.lock").open("a") as single:
        fcntl.flock(shared, fcntl.LOCK_SH)
        fcntl.flock(single, fcntl.LOCK_EX)
        ids = docker("ps", "-aq", "--no-trunc", "--filter", "label=" + SANDBOX + "=1")
        for cid in ids.splitlines():
            try:
                outcome = reap(cid)
                if outcome == "reaped":
                    result["reaped"].append(cid)
                else:
                    result["skipped"][cid] = outcome
            except (OSError, RuntimeError, ValueError, KeyError, subprocess.CalledProcessError) as exc:
                result["errors"][cid] = str(exc)
                record(None, None, "reap_failed", container=cid, error=str(exc))
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--version", action="version", version="tenant-sandbox v" + VERSION)
    parser.add_argument("--interval", type=int, help="repeat every N seconds (default: scan once)")
    args = parser.parse_args()
    if args.interval is not None and args.interval < 1:
        parser.error("--interval must be positive")
    os.umask(0o077)
    STATE.mkdir(parents=True, exist_ok=True)
    while True:
        try:
            result = scan()
        except (OSError, subprocess.CalledProcessError) as exc:
            result = dict(time=now(), errors={"scan": str(exc)})
        print(json.dumps(result), flush=True)
        if not args.interval:
            return int(bool(result["errors"]))
        time.sleep(args.interval)


if __name__ == "__main__":
    sys.exit(main())
