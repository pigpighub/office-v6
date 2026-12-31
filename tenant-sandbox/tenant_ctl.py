"""Run the approved agent-maker example on the local 4060 Docker engine."""
import argparse
from contextlib import ExitStack
from datetime import datetime, timezone
import fcntl
import hashlib
import json
import os
from pathlib import Path
import secrets
import shutil
import socket
import subprocess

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
USERS = {"tenant-a": 41001, "tenant-b": 41002}
LABEL = "office.tenant-sandbox.run"
QUOTA = dict(cpu_millis=500, memory_mib=256, pids=64, output_mib=64, tmp_mib=16,
             lifetime_seconds=1800)
TOOL = "/usr/local/bin/aipboot-v0.8"


def docker(*args, data=None):
    return subprocess.check_output(["docker", *args], input=data, text=True).strip()


def require(ok, message):
    if not ok:
        raise RuntimeError(message)


def now():
    return datetime.now(timezone.utc).isoformat()


def checked(path, digest):
    require(path.resolve(strict=True) == path and path.is_file(), str(path))
    data = path.read_bytes()
    require(hashlib.sha256(data).hexdigest() == digest, f"Unexpected SHA-256: {path}")
    return data


def record(name, run, event, **fields):
    with (STATE / "quota.jsonl").open("a") as log:
        print(json.dumps(dict(time=now(), tenant=name, run_id=run, event=event,
                              quota=QUOTA, **fields)), file=log)


def volume(name):
    return f"office-sandbox-{name}"


def resources(name, run=None):
    label = LABEL + ("=" + run if run else "")
    ids = docker("ps", "-aq", "--no-trunc", "--filter", "label=" + label,
                 "--filter", f"name=^/{name}$")
    vols = docker("volume", "ls", "-q", "--filter", "label=" + label).splitlines()
    return ids, volume(name) in vols


def down(name, run):
    ids, has_volume = resources(name, run)
    if ids:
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


def up(name, image, run):
    uid = USERS[name]
    label = f"{LABEL}={run}"
    root = STATE / name / run
    require(root.resolve() == root, "Unexpected run directory")
    root.mkdir(parents=True)
    for file, digest in FILES.items():
        dest = root / file
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(checked(EXAMPLE / file, digest))
        dest.chmod(0o444)
    for folder, _, _ in os.walk(root):
        os.chmod(folder, 0o755)
    q = QUOTA
    # Docker can silently reuse an existing named volume. Never adopt one.
    require(volume(name) not in docker("volume", "ls", "-q").splitlines(), "Volume exists")
    require(name not in docker("ps", "-a", "--format", "{{.Names}}").splitlines(), "Name exists")
    docker("volume", "create", "--label", label, "-o", "type=tmpfs", "-o", "device=tmpfs",
           "-o", f"o=size={q['output_mib']}m,uid={uid},gid={uid},mode=0700,noexec,nosuid,nodev",
           volume(name))
    require(resources(name, run) == ("", True), "Volume ownership mismatch")
    cid = docker("run", "-d", "--name", name, "--label", label, "--user", f"{uid}:{uid}",
                 "--network=none", "--read-only", "--cap-drop=ALL", "--security-opt=no-new-privileges",
                 "--cpus", str(q["cpu_millis"] / 1000), "--memory", f"{q['memory_mib']}m",
                 "--memory-swap", f"{q['memory_mib']}m", "--pids-limit", str(q["pids"]),
                 "--tmpfs", f"/tmp:rw,noexec,nosuid,nodev,size={q['tmp_mib']}m",
                 "--mount", f"type=bind,src={BOOT},dst={TOOL},readonly",
                 "--mount", f"type=bind,src={root},dst=/app/aip,readonly",
                 "--mount", f"type=volume,src={volume(name)},dst=/output,volume-nocopy",
                 image, "sleep", str(q["lifetime_seconds"]))
    _, info = active(name)
    mounts = {m["Destination"]: (m.get("Name", m["Source"]), m["RW"]) for m in info["Mounts"]}
    require(mounts == {TOOL: (str(BOOT), False), "/app/aip": (str(root), False),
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
    record(name, run, "started", container=cid, image=image, cgroup=limits)
    return dict(tenant=name, run_id=run, container=cid, uid=uid, cgroup=limits,
                readonly=[TOOL, "/app/aip"], network=cfg["NetworkMode"],
                root_readonly=cfg["ReadonlyRootfs"], output_volume=volume(name))


def inspect(name):
    run, info = active(name)
    raw = docker("exec", info["Id"], "aipboot-v0.8", "inspect", "/app/aip")
    pack = json.loads(raw)
    require(pack["schema_version"] == "aip-inspect/v1" and pack["id"] == "agent-maker"
            and len(pack["stations"]) == 3, "Unexpected inspect result")
    record(name, run, "inspect", manifest_sha256=pack["manifest_sha256"])
    return pack


def verify(rows):
    markers = {name: secrets.token_hex(16) for name in USERS}
    for row in rows:
        name = row["tenant"]
        docker("exec", row["container"], "sh", "-ec",
               'echo "$1" > /output/owner; echo "$1" > "/output/$1"', "sh", markers[name])
    for row in rows:
        name = row["tenant"]
        other = next(key for key in USERS if key != name)
        pack = inspect(name)
        row["inspect"] = {k: pack[k] for k in ("schema_version", "id", "manifest_sha256")}
        row["inspect"]["stations"] = [s["stage_id"] for s in pack["stations"]]
        docker("exec", row["container"], "sh", "-ec", """
            test "$(id -u)" = "$3"
            test "$(cat /output/owner)" = "$1"
            test "$(cat /output/$1)" = "$1"
            test ! -e "/output/$2"
            test ! -e /var/run/docker.sock
            test ! -e /srv/office
            test ! -e /var/lib/docker
            test ! -w /app/aip/aip.yaml
            test ! -w /usr/local/bin/aipboot-v0.8
        """, "sh", markers[name], markers[other], str(row["uid"]))
        row.update(own_marker=markers[name], peer_marker_absent=markers[other],
                   same_path_owner_verified=True, docker_socket_absent=True)
    require(rows[0]["inspect"] == rows[1]["inspect"], "Different inspect manifests")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["up", "inspect", "down", "verify"])
    parser.add_argument("tenant", nargs="?", choices=USERS)
    args = parser.parse_args()
    if (args.action == "verify") != (args.tenant is None):
        parser.error("verify takes no tenant; all other commands require a tenant")
    os.umask(0o077)
    STATE.mkdir(parents=True, exist_ok=True)
    with (STATE / "lock").open("w") as lock, ExitStack() as cleanup:
        fcntl.flock(lock, fcntl.LOCK_EX)
        if args.action == "down":
            down(args.tenant, active(args.tenant)[0])
            return
        if args.action == "inspect":
            print(json.dumps(inspect(args.tenant), ensure_ascii=False))
            return
        checked(BOOT, BOOT_HASH)
        # Avoid a new attestation-only image ID on every invocation.
        image = docker("build", "--provenance=false", "-q", "-t", "office-tenant-sandbox:v0.8",
                       "-", data=(HERE / "Dockerfile").read_text())
        rows = []
        result = dict(host=socket.gethostname(), started=now(), image=image, quota=QUOTA,
                      compiler_sha256=BOOT_HASH, tenants=rows)
        for name in ([args.tenant] if args.tenant else USERS):
            run = secrets.token_hex(16)
            cleanup.callback(down, name, run)
            rows.append(up(name, image, run))
        if args.action == "up":
            cleanup.pop_all()
        else:
            verify(rows)
            cleanup.close()
            require(all(resources(n) == ("", False) for n in USERS), "Cleanup incomplete")
            result.update(finished=now(), containers_remaining=0, volumes_remaining=0)
        print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
