"""Build the handbook without rewriting its sources and publish only the dev site."""
import hashlib
import json
import re
import subprocess
import tempfile
import xml.etree.ElementTree as ET
from datetime import date
from pathlib import Path

base = Path(__file__).resolve().parent
docs = base.parent / 'docs'
manual = docs / '11-开发者手册'
host = 'oci-sg-arm'
root = '/srv/office-sites/v5.7.2/officeos/dev'
assets = ['style.css', 'site.js', 'graph.js', 'graphs.json', 'marked.umd.js', 'purify.min.js']


def digest(data):
    return hashlib.sha256(data).hexdigest()[:12]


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


def build(directory):
    diagrams = {}
    files = [docs / 'README.md', *(p for p in sorted(manual.rglob('*.md'))
                                  if p.resolve().is_relative_to(manual.resolve()))]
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
    stage = ssh('mktemp -d /tmp/office-dev.XXXXXXXX')
    if not re.fullmatch(r'/tmp/office-dev\.[a-zA-Z0-9]+', stage):
        raise ValueError(stage)
    subprocess.run(['scp', *map(str, directory.iterdir()), f'{host}:{stage}/'], check=True)
    # Keep recovery copies outside the web root. Switch the entry point last.
    print(ssh(f'''set -eu
backup=$(mktemp -d "$HOME/office-dev-$(date +%Y%m%d-%H%M%S).XXXXXX")
cp -R {root} "$backup/"
echo "backup: $backup/dev"
cd {stage}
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
    temp = base.parent / '.tmp'
    temp.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=temp) as directory:
        build(Path(directory))
        publish(Path(directory))
