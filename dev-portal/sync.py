"""Build the handbook without rewriting its sources and publish only the dev site."""
import argparse
import hashlib
import io
import json
import re
import shutil
import subprocess
import tarfile
import tempfile
import xml.etree.ElementTree as ET
from datetime import date
from pathlib import Path

import build_sdk_bundle as sdk

base = Path(__file__).resolve().parent
docs = base.parent / 'docs'
manual = docs / '11-开发者手册'
host = 'oci-sg-arm'
root = '/srv/office-sites/v5.7.2/officeos/dev'
assets = ['style.css', 'site.js', 'graph.js', 'graphs.json', 'inspects.json', 'marked.umd.js', 'purify.min.js']
examples = base.parents[1] / 'debugkit-wt-aipboot' / 'aipboot' / 'examples'
registered = ['zhengling-aip', 'agent-maker', 'factory-v2']


def digest(data):
    return hashlib.sha256(data).hexdigest()[:12]


def inspect_sources(directory):
    """Only send pipeline inputs to the compiler, never orders, runs or receipts."""
    inputs = {}
    for pattern in ('aip.yaml', 'workflows/**/*.yaml', 'stations/**/*.md', 'skills/**/SKILL.md'):
        for path in sorted(directory.glob(pattern)):
            if not path.resolve(strict=True).is_relative_to(directory.resolve()):
                raise ValueError(f'Path outside AIP: {path}')
            inputs[path.relative_to(directory).as_posix()] = path
    if 'aip.yaml' not in inputs:
        raise FileNotFoundError(directory / 'aip.yaml')
    return inputs


def export_manifest(directory, inputs):
    # Use the actual compiler for use/parallel expansion, loops, defaults and skill binding.
    cli = shutil.which('aipboot')
    if cli:
        return json.loads(subprocess.check_output([cli, 'inspect', directory]))

    # Native Linux CLI on 4060. The compiler includes the absolute station path
    # in Config refs, so use a stable staging path and acquire it exclusively.
    stream = io.BytesIO()
    with tarfile.open(fileobj=stream, mode='w:gz', dereference=True) as archive:
        for name, path in inputs.items():
            archive.add(path, arcname=name, recursive=False)
    stage = '/tmp/office-dev-inspect-' + digest(directory.name.encode())
    command = f'''set -eu
umask 077
mkdir {stage}
trap 'rm -rf -- {stage}' EXIT
tar -xzf - -C {stage}
/srv/office/workspaces/agi-factory/bin/aipboot-v0.8 inspect {stage}'''
    return json.loads(subprocess.check_output(['ssh', '-T', '4060', command], input=stream.getvalue()))


def verify_manifest(pack, inputs):
    body = {key: value for key, value in pack.items() if key != 'manifest_sha256'}
    encoded = json.dumps(body, sort_keys=True, ensure_ascii=False, separators=(',', ':'))
    encoded = encoded.replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
    if (pack['schema_version'] != 'aip-inspect/v1' or pack['id'] != pack['revision']['GraphID']
            or hashlib.sha256(encoded.encode()).hexdigest() != pack['manifest_sha256']):
        raise ValueError(f"Invalid manifest: {pack['id']}")
    revision = pack['revision']

    def stages(key):
        for node in revision['Graphs'][key]['Nodes']:
            if node['Kind'] == 'graph':
                yield from stages(node['Target'])
            elif not node['ID'].startswith('$'):
                yield node['ID']

    if list(stages(revision['Root'])) != [s['stage_id'] for s in pack['stations']]:
        raise ValueError(f"Station order differs from revision: {pack['id']}")
    skills = {skill['path'] for skill in pack['skills']}
    expected = {name for name in inputs if name.startswith('skills/')}
    files = list(pack['skills'])
    for station in pack['stations']:
        prefix = station['station_dir'] + '/'
        if (not set(station['skill_paths']) <= skills
                or station['prompts'][0]['path'] != prefix + 'AGENTS.md'):
            raise ValueError(f"Invalid binding: {station['stage_id']}")
        expected.update(name for name in inputs if name.startswith(prefix))
        files.extend(station['prompts'])
    if expected != {file['path'] for file in files}:
        raise ValueError(f"Document inventory differs from local files: {pack['id']}")
    for file in files:
        path = file['path']
        data = inputs[path].read_bytes()
        if (len(data) != file['bytes'] or data != file['content'].encode()
                or hashlib.sha256(data).hexdigest() != file['sha256']):
            raise ValueError(f'Outdated document: {path}')


def sync_pipelines():
    # This list is the public release boundary. Never discover internal exports here.
    directories = [examples / name for name in registered]
    packs = {}
    for directory in directories:
        inputs = inspect_sources(directory)
        latest = max(path.stat().st_mtime_ns for path in inputs.values())
        for path in (directory / 'inspect.json', directory / 'receipts' / 'inspect.json'):
            if not path.is_file() or path.stat().st_mtime_ns < latest:
                continue
            try:
                pack = json.loads(path.read_bytes())
                verify_manifest(pack, inputs)
            except (KeyError, IndexError, TypeError, ValueError) as error:
                print('Regenerating', path, error)
                continue
            break
        else:
            pack = export_manifest(directory, inputs)
            verify_manifest(pack, inputs)
        if pack['id'] != directory.name or pack['id'] in packs:
            raise ValueError(f"Unexpected public AIP: {pack['id']}")
        packs[pack['id']] = pack
        print(pack['id'], len(pack['stations']), 'stations,', len(pack['skills']), 'skills,', pack['manifest_sha256'])
    graphs = {name: pack['revision'] for name, pack in packs.items()}
    for name, data in [('inspects.json', packs), ('graphs.json', graphs)]:
        (base / name).write_bytes((json.dumps(data, ensure_ascii=False, indent=2) + '\n').encode())


def outline(lines, diagrams):
    """Return top-level chapter boundaries, ignoring headings inside fenced examples."""
    headings = []
    fence = None
    for number, line in enumerate(lines):
        if fence:
            if re.fullmatch(r' {0,3}' + fence[0] + '{' + str(len(fence)) + r',}\s*', line):
                if language == 'mermaid':
                    source = '\n'.join(lines[start:number]).strip()
                    diagrams[source] = f'mermaid-{digest(source.encode())}.svg'
                fence = None
            continue
        code = re.match(r' {0,3}(`{3,}|~{3,})(.*)', line)
        if code:
            fence, language = code[1], code[2].strip()
            start = number + 1
            continue
        heading = re.match(r' {0,3}(#{1,2})\s+(.+)', line)
        if heading:
            title = re.sub(r'<[^>]*>|[`*]', '', heading[2]).strip()
            headings.append((number, title))
    return headings


def book(path, diagrams):
    relative = path.relative_to(docs).as_posix()
    key = 'root' if path == docs / 'README.md' else path.name.split('-')[0]
    data = path.read_bytes()
    markdown = data.decode('utf-8')
    lines = markdown.lstrip('\ufeff').split('\n')
    headings = outline(lines, diagrams)
    title = headings[0][1]
    updated = subprocess.check_output(
        ['git', 'log', '-1', '--format=%cs', '--', relative], cwd=docs, text=True
    ).strip() or date.fromtimestamp(path.stat().st_mtime).isoformat()
    pages = []
    if len(data) >= 12 * 1024 and len(headings) > 1:
        for index, (start, name) in enumerate(headings):
            end = headings[index + 1][0] if index + 1 < len(headings) else len(lines)
            pages.append(dict(id=f'{key}-p{index}', title=name, start=start if index else 0, end=end))
    else:
        pages.append(dict(id=key, title=title, start=0, end=len(lines)))
    print(key, len(data), 'bytes,', len(pages), 'pages,', updated)
    return dict(id=key, path=relative, title=title, updated=updated, markdown=markdown, pages=pages)


def build(directory, *, refresh=True):
    sdk.build(directory)
    if refresh:
        sync_pipelines()
    diagrams = {}
    files = [docs / 'README.md', *sorted(manual.glob('0[0-8]-*.md'))]
    if len(files) != 10 or any(p.resolve() != p for p in files):
        raise ValueError('Expected the public handbook 00–08')
    books = [book(p, diagrams) for p in files]
    if len({b['id'] for b in books}) != len(books):
        raise ValueError('Duplicate handbook file prefix')
    version = re.search(r'开发者手册 (v[\d.]+)', next(b['markdown'] for b in books if b['id'] == '00'))[1]
    missing = {source: name for source, name in diagrams.items() if not (base / name).exists()}
    if missing:
        subprocess.run(['node', 'diagrams.cjs'], cwd=base, check=True,
                       input=json.dumps(missing).encode())
    sizes = {}
    for name in diagrams.values():
        svg = ET.parse(base / name).getroot()
        sizes[name] = [round(float(svg.get(attr))) for attr in ('width', 'height')]
    payload = dict(version=version, books=books, diagrams=diagrams, sizes=sizes)
    bundle = json.dumps(payload, ensure_ascii=False, separators=(',', ':')).encode()
    (directory / 'docs.json').write_bytes(bundle)
    html = (base / 'index.html').read_text('utf-8')
    for name in [*assets, *diagrams.values()]:
        data = (base / name).read_bytes()
        (directory / name).write_bytes(data)
        # The public Worker drops query strings. Use immutable filenames in the HTML.
        if name.endswith(('.css', '.js')):
            stamped = f'{digest(data)}-{name}'
            (directory / stamped).write_bytes(data)
            html = html.replace(f'"{name}"', f'"{stamped}"')
    (directory / 'index.html').write_bytes(html.encode())
    print(len(books), 'documents,', sum(len(b['pages']) for b in books), 'reading pages,',
          len(diagrams), 'diagrams, docs.json', digest(bundle))


def ssh(command):
    return subprocess.check_output(['ssh', host, command], text=True).strip()


def publish(directory):
    # A handbook-only release must respect the same example list.
    graphs = json.loads((directory / 'graphs.json').read_bytes())
    packs = json.loads((directory / 'inspects.json').read_bytes())
    if set(packs) != set(registered) or graphs != {key: p['revision'] for key, p in packs.items()}:
        raise ValueError('Unexpected public catalogs')
    for key, pack in packs.items():
        if pack['id'] != key or pack['schema_version'] != 'aip-inspect/v1' or graphs[key]['GraphID'] != key:
            raise ValueError(f'Unexpected public manifest: {key}')
    archive = (directory / sdk.ARCHIVE).read_bytes()
    sdk.verify(archive)
    if (directory / sdk.CHECKSUM).read_bytes() != sdk.checksum(archive):
        raise ValueError('SDK checksum mismatch')
    allowed = {*assets, 'docs.json', 'index.html', sdk.ARCHIVE, sdk.CHECKSUM}
    allowed.update(json.loads((directory / 'docs.json').read_bytes())['diagrams'].values())
    allowed.update(f'{digest((directory / name).read_bytes())}-{name}'
                   for name in assets if name.endswith(('.css', '.js')))
    if {p.name for p in directory.iterdir()} != allowed:
        raise ValueError('Unexpected public assets')
    for file in directory.iterdir():
        if file.is_symlink() or not file.is_file():
            raise ValueError(file.name)
        if file.name == sdk.ARCHIVE:
            continue
        text = file.read_text('utf-8').casefold()
        if any(name in text for name in sdk.PRIVATE):
            raise ValueError(f'Internal reference in public asset: {file.name}')
    stage = ssh('mktemp -d /tmp/office-dev.XXXXXXXX')
    if not re.fullmatch(r'/tmp/office-dev\.[a-zA-Z0-9]+', stage):
        raise ValueError(stage)
    subprocess.run(['scp', *map(str, directory.iterdir()), f'{host}:{stage}/'], check=True)
    # Keep recovery copies outside the web root. Switch the entry point last.
    print(ssh(f'''set -eu
cd {stage}
sha256sum -c {sdk.CHECKSUM}
backup=$(mktemp -d "$HOME/office-dev-$(date +%Y%m%d-%H%M%S).XXXXXX")
cp -R {root} "$backup/"
echo "backup: $backup/dev"
for file in *; do
  if [ "$file" != index.html ]; then
    sudo install -m 644 "$file" {root}/."$file".new
    sudo mv {root}/."$file".new {root}/"$file"
  fi
done
sudo install -m 644 index.html {root}/.index.new
sudo mv {root}/.index.new {root}/index.html
rm -- ./*
cd /tmp && rmdir {stage}'''))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--keep-pipelines', action='store_true', help='Reuse the three public manifests')
    args = parser.parse_args()
    temp = base.parent / '.tmp'
    temp.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=temp) as directory:
        build(Path(directory), refresh=not args.keep_pipelines)
        publish(Path(directory))
