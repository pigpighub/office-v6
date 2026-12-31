"""Publish AIP Boot workspaces to the private Singapore catalog, never the web root."""
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

root = Path('/srv/office/workspaces')
compiler = root / 'agi-factory/bin/aipboot-v0.8'
host = 'oci-sg-arm'
catalog = '/var/lib/office-v5/aip-inspects'
state = Path(__file__).resolve().parent / '.published'
# This guards --delete-delay during a partial deployment. It is not an allowlist.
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


def publish():
    os.umask(0o077)
    with TemporaryDirectory(dir=state.parent) as tmp:
        manifests = {}
        for directory, from_repo in workspaces():
            # A deployed workspace takes precedence over its repository example.
            if from_repo and directory.name in manifests:
                continue
            data = subprocess.check_output([compiler, 'inspect', directory], timeout=60)
            pack = json.loads(data)
            key = pack['id']
            if (pack['schema_version'] != 'aip-inspect/v1' or not key or key in manifests
                    or (from_repo and key != directory.name)):
                raise ValueError(f'Invalid or duplicate AIP: {directory}')
            manifests[key] = pack['manifest_sha256']
            # Never use an application-provided identifier as a filesystem path.
            (Path(tmp) / (sha256(key.encode()).hexdigest() + '.json')).write_bytes(data)
        missing = required.difference(manifests)
        if missing:
            raise RuntimeError(f'Missing active AIPs: {sorted(missing)}')
        # Check the destination even when the local manifests haven't changed.
        # Only compiled/ is mirrored. Direct registrations live one level up.
        subprocess.run(['rsync', '-rcz', '--delay-updates', '--delete-delay',
                        '--chmod=Du=rwx,Dgo=,Fu=rw,Fgo=', '-e', 'ssh -o BatchMode=yes',
                        tmp + '/', f'{host}:{catalog}/compiled/'], check=True, timeout=120)
        # The server clock records completion, including a successful no-change pass.
        subprocess.run(['ssh', '-o', 'BatchMode=yes', host, f'umask 077 && touch {catalog}/.synced'],
                       check=True, timeout=30)
        revision = json.dumps(manifests, sort_keys=True)
        if not state.exists() or state.read_text() != revision:
            print('Published', len(manifests), 'AIP exports:', ', '.join(sorted(manifests)))
            state.write_text(revision)


if __name__ == '__main__':
    publish()
