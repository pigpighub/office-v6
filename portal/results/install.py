"""Install after portal/inspector into the existing office-v5 build tree."""
from pathlib import Path
import shutil
import sys

here = Path(__file__).resolve().parent
root = Path(sys.argv[1]).resolve()
target = root / 'core/web/results'
updates = {}


def replace(path, old, new):
    file = root / path
    data = updates.get(file, file.read_bytes())
    if new.encode() in data:
        return
    if data.count(old.encode()) != 1:
        raise SystemExit(f'检查现役源码与 inspector 版本：{file}')
    updates[file] = data.replace(old.encode(), new.encode())


assembly = 'cmd/office-server/assembly.go'
package = '"github.com/a956180462/office-v5/core/web/inspector"'
replace(assembly, package, package + '\n\t' + package.replace('inspector', 'results'))
call = 'inspector.Register(routes, "/var/lib/office-v5/aip-inspects", '
replace(assembly, call + 'func(r *http.Request) bool {', 'signedIn := func(r *http.Request) bool {')
replace(assembly, '\t})\n\ta.mountPortal(',
        '\t}\n\t' + call + 'signedIn)\n'
        '\tresults.Register(routes, "/var/lib/office-v5/results/catalog.json", signedIn)\n'
        '\ta.mountPortal(')

app = 'core/web/app/src/'
admin = app + 'features/admin/AdminPage.tsx'
replace(admin, 'import { Boxes, Gauge,', 'import { BookOpen, Boxes, Gauge,')
replace(app + 'cloud/aero.css', ':is(.ag-upstreams, .ag-users) dt {',
        '.ag-directory .ag-users dt { flex:1; min-width:0; overflow-wrap:anywhere }\n'
        '.ag-directory .ag-users dd { flex:none }\n:is(.ag-upstreams, .ag-users) dt {')
for path in ('core/web/production.html', app + 'cloud/Cloud.tsx', admin):
    line, = (s for s in (root / path).read_text('utf-8').splitlines() if '/production/inspector/' in s)
    entry = line.replace('/inspector/', '/results/').replace('流水线图谱', '成果索引')
    replace(path, line, line + '\n' + entry.replace('<Network />', '<BookOpen />'))

replace('core/web/production.css', '@media(max-width:410px)',
        '@media(max-width:520px) { header .bar .brand { font-size:0; gap:0 } '
        'header .bar .switch > * { font-size:13px; padding-inline:5px } }\n'
        '@media(max-width:360px) { header .bar .brand { display:none } '
        'header .bar .switch { margin:auto } }\n@media(max-width:410px)')

target.mkdir(exist_ok=True)
for name in ('handler.go', 'index.html', 'style.css', 'results.js'):
    shutil.copyfile(here / name, target / name)
for file, data in updates.items():
    file.write_bytes(data)
