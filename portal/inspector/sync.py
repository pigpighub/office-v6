"""Publish AIP Boot workspaces to the private Singapore catalog, never the web root."""
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

root = Path('/srv/office/workspaces')
compiler = root / 'agi-factory/bin/aipboot-v0.8'
destination = 'oci-sg-arm:/var/lib/office-v5/aip-inspects/compiled/'
state = Path(__file__).resolve().parent / '.published'


def publish():
    os.umask(0o077)
    with TemporaryDirectory(dir=state.parent) as tmp:
        manifests = {}
        for parent in (root, root / 'agi-factory-v2'):
            for manifest in sorted(parent.glob('*/aip.yaml')):
                directory = manifest.parent
                if directory.is_symlink() or manifest.is_symlink():
                    continue
                data = subprocess.check_output([compiler, 'inspect', directory], timeout=60)
                pack = json.loads(data)
                key = pack['id']
                if pack['schema_version'] != 'aip-inspect/v1' or not key or key in manifests:
                    raise ValueError(f'Invalid or duplicate AIP: {directory}')
                manifests[key] = pack['manifest_sha256']
                # Never use an application-provided identifier as a filesystem path.
                (Path(tmp) / (sha256(key.encode()).hexdigest() + '.json')).write_bytes(data)
        if not manifests:
            raise RuntimeError('No workspaces available')
        revision = json.dumps(manifests, sort_keys=True)
        if state.exists() and state.read_text() == revision:
            return
        # Only compiled/ is mirrored. Manually registered exports live one level up.
        subprocess.run(['rsync', '-rcz', '--delay-updates', '--delete-delay',
                        '--chmod=Du=rwx,Dgo=,Fu=rw,Fgo=', '-e', 'ssh -o BatchMode=yes',
                        tmp + '/', destination], check=True, timeout=120)
        print('Published', len(manifests), 'AIP exports:', ', '.join(sorted(manifests)))
        state.write_text(revision)


if __name__ == '__main__':
    publish()
