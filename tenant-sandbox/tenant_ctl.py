"""Manage tenants and inspect AIPs on the local 4060 Docker engine."""
import argparse
from contextlib import ExitStack
from datetime import datetime, timezone
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import socket
import subprocess
import sys

import tenant_backup as backup
from tenant_backup import require

VERSION = "0.7.0"
SECOND = 1_000_000
DEFAULT_LIMITS = {"max_runs": 100, "max_seconds": 36000}
HERE = Path(__file__).resolve().parent
STATE = Path.home() / ".local/state/office-tenant-sandbox"
WORK = Path("/srv/office/workspaces")
BOOT = WORK / "agi-factory/bin/aipboot-v0.8"
BOOT_HASH = "d560b5a727e9c4455305dfac4ce88707c7fc4ecf7122b665eff893895465b3f5"
EXAMPLE = WORK / "agi-factory-v2/agent-maker"
# Only the four inputs identical to the public v0.8 SDK are admitted.
FILES = {
    "aip.yaml": "5b09db9bc34239bb284d5f4e7788aabe319c571bb751250e5b98c0ff41a0b2dc",
    "stations/author/AGENTS.md": "d55c5a06bd6b75758250774f308f57a47be3301c4037a308bbe186552e5e278e",
    "stations/qa/AGENTS.md": "66fef5ea226c465afbb3de2bc44d1440abd9522e803b25b866cb87b01209407e",
    "stations/spot-check/AGENTS.md": "223637a96817125eaad2f326b29c27381b643e7252f5f319d8b277028562a914",
}
SKILL = "skills/doc-check/SKILL.md"
SKILL_HASH = "a790e3688d2da36a5c9f62442a5e31fda54978fb83cb6e676416940d374beca9"
USERS = {"tenant-a": 41001, "tenant-b": 41002, "tenant-c": 41003}
REGISTRY = STATE / "tenants.json"
OWNER = "office.tenant-sandbox.owner"
SANDBOX = "office.tenant.sandbox"
LIFETIME = "office.tenant-sandbox.lifetime-us"
LABEL = "office.tenant-sandbox.run"
QUOTA = dict(cpu_millis=500, memory_mib=256, pids=64, output_mib=64, tmp_mib=16,
             lifetime_seconds=1800)
TOOL = "/usr/local/bin/aipboot-v0.8"


def docker(*args, data=None):
    return subprocess.check_output(["docker", *args], input=data, text=True).strip()


def now():
    return datetime.now(timezone.utc).isoformat()


def checked(path, digest):
    require(path.resolve(strict=True) == path and path.is_file(), str(path))
    data = path.read_bytes()
    require(hashlib.sha256(data).hexdigest() == digest, f"Unexpected SHA-256: {path}")
    return data


def record(name, run, event, **fields):
    with (STATE / "quota.jsonl").open("a") as log:
        fcntl.flock(log, fcntl.LOCK_EX)
        print(json.dumps(dict(time=now(), version=VERSION, tenant=name, run_id=run, event=event,
                              quota=QUOTA, pid=os.getpid(), **fields)), file=log, flush=True)


def elapsed(start, finish):
    delta = datetime.fromisoformat(finish.replace("Z", "+00:00")) - datetime.fromisoformat(
        start.replace("Z", "+00:00"))
    micros = delta // datetime.resolution
    require(micros >= 0, "Invalid run timestamps")
    return micros


def write_json(path, data):
    tmp = path.with_suffix(".tmp")
    with tmp.open("w") as stream:
        json.dump(data, stream, indent=2)
        stream.flush()
        os.fsync(stream.fileno())
    tmp.replace(path)


def save(account):
    path = STATE / account["tenant"] / "ledger.json"
    path.parent.mkdir(exist_ok=True)
    write_json(path, account)


def registry():
    try:
        return json.loads(REGISTRY.read_bytes())
    except FileNotFoundError:
        return {}


def fingerprint(token):
    return hashlib.sha256(token.encode("ascii")).hexdigest()


def workspace(name):
    return "office-aip-" + name


def check_workspace(name, profile):
    info = json.loads(docker("volume", "inspect", workspace(name)))[0]
    require(info["Labels"].get(OWNER) == profile["owner"] and info["Driver"] == "local"
            and info["Options"] == dict(type="none", o="bind",
                                        device=str(STATE / name / "workspace")),
            "Workspace ownership mismatch")


def issue(name, tenants):
    token = secrets.token_urlsafe(32)
    tenants[name]["digest"] = fingerprint(token)
    write_json(REGISTRY, tenants)
    return dict(tenant=name, token=token, uid=tenants[name]["uid"], workspace=workspace(name))


def create(name, tenants, limits, populate=None, source_uid=None):
    folder = STATE / name
    require(name not in tenants and not folder.exists(), "Tenant already exists")
    require(workspace(name) not in docker("volume", "ls", "-q").splitlines(),
            "Workspace already exists")
    uid = max([*USERS.values(), *(v["uid"] for v in tenants.values())]) + 1
    if uid == source_uid:
        uid += 1
    profile = tenants[name] = dict(uid=uid, owner=secrets.token_hex(16), created=now())
    folder.mkdir()
    with ExitStack() as rollback:
        rollback.callback(shutil.rmtree, folder)
        root = folder / "workspace"
        root.mkdir()
        if populate:
            populate(folder)
        else:
            save(dict(tenant=name, limits=limits, runs=0, settled_us=0, imported_runs=0,
                      imported_us=0, active_run=None))
        docker("volume", "create", "--label", OWNER + "=" + profile["owner"],
               "-o", "type=none", "-o", "o=bind", "-o", "device=" + str(root), workspace(name))
        check_workspace(name, profile)
        rollback.callback(docker, "volume", "rm", workspace(name))
        credentials = issue(name, tenants)
        rollback.pop_all()
    return credentials


def history(name, profile, fd):
    try:
        events = bytearray(backup.read_file(fd, "history.jsonl"))
    except FileNotFoundError:
        events = bytearray()
    with os.fdopen(os.open(STATE / "quota.jsonl", os.O_RDONLY | os.O_CREAT | os.O_NOFOLLOW,
                           0o600), "rb") as log:
        fcntl.flock(log, fcntl.LOCK_SH)
        for line in log:
            row = json.loads(line)
            if row["tenant"] == name and row["time"] >= profile.get("created", ""):
                events.extend(line)
                require(len(events) <= backup.MAX_ARCHIVE, "History too large")
    return bytes(events)


def export_tenant(name, profile, path):
    check_workspace(name, profile)
    require(resources(name) == ("", False), "Use down before export")
    folder = STATE / name
    config = dict(format="office-tenant/v1", tenant=name, uid=profile["uid"])
    with backup.directory(folder) as fd:
        entries = {"config.json": json.dumps(config).encode(),
                   "ledger.json": backup.read_file(fd, "ledger.json"),
                   "history.jsonl": history(name, profile, fd)}
        account = json.loads(entries["ledger.json"])
        require(account["tenant"] == name and account["active_run"] is None, "Unsettled ledger")
        try:
            entries["catalog.json"] = backup.read_file(fd, "catalog.json")
        except FileNotFoundError:
            pass
    with backup.directory(folder / "workspace") as fd:
        revisions = os.listdir(fd)
    if "catalog.json" in entries:
        rev = json.loads(entries["catalog.json"])["revision"]
        require(re.fullmatch("[0-9a-f]{32}", rev) and revisions == [rev], "Unexpected revision")
        for key, value in backup.read_aip(folder / "workspace" / rev).items():
            entries["workspace/" + key] = value
    else:
        require(not revisions, "Missing catalog")
    digest = backup.pack(path, entries, STATE.stat())
    print(json.dumps(dict(tenant=name, archive=path, sha256=digest, files=len(entries))))


def restore_tenant(name, tenants, path):
    entries, digest = backup.unpack(path, STATE.stat())
    config = json.loads(entries.pop("config.json"))
    original = config["tenant"]
    require(config["format"] == "office-tenant/v1" and valid_name(original)
            and original not in USERS and original != name and type(config["uid"]) is int,
            "Expected a different source tenant")
    account = json.loads(entries.pop("ledger.json"))
    counters = {"runs", "settled_us", "imported_runs", "imported_us"}
    require(set(account) == counters | {"tenant", "limits", "active_run"}
            and account["tenant"] == original and account["active_run"] is None
            and set(account["limits"]) == set(DEFAULT_LIMITS)
            and all(type(v) is int and v >= 0 for v in
                    [*(account[k] for k in counters), *account["limits"].values()])
            and account["runs"] >= account["imported_runs"]
            and account["settled_us"] >= account["imported_us"], "Invalid ledger")
    account["tenant"] = name
    events = entries.pop("history.jsonl")
    for line in events.splitlines():
        require(isinstance(json.loads(line), dict), "Invalid history")
    catalog_data = None
    if "catalog.json" in entries:
        catalog_data = json.loads(entries.pop("catalog.json"))
        require(re.fullmatch("[0-9a-f]{32}", catalog_data["revision"]), "Invalid revision")
        parse_manifest(name, json.dumps(catalog_data["inspect"]))
    require(not entries or (catalog_data and all(k.startswith("workspace/") for k in entries)),
            "Unexpected archive member")
    require(resources(name) == ("", False), "Tenant resources already exist")

    def populate(folder):
        save(account)
        (folder / "history.jsonl").write_bytes(events)
        if catalog_data:
            backup.write_aip(folder / "workspace" / catalog_data["revision"],
                             {k.removeprefix("workspace/"): v for k, v in entries.items()})
            write_json(folder / "catalog.json", catalog_data)

    credentials = create(name, tenants, account["limits"], populate, config["uid"])
    print(json.dumps(dict(**credentials, sha256=digest, source=original)))


def valid_name(name):
    return (isinstance(name, str) and re.fullmatch("[a-z][a-z0-9-]{0,62}", name)
            and name not in ("lock", "lifecycle"))


def published(name):
    path = STATE / name / "catalog.json"
    if not path.exists():
        print("Register an AIP first", file=sys.stderr)
        raise SystemExit(5)
    data = json.loads(path.read_bytes())
    require(re.fullmatch("[0-9a-f]{32}", data["revision"]), "Invalid workspace revision")
    return data


def ledger(name):
    path = STATE / name / "ledger.json"
    if path.exists():
        account = json.loads(path.read_text())
        require(account["tenant"] == name, "Ledger tenant mismatch")
        return account
    require(name in USERS, "Restore missing ledger")
    # Import only paired pre-v0.2 events. A missing current ledger must not reset usage.
    starts = {}
    runs = micros = 0
    log = STATE / "quota.jsonl"
    if log.exists():
        with log.open() as stream:
            fcntl.flock(stream, fcntl.LOCK_SH)
            for row in map(json.loads, stream):
                if row["tenant"] != name:
                    continue
                require("version" not in row, f"Restore missing ledger for {name}")
                run = row["run_id"]
                if row["event"] == "started":
                    starts[run] = row["time"]
                elif row["event"] == "destroyed" and run in starts:
                    micros += elapsed(starts.pop(run), row["time"])
                    runs += 1
    require(not starts, f"Unsettled legacy runs for {name}")
    account = dict(tenant=name, limits=DEFAULT_LIMITS.copy(), runs=runs, settled_us=micros,
                   imported_runs=runs, imported_us=micros, active_run=None)
    save(account)
    return account


def runtime(info):
    state = info["State"]
    return elapsed(state["StartedAt"], now() if state["Running"] else state["FinishedAt"])


def bill(account):
    usage = account["settled_us"]
    if account["active_run"]:
        run, info = active(account["tenant"])
        require(run == account["active_run"], "Ledger run mismatch")
        usage += runtime(info)
    limits = account["limits"]
    return dict(version=VERSION, **account, total_seconds=usage / SECOND,
                remaining_runs=max(0, limits["max_runs"] - account["runs"]),
                remaining_seconds=max(0, limits["max_seconds"] * SECOND - usage) / SECOND)


def admit(account):
    usage = bill(account)
    for field in ("runs", "seconds"):
        if not usage["remaining_" + field]:
            reason = "max_" + field
            record(account["tenant"], None, "denied", reason=reason, bill=usage)
            print(json.dumps(dict(error="Tenant quota exceeded", reason=reason, bill=usage)),
                  file=sys.stderr)
            raise SystemExit(4)
    require(not account["active_run"], "Run already exists; use down first")
    return min(usage["remaining_seconds"], QUOTA["lifetime_seconds"])


def volume(name):
    return f"office-sandbox-{name}"


def resources(name, run=None):
    label = LABEL + ("=" + run if run else "")
    ids = docker("ps", "-aq", "--no-trunc", "--filter", "label=" + label,
                 "--filter", f"name=^/{name}$")
    vols = docker("volume", "ls", "-q", "--filter", "label=" + label).splitlines()
    return ids, volume(name) in vols


def down(account, run, expected_id=None):
    name = account["tenant"]
    ids, has_volume = resources(name, run)
    if expected_id:
        require(ids == expected_id and has_volume, "Reaper ownership changed")
    if ids:
        # Read Docker's final timestamps before removing the container. A retry
        # after a failed remove must never settle the same run twice.
        if account["active_run"] == run:
            if not expected_id or json.loads(docker("inspect", ids))[0]["State"]["Running"]:
                docker("stop", "--time", "0", ids)
            info = json.loads(docker("inspect", ids))[0]
            require(not info["State"]["Running"], "Container still running")
            duration = runtime(info)
            account["settled_us"] += duration
            account["active_run"] = None
            save(account)
            record(name, run, "settled", duration_us=duration,
                   started_at=info["State"]["StartedAt"], finished_at=info["State"]["FinishedAt"])
        docker("rm", "-f", ids)
    if has_volume:
        docker("volume", "rm", volume(name))
    require(resources(name, run) == ("", False), f"Cleanup failed: {name}")
    path = STATE / name / run
    if path.exists():
        require(path.resolve() == path, "Unexpected run directory")
        shutil.rmtree(path)
    record(name, run, "destroyed")


def active(name):
    cid, mounted = resources(name)
    require(cid and mounted, f"No managed container and volume for {name}")
    info = json.loads(docker("inspect", cid))[0]
    run = info["Config"]["Labels"][LABEL]
    require(len(run) == 32 and all(c in "0123456789abcdef" for c in run), "Invalid run")
    require(resources(name, run) == (cid, True), "Mismatched volume")
    return run, info


def materialize(name, root):
    """Use the same pinned inputs for read-only discovery and container runs."""
    require(root.resolve() == root, "Unexpected run directory")
    inputs = {f: checked(EXAMPLE / f, digest) for f, digest in FILES.items()}
    skill = checked(HERE / "doc-check.md", SKILL_HASH)
    inputs[SKILL] = skill.replace(b"{{tenant}}", name.encode())
    for file, data in inputs.items():
        dest = root / file
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
        dest.chmod(0o444)
    for folder, _, _ in os.walk(root):
        os.chmod(folder, 0o755)


def catalog(name):
    if name not in USERS:
        return published(name)["inspect"]
    checked(BOOT, BOOT_HASH)
    # AIP Boot includes the absolute input path in node configuration digests.
    # Keep the preview path stable under the same lock as container runs.
    folder = STATE / name / "catalog"
    folder.mkdir()
    try:
        materialize(name, folder)
        raw = subprocess.check_output([BOOT, "inspect", folder])
        return parse_manifest(name, raw)
    finally:
        shutil.rmtree(folder)


def up(account, image, run, lifetime, profile=None, revision=None):
    name = account["tenant"]
    label = f"{LABEL}={run}"
    if profile:
        check_workspace(name, profile)
        uid = profile["uid"]
        source = workspace(name)
        mount = f"type=volume,src={source},volume-subpath={revision},volume-nocopy"
    else:
        uid = USERS[name]
        root = STATE / name / run
        root.mkdir(parents=True)
        materialize(name, root)
        source = str(root)
        mount = f"type=bind,src={source}"
    q = QUOTA
    # Docker can silently reuse an existing named volume. Never adopt one.
    require(volume(name) not in docker("volume", "ls", "-q").splitlines(), "Volume exists")
    require(name not in docker("ps", "-a", "--format", "{{.Names}}").splitlines(), "Name exists")
    docker("volume", "create", "--label", label, "-o", "type=tmpfs", "-o", "device=tmpfs",
           "-o", f"o=size={q['output_mib']}m,uid={uid},gid={uid},mode=0700,noexec,nosuid,nodev",
           volume(name))
    require(resources(name, run) == ("", True), "Volume ownership mismatch")
    cid = docker("run", "-d", "--name", name, "--label", label, "--user", f"{uid}:{uid}",
                 "--label", SANDBOX + "=1", "--label", f"{LIFETIME}={round(lifetime * SECOND)}",
                 "--network=none", "--read-only", "--cap-drop=ALL", "--security-opt=no-new-privileges",
                 "--cpus", str(q["cpu_millis"] / 1000), "--memory", f"{q['memory_mib']}m",
                 "--memory-swap", f"{q['memory_mib']}m", "--pids-limit", str(q["pids"]),
                 "--tmpfs", f"/tmp:rw,noexec,nosuid,nodev,size={q['tmp_mib']}m",
                 "--mount", f"type=bind,src={BOOT},dst={TOOL},readonly",
                 "--mount", mount + ",dst=/app/aip,readonly",
                 "--mount", f"type=volume,src={volume(name)},dst=/output,volume-nocopy",
                 image, "sleep", f"{lifetime:.6f}")
    account["runs"] += 1
    account["active_run"] = run
    save(account)
    _, info = active(name)
    mounts = {m["Destination"]: (m.get("Name", m["Source"]), m["RW"]) for m in info["Mounts"]}
    require(mounts == {TOOL: (str(BOOT), False), "/app/aip": (source, False),
                       "/output": (volume(name), True)}, "Unexpected mount")
    require(docker("exec", cid, "sha256sum", TOOL).split()[0] == BOOT_HASH, "Compiler changed")
    cfg = info["HostConfig"]
    require(cfg["ReadonlyRootfs"] and cfg["NetworkMode"] == "none" and not cfg["Privileged"]
            and cfg["CapDrop"] == ["ALL"], "Unexpected container settings")
    cpu, memory, pids = docker("exec", cid, "cat", "/sys/fs/cgroup/cpu.max",
                               "/sys/fs/cgroup/memory.max", "/sys/fs/cgroup/pids.max").splitlines()
    budget, period = map(int, cpu.split())
    require(budget * 1000 == q["cpu_millis"] * period and int(memory) == q["memory_mib"] << 20
            and int(pids) == q["pids"], "cgroup limits not effective")
    limits = {"cpu.max": cpu, "memory.max": memory, "pids.max": pids}
    record(name, run, "started", container=cid, container_pid=info["State"]["Pid"],
           input_source=source, revision=revision, uid=uid,
           image=image, cgroup=limits,
           lifetime_seconds=lifetime, limits=account["limits"])
    return dict(tenant=name, run_id=run, container=cid, uid=uid, cgroup=limits,
                lifetime_seconds=lifetime,
                readonly=[TOOL, "/app/aip"], network=cfg["NetworkMode"],
                root_readonly=cfg["ReadonlyRootfs"], output_volume=volume(name))


def parse_manifest(name, raw):
    pack = json.loads(raw)
    require(pack["schema_version"] == "aip-inspect/v1" and pack["id"] and pack["stations"]
            and re.fullmatch("[0-9a-f]{64}", pack["manifest_sha256"]), "Invalid AIP manifest")
    if name not in USERS:
        return pack
    require(pack["id"] == "agent-maker"
            and len(pack["stations"]) == 3 and len(pack["skills"]) == 1
            and pack["skills"][0]["path"] == SKILL and name in pack["skills"][0]["content"],
            "Unexpected inspect result")
    return pack


def inspect(name):
    run, info = active(name)
    started = now()
    raw = docker("exec", info["Id"], "aipboot-v0.8", "inspect", "/app/aip")
    finished = now()
    pack = parse_manifest(name, raw)
    record(name, run, "inspect", manifest_sha256=pack["manifest_sha256"],
           exec_started=started, exec_finished=finished)
    return pack


def verify(rows):
    markers = {name: secrets.token_hex(16) for name in USERS}
    for row in rows:
        name = row["tenant"]
        docker("exec", row["container"], "sh", "-ec",
               'echo "$1" > /output/owner; echo "$1" > "/output/$1"', "sh", markers[name])
    for row in rows:
        name = row["tenant"]
        peers = [value for key, value in markers.items() if key != name]
        pack = inspect(name)
        preview = catalog(name)
        require(all(pack[k] == preview[k] for k in ("entry", "stations", "skills"))
                and pack["revision"]["Graphs"]["main"]["Edges"]
                == preview["revision"]["Graphs"]["main"]["Edges"],
                "Container differs from tenant catalog")
        row["inspect"] = {k: pack[k] for k in ("schema_version", "id", "manifest_sha256")}
        row["inspect"]["stations"] = [s["stage_id"] for s in pack["stations"]]
        docker("exec", row["container"], "sh", "-ec", """
            test "$(id -u)" = "$2"
            test "$(cat /output/owner)" = "$1"
            test "$(cat /output/$1)" = "$1"
            shift 2
            for peer do test ! -e "/output/$peer"; done
            test ! -e /var/run/docker.sock
            test ! -e /srv/office
            test ! -e /var/lib/docker
            test ! -w /app/aip/aip.yaml
            test ! -w /usr/local/bin/aipboot-v0.8
        """, "sh", markers[name], str(row["uid"]), *peers)
        row.update(own_marker=markers[name], peer_markers_absent=peers,
                   same_path_owner_verified=True, docker_socket_absent=True)
    require(len({row["inspect"]["manifest_sha256"] for row in rows}) == len(rows),
            "Expected a distinct manifest for each tenant")


def revoke(name, tenants):
    tenants[name]["digest"] = None
    write_json(REGISTRY, tenants)
    account = ledger(name)
    if account["active_run"]:
        down(account, account["active_run"])
    require(resources(name) == ("", False), "Unsettled resources")
    print(json.dumps(dict(tenant=name, revoked=True, bill=bill(account))))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--version", action="version", version="tenant-sandbox v" + VERSION)
    admin = ("tenant-create", "token-rotate", "tenant-revoke", "tenant-register-aip",
             "tenant-export", "tenant-restore")
    parser.add_argument("action", choices=["up", "inspect", "run-inspect", "catalog", "down",
                                           "verify", "bill", "limit", *admin])
    parser.add_argument("tenant", nargs="?")
    parser.add_argument("directory", nargs="?")
    parser.add_argument("--max-runs", type=int)
    parser.add_argument("--max-seconds", type=int)
    parser.add_argument("--out")
    parser.add_argument("--as", dest="target")
    args = parser.parse_args()
    restore = args.action == "tenant-restore"
    if (restore != (args.target is not None)
            or (args.action == "tenant-export") != (args.out is not None)):
        parser.error("tenant-export requires --out; tenant-restore requires --as")
    name = args.target if restore else args.tenant
    if (args.action == "verify") != (args.tenant is None):
        parser.error("verify takes no tenant; all other commands require a tenant")
    if name is not None and not valid_name(name):
        parser.error("invalid tenant ID")
    if args.action in admin and name in USERS:
        parser.error("reserved example tenant")
    register = args.action == "tenant-register-aip"
    if register != (args.directory is not None):
        parser.error("only tenant-register-aip requires a directory")
    changes = {k: v for k, v in vars(args).items() if k in DEFAULT_LIMITS and v is not None}
    if ((args.action in ("limit", "tenant-create")) != bool(changes)
            or any(v < 0 for v in changes.values())
            or (args.action == "tenant-create" and len(changes) != 2)):
        parser.error("tenant-create requires both nonnegative limits; limit requires one or both")
    auth = os.environ.pop("OFFICE_SANDBOX_REQUEST_DIGEST", None)
    os.umask(0o077)
    STATE.mkdir(parents=True, exist_ok=True)
    if restore or args.action == "tenant-export":
        require(STATE.resolve(strict=True) == STATE, "Unexpected state directory")
    with ExitStack() as locks, ExitStack() as staging, ExitStack() as cleanup:
        # Respect the old CLI's exclusive lock. Acquire tenant locks in a
        # fixed order and keep them through rollback, settlement and billing.
        shared = locks.enter_context((STATE / "lock").open("a"))
        writing = restore or args.action in ("tenant-create", "token-rotate", "tenant-revoke")
        fcntl.flock(shared, fcntl.LOCK_EX if writing else fcntl.LOCK_SH)
        tenants = registry()
        profile = tenants.get(name)
        # Recheck after queuing behind a rotation or revocation. No credential
        # reaches Docker or the tenant's billing/log records.
        if auth is not None and (not profile or not secrets.compare_digest(
                profile["digest"] or "", auth) or not auth):
            raise SystemExit(3)
        if args.action == "tenant-create":
            print(json.dumps(create(name, tenants, changes)))
            return
        if restore:
            return restore_tenant(name, tenants, args.tenant)
        if name and name not in USERS:
            require(profile, "Unknown tenant")
            if args.action == "tenant-revoke":
                return revoke(name, tenants)
            if not profile["digest"] and args.action not in ("down", "bill"):
                print("Tenant revoked", file=sys.stderr)
                raise SystemExit(3)
            if args.action == "token-rotate":
                print(json.dumps(issue(name, tenants)))
                return
        names = [args.tenant] if args.tenant else sorted(USERS)
        for n in names:
            lock = locks.enter_context((STATE / (n + ".lock")).open("a"))
            fcntl.flock(lock, fcntl.LOCK_EX)
        if args.action == "tenant-export":
            return export_tenant(name, profile, args.out)
        accounts = {n: ledger(n) for n in names}
        if args.action == "catalog":
            print(json.dumps(dict(tenant=args.tenant, inspect=catalog(args.tenant))))
            return
        if args.action in ("bill", "limit"):
            account = accounts[args.tenant]
            if changes:
                require(not account["active_run"], "Use down before changing limits")
                account["limits"].update(changes)
                save(account)
                record(args.tenant, None, "limit", limits=account["limits"])
            print(json.dumps(bill(account), indent=2))
            return
        if args.action == "down":
            down(accounts[args.tenant], active(args.tenant)[0])
            return
        if args.action == "inspect":
            print(json.dumps(inspect(args.tenant), ensure_ascii=False))
            return
        revision = None
        if profile:
            if register:
                check_workspace(name, profile)
                require((STATE / name / "workspace").resolve(strict=True)
                        == STATE / name / "workspace", "Invalid workspace path")
                revision = secrets.token_hex(16)
                candidate = STATE / name / "workspace" / revision
                staging.callback(shutil.rmtree, candidate, ignore_errors=True)
                require(args.directory, "Missing source path")
                backup.write_aip(candidate, backup.read_aip(args.directory, STATE.stat()))
            else:
                revision = published(name)["revision"]
        lifetimes = {n: admit(account) for n, account in accounts.items()}
        checked(BOOT, BOOT_HASH)
        # Avoid a new attestation-only image ID on every invocation.
        image = docker("build", "--provenance=false", "-q", "-t", "office-tenant-sandbox:v0.8",
                       "-", data=(HERE / "Dockerfile").read_text())
        rows = []
        result = dict(version=VERSION, host=socket.gethostname(), started=now(), image=image, quota=QUOTA,
                      compiler_sha256=BOOT_HASH, tenants=rows)
        for n, account in accounts.items():
            run = secrets.token_hex(16)
            cleanup.callback(down, account, run)
            rows.append(up(account, image, run, lifetimes[n], profile, revision))
        if args.action == "run-inspect" or register:
            # Keep admission, inspect, settlement and the returned bill under one lock.
            manifest = inspect(args.tenant)
            cleanup.close()
            if register:
                # Publish the revision and its container-produced preview together.
                path = STATE / name / "catalog.json"
                previous = published(name)["revision"] if path.exists() else None
                write_json(path, dict(revision=revision, inspect=manifest))
                staging.pop_all()
                if previous:
                    shutil.rmtree(candidate.parent / previous)
            print(json.dumps(dict(tenant=args.tenant, run_id=rows[0]["run_id"],
                                  inspect=manifest, bill=bill(accounts[args.tenant]))))
            return
        if args.action == "verify":
            verify(rows)
            cleanup.close()
            require(all(resources(n) == ("", False) for n in USERS), "Cleanup incomplete")
            result.update(finished=now(), containers_remaining=0, volumes_remaining=0)
        result["bills"] = {n: bill(account) for n, account in accounts.items()}
        if args.action == "up":
            cleanup.pop_all()
        print(json.dumps(result, indent=2))


if __name__ == "__main__":
    try:
        main()
    except (OSError, RuntimeError, subprocess.CalledProcessError, KeyError, TypeError,
            ValueError, OverflowError) as exc:
        sys.exit(str(exc))
