"""Build the L2.5 release from a pinned Git tree. No working tree discovery."""
import argparse
import gzip
import hashlib
import io
import os
from pathlib import Path
import re
import subprocess
import tarfile
import tempfile
import unicodedata

BASE = Path(__file__).resolve().parent
SOURCE = BASE.parents[1] / 'debugkit-wt-aipboot'
REVISION = 'd84c1427144ce9fba1b2bbf3474b7164f6c2e182'
ROOT = 'aipboot-sdk-v0.8'
ARCHIVE = ROOT + '.tar.gz'
CHECKSUM = ARCHIVE + '.sha256'
# Pin the entire reviewed payload, including local documentation and adaptations.
# Hash the tar stream so differences between zlib versions don't affect the gate.
APPROVED_TAR = '82a7cd853b9391a1c8d862d619f458b6ad50a97a34669e985fb56f2f41bddec1'

# Exact filenames, including the public graph runtime needed by Check and Open.
FILES = {
    '': 'go.mod debugkit.go runtime.go',
    'aipboot/': 'artifacts.go boot.go compile.go exec_runner.go inspect.go '
                'process_linux.go process_other.go runner.go spec.go',
    'cmd/aipboot/': 'main.go',
    'contract/': 'activity.go control.go effect.go errors.go graph.go operator.go store.go versions.go',
    'internal/engine/': 'attempt.go checkpoint.go constraints.go control.go debug.go failure.go '
                        'indexes.go migration.go recovery.go routing.go run.go schedule.go shutdown.go',
    'internal/graph/': 'compiler.go join.go ports.go topology.go',
    'internal/journal/': 'store.go',
    'internal/registry/': 'registry.go',
    'internal/versions/': 'run.go versions.go',
    'aipboot/examples/agent-maker/': 'aip.yaml order.md run.sh station.sh stations/author/AGENTS.md '
                                    'stations/qa/AGENTS.md stations/spot-check/AGENTS.md',
    'aipboot/examples/factory-v2/': 'AGENTS.md aip.yaml assemble.py canary-envdiff.md canary-metricbox.md '
                                   'run.sh run_station_v02.sh stations/check/AGENTS.md stations/foreman/AGENTS.md '
                                   'stations/qa/AGENTS.md stations/worker/AGENTS.md workflows/parallel-build.yaml',
}
INPUTS = sorted(prefix + name for prefix, names in FILES.items() for name in names.split())
OUTPUTS = {'README.md', *(name.replace('internal/', 'runtime/') for name in INPUTS)}
PRIVATE = ('novel-v39', 'novel-aip', 'aip-factory', 'l4-loop', 'quota-guard-aip',
           'skill-auditor-aip', 'doc-hygiene-aip', 'office-console')
SENSITIVE = re.compile(
    r'[/\\]internal[/\\]|/srv/office|/home/ubuntu|[a-z]:[/\\](?:users|myprograms)|'
    r'-----begin [\w ]*private key|(?:api[_-]?key|password|secret|token)\s*[:=]\s*["\x27]\S+|'
    r'gh[pousr]_[a-z0-9]{20,}|sk-[a-z0-9_-]{20,}|bearer\s+[\w.-]{12,}|'
    r'政令|闭源|内网|v0\.7|agi-factory|office-contract|\.cnalzsy\.top/(?:admin|production)'
)


def screen(name, data):
    text = unicodedata.normalize('NFKC', name + '\n' + data.decode('utf-8')).casefold()
    compact = re.sub(r'[\W_]+', '', text)
    if ('\0' in text or SENSITIVE.search(text)
            or any(word.replace('-', '') in compact for word in (*PRIVATE, 'zhengling-aip'))):
        raise ValueError(f'Restricted SDK content in {name}')


def sources():
    # Git objects exclude untracked files, local overrides, symlinks and checkout filters.
    git = ['git', '--no-replace-objects', '-c', 'core.autocrlf=false', '-c', 'core.eol=lf']
    raw = subprocess.check_output([*git, 'archive', '--format=tar',
                                   REVISION, '--', *INPUTS], cwd=SOURCE)
    temp = BASE.parent / '.tmp'
    temp.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=temp) as tmp:
        stage = Path(tmp)
        with tarfile.open(fileobj=io.BytesIO(raw), mode='r:') as tree:
            files = [entry for entry in tree if not entry.isdir()]
            if sorted(entry.name for entry in files) != INPUTS or not all(e.isreg() for e in files):
                raise ValueError('Unexpected SDK input tree')
            for entry in files:
                path = stage / entry.name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(tree.extractfile(entry).read().replace(b'\r\n', b'\n'))
        # Keep only the memory backend and standalone binding. Never patch the checkout.
        subprocess.run([*git, 'apply', '--no-index', '--whitespace=error', BASE / 'sdk-standalone.patch'],
                       cwd=stage, env=dict(os.environ, GIT_CEILING_DIRECTORIES=str(temp)), check=True)
        result = {'README.md': (BASE / 'sdk-contract.md').read_text('utf-8').encode()}
        for name in INPUTS:
            path = stage / name
            if not path.is_file() or path.resolve() != path:
                raise ValueError(name)
            data = path.read_bytes()
            if name.endswith('.go'):
                data = data.replace(b'"agi.local/debugkit/internal/', b'"agi.local/debugkit/runtime/')
            result[name.replace('internal/', 'runtime/')] = data
        return result


def pack(files):
    stream = io.BytesIO()
    with gzip.GzipFile(fileobj=stream, mode='wb', filename='', mtime=0, compresslevel=9) as gz:
        with tarfile.open(fileobj=gz, mode='w', format=tarfile.USTAR_FORMAT) as tar:
            for name, data in sorted(files.items()):
                entry = tarfile.TarInfo(ROOT + '/' + name)
                entry.mode = 0o755 if name.endswith('.sh') else 0o644
                entry.size = len(data)
                tar.addfile(entry, io.BytesIO(data))
    return stream.getvalue()


def checksum(data):
    return f'{hashlib.sha256(data).hexdigest()}  {ARCHIVE}\n'.encode('ascii')


def verify(data):
    if len(OUTPUTS) != len(INPUTS) + 1:
        raise ValueError('SDK allowlist mismatch')
    with tarfile.open(fileobj=io.BytesIO(data), mode='r:gz') as tar:
        if tar.getnames() != [ROOT + '/' + name for name in sorted(OUTPUTS)]:
            raise ValueError('Unexpected SDK archive paths or duplicates')
        for entry in tar:
            if entry.type != tarfile.REGTYPE or entry.linkname or entry.pax_headers:
                raise ValueError(entry.name)
            body = tar.extractfile(entry).read()
            if b'\r' in body:
                raise ValueError(f'Expected LF line endings: {entry.name}')
            screen(entry.name, body)
    if hashlib.sha256(gzip.decompress(data)).hexdigest() != APPROVED_TAR:
        raise ValueError('Unreviewed SDK payload. Review every change before updating APPROVED_TAR.')


def build(directory):
    files = sources()
    data = pack(files)
    verify(data)
    directory.mkdir(parents=True, exist_ok=True)
    for name, body in ((ARCHIVE, data), (CHECKSUM, checksum(data))):
        with tempfile.NamedTemporaryFile(dir=directory, delete=False) as f:
            f.write(body)
        Path(f.name).replace(directory / name)
    print(checksum(data).decode().strip(), len(files), 'files,', len(data), 'bytes')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=BASE.parent / 'dist' / 'sdk')
    build(parser.parse_args().out)
