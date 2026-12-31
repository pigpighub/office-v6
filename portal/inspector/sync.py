"""Publish AIP Boot workspaces to the private Singapore catalog, never the web root."""
import argparse
from datetime import datetime, timezone
import fcntl
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import sys
import time

root = Path('/srv/office/workspaces')
compiler = root / 'agi-factory/bin/aipboot-v0.8'
host = 'oci-sg-arm'
base = Path(__file__).resolve().parent
state = base / '.published'
heartbeat = base / 'heartbeat.json'
control = base / '.sg-ssh'
# Guard against a partial deployment. This is not an allowlist.
required = {'zhengling-aip', 'l4-loop', 'aip-factory', 'novel-v39', 'novel-aip',
            'quota-guard-aip', 'skill-auditor-aip', 'doc-hygiene-aip',
            'release-gate-aip', 'backup-verify-aip', 'agent-maker', 'factory-v2'}


def workspaces():
    # Never recurse into build snapshots, receipts or failed runs.
    examples = root / 'debugkit/aipboot/examples'
    for parent in (root, root / 'agi-factory-v2', examples):
        if parent == examples and not parent.exists():
            continue
        if parent.resolve(strict=True) != parent:
            raise ValueError(f'Unexpected workspace root: {parent}')
        for directory in sorted(parent.iterdir()):
            if directory.name.startswith('.') or directory.is_symlink():
                continue
            manifest = directory / 'aip.yaml'
            if manifest.is_file() and not manifest.is_symlink():
                yield directory, parent == examples


def exports():
    manifests, files = {}, {}
    deadline = time.monotonic() + 55
    for directory, from_repo in workspaces():
        if from_repo and directory.name in manifests:
            continue
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise TimeoutError('inspect deadline exceeded')
        data = subprocess.check_output([compiler, 'inspect', directory], timeout=remaining)
        pack = json.loads(data)
        key = pack['id']
        if (pack['schema_version'] != 'aip-inspect/v1' or not key or key in manifests
                or not re.fullmatch('[0-9a-f]{64}', pack['manifest_sha256'])
                or (from_repo and key != directory.name)):
            raise ValueError(f'Invalid or duplicate AIP: {directory}')
        manifests[key] = pack['manifest_sha256']
        files[sha256(key.encode()).hexdigest() + '.json'] = data
    missing = required.difference(manifests)
    if missing:
        raise RuntimeError(f'Missing active AIPs: {sorted(missing)}')
    return manifests, files


def write_json(path, value):
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(value, sort_keys=True), encoding='utf-8')
    tmp.replace(path)


def now():
    return datetime.now(timezone.utc).isoformat(timespec='milliseconds')


def transfer(files, checksums, full):
    # Keep the master outside the oneshot cgroup. Bound the whole SSH session,
    # including ProxyCommand, handshake, inventory and commit acknowledgement.
    remote = shlex.join(['python3', '-c', (base / 'receive.py').read_text(encoding='utf-8')])
    cmd = ['systemd-run', '--user', '--scope', '--quiet', 'timeout', '-k', '2', '45',
           'ssh', '-T', '-C', '-S', str(control), '-o', 'ControlMaster=auto',
           '-o', 'ControlPersist=10m', '-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=yes',
           '-o', 'ConnectionAttempts=1', '-o', 'ConnectTimeout=20',
           '-o', 'ServerAliveInterval=10', '-o', 'ServerAliveCountMax=2', host, remote]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE) as proc:
        line = proc.stdout.readline()
        existing = json.loads(line) if line else {}
        changes = {name: data.decode('utf-8') for name, data in files.items()
                   if full or existing.get(name) != checksums[name]}
        payload = json.dumps([checksums, changes], ensure_ascii=False).encode() + b'\n'
        reply, _ = proc.communicate(payload if line else b'')
        if proc.returncode:
            raise RuntimeError(f'SSH transfer exited {proc.returncode}')
    receipt = json.loads(reply)
    if receipt.pop('checksums') != checksums:
        raise RuntimeError('Published file checksums differ')
    return receipt


def publish(full):
    previous = None
    if heartbeat.exists():
        try:
            previous = json.loads(heartbeat.read_text()).get('last_success')
        except (ValueError, AttributeError):
            pass
    status = dict(started_at=now(), last_success=previous, pid=os.getpid(), full=full,
                  attempt=0, status='exporting', failures=[])
    write_json(heartbeat, status)
    try:
        manifests, files = exports()
        checksums = {k: sha256(v).hexdigest() for k, v in files.items()}
        status.update(count=len(files), manifest_set_sha256=sha256(
            json.dumps(manifests, sort_keys=True).encode()).hexdigest())
        for attempt in range(1, 4):
            status.update(status='transferring', attempt=attempt, updated_at=now())
            write_json(heartbeat, status)
            try:
                receipt = transfer(files, checksums, full)
                break
            except (OSError, RuntimeError, ValueError, KeyError) as error:
                status['failures'].append(dict(at=now(), attempt=attempt, error=str(error)))
                print(status['failures'][-1], file=sys.stderr, flush=True)
                if attempt == 3:
                    raise
                status.update(status='backoff', updated_at=now())
                write_json(heartbeat, status)
                time.sleep(3 * 2 ** (attempt - 1))
        write_json(state, manifests)
        status.update(status='success', last_success=now(), remote=receipt)
    except Exception as error:
        status.update(status='failed', error=str(error))
        raise
    finally:
        status.update(finished_at=now(), updated_at=now())
        write_json(heartbeat, status)
        print(json.dumps(status), flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--full', action='store_true', help='Resend even byte-identical exports')
    args = parser.parse_args()
    os.umask(0o077)
    with (base / '.sync.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print(json.dumps(dict(status='busy', at=now())), file=sys.stderr)
            sys.exit(75)
        publish(args.full)
