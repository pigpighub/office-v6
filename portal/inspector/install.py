"""Install the reader into the active OfficeOS 5 source tree before its normal build."""
from pathlib import Path
import shutil
import subprocess
import sys

here = Path(__file__).resolve().parent
dev = here.parents[1] / 'dev-portal'


def install(root):
    target = root / 'core' / 'web' / 'inspector'
    web = target / 'web'
    web.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(here / 'handler.go', target / 'handler.go')
    for name in ['graph.js', 'style.css', 'marked.umd.js', 'purify.min.js']:
        shutil.copyfile(dev / name, web / name)
    shutil.copyfile(here / 'web/reader.css', web / 'reader.css')

    # Reuse the actual pipeline markup, icons and sanitized Markdown renderer.
    # Exclude developer navigation, documentation, data, and the site bootstrap.
    html = (dev / 'index.html').read_text('utf-8')
    start = html.index('<section id="pipeline" hidden>')
    panel = html[start:html.index('</section>', start) + len('</section>')]
    page = (here / 'web/index.html').read_text('utf-8')
    page = page.replace('<!-- pipeline -->', panel.replace('id="pipeline" hidden', 'id="pipeline"'))
    (web / 'index.html').write_text(page, 'utf-8')
    source = (dev / 'site.js').read_text('utf-8')
    helpers = source[source.index('const icons ='):source.index('function link(')]
    helpers += source[source.index('function parse('):source.index('function indexBook(')]
    reader = (here / 'web/reader.js').read_text('utf-8')
    (web / 'reader.js').write_text("'use strict'\n" + helpers + reader, 'utf-8')

    patch = ['git', 'apply', '--whitespace=nowarn', str(here / 'office-v5.patch')]
    if subprocess.run(patch + ['--reverse', '--check'], cwd=root, stderr=subprocess.DEVNULL).returncode:
        subprocess.run(patch, cwd=root, check=True)


if __name__ == '__main__':
    install(Path(sys.argv[1]).resolve())
