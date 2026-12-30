import json
import subprocess
import tempfile
from pathlib import Path

base = Path(__file__).resolve().parent
docs = base.parent / 'docs'
manual = docs / '11-开发者手册'
pages = {'README.md': (docs / 'README.md').read_text('utf-8-sig')}
for page in sorted(manual.rglob('*.md')):
    if page.is_relative_to(manual) and page.resolve().is_relative_to(manual.resolve()):
        pages[page.relative_to(docs).as_posix()] = page.read_text('utf-8-sig')

host = 'oci-sg-arm'
root = '/srv/office-sites/v5.7.2/officeos/dev'
def ssh(command):
    return subprocess.check_output(['ssh', host, command], text=True).strip()

with tempfile.TemporaryDirectory() as temp:
    index = Path(temp) / 'docs.json'
    index.write_text(json.dumps(pages, ensure_ascii=False), encoding='utf8')
    stage = ssh('mktemp -d /tmp/office-dev.XXXXXXXX')
    assets = ['index.html', 'style.css', 'site.js', 'graph.js', 'graphs.json', 'marked.umd.js', 'purify.min.js']
    subprocess.run(['scp', *assets, str(index), host + ':' + stage + '/'], cwd=base, check=True)
    ssh(f'sudo install -d {root} && sudo install -m 644 {stage}/* {root}/ && rm {stage}/* && rmdir {stage}')
print(len(pages), 'documents')
