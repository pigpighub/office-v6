"""Publish final documents over the Singapore SSH connection. No public output."""
from collections import Counter
from datetime import datetime
import hashlib
import json
from pathlib import Path
import re
import shlex
import subprocess
import sys
import time

ROOT = Path('G:/MyPrograms/办公体系/秘书处/办公厅秘书/维护/新生产工厂AIP')
NOVEL = ROOT / 'novel-v39-实写战果'
ADMIN = ROOT / '行政参政议政实测'
SERIAL = NOVEL / '连载双章实测'
LOG = Path(__file__).resolve().parents[2] / '.local/prod-results/sync.log'
CATEGORIES = ['闭源小说成稿（3.9）', '行政政令与回归体检', 'L4与工厂实测战果', '五年计划与商业底座']


FEATURED = {
    '第2行政年强制回归体检与第3行政年开局.md',
    '提示词对齐工程/00-DS-GPT61-GPT62提示词对齐工程总纲.md',
    '提示词对齐工程/第2行政年-三模型对齐v3收口对照表.md',
    '第2行政年-新版政令真问题拦截实测.md',
    '第2行政年-工厂v0.5纯工程提速实测.md',
    '第一期五年计划-five-year-plan.md',
    '多租户Docker托管前哨架构方案.md',
    'L2.5开源协议与边界定稿参考.md',
}


def sources():
    collection = SERIAL / '明日当-前五章合集.md'
    if collection.is_file():
        yield 0, collection
    for file in SERIAL.glob('chapter-*-final.md'):
        yield 0, file
    # Skip evidence trees (including copies of prompts, drafts and review rounds).
    for folder in [NOVEL, *sorted(NOVEL.iterdir())]:
        if not folder.is_dir() or folder.name == '核验材料':
            continue
        for file in sorted(folder.glob('*.md')):
            if folder == NOVEL:
                yield 0, file
            elif file.parent != SERIAL and re.fullmatch(r'chapter-\d+-final\.md', file.name):
                yield 0, file
            elif file.name.endswith(('复盘.md', '定稿.md', '合集.md')) and file.name != '明日当-前五章合集.md':
                yield 0, file

    yield 1, ROOT / '第2行政年强制回归体检与第3行政年开局.md'
    alignment = sorted((ROOT / '提示词对齐工程').glob('*.md'))
    for file in alignment:
        yield 2, file
    yield 1, ADMIN / '第1行政年强制回归体检与第2行政年建议.md'
    orders = [p for p in ADMIN.glob('*参政补充政令.md') if re.match(r'第\d+轮-', p.name)]
    reviews = sorted(ADMIN.glob('*反训复盘.md'))
    for file in sorted(orders, key=lambda p: int(p.name[1:].split('轮')[0]), reverse=True):
        yield 1, file
    for file in reviews + sorted(ADMIN.glob('夜攻*-*实测.md'), reverse=True):
        yield 1, file
    yield 1, ROOT / '第2行政年-新版政令真问题拦截实测.md'
    for name in ('第2行政年-L4五环全绿实测', 'L4全自动大串联实测', 'L4完整体系实产与工厂v0.4提速复验报告',
                 'L4全自动大串联实测/蓝图巡检报告', 'L4全自动大串联实测/政令技能巡检报告'):
        yield 2, ROOT / (name + '.md')
    yield 2, ROOT / 'cron-watchdog-4060/cron-watchdog-aip v0.1.0 使用说明.md'
    yield 2, ROOT / '第2行政年-工厂v0.5纯工程提速实测.md'
    yield 2, ROOT / 'cron-watchdog-4060/business.md'
    yield 2, ROOT / '第2行政年-对齐外挂实战生产disk-guard-aip报告.md'
    for file in sorted((ROOT / 'disk-guard-4060').glob('disk-guard-aip *.md')):
        yield 2, file
    for name in ('第一期五年计划-five-year-plan', '多租户Docker托管前哨架构方案', 'L2.5开源协议与边界定稿参考'):
        yield 3, ROOT / (name + '.md')


def catalog():
    docs = []
    candidates = sorted(
        NOVEL.glob('20??????-*《*》-第*章-定稿.md'),
        key=lambda path: path.stat().st_mtime_ns, reverse=True)[:2]
    featured = FEATURED.union(path.relative_to(ROOT).as_posix() for path in candidates)
    for category, path in sources():
        if path.resolve(strict=True) != path or path.is_symlink() or path.parent.is_junction():
            raise ValueError(f'文件位置异常：{path}')
        raw = path.read_bytes()
        body = raw.decode('utf-8-sig').replace('\r\n', '\n')
        if not body.strip() or '\ufffd' in body or '\0' in body:
            raise ValueError(f'原件内容异常：{path}')
        title = path.stem
        if path == ROOT / 'cron-watchdog-4060/business.md':
            title = 'cron-watchdog-aip v0.1.0 现场巡检报告'
        if title.endswith('-final'):
            title = body.splitlines()[0].lstrip('# ').strip() or title
            if path.parent.name.startswith('试纸') and path.parent.name not in title:
                title = path.parent.name + ' · ' + title
        name = path.relative_to(ROOT).as_posix()
        chapter = re.search(r'(《.+》)-第(\d+)章-定稿$', path.stem)
        if chapter:
            title = f'{chapter[1]}第{chapter[2]}章'
        elif category:
            title = re.sub(r'^(?:00|第\d+行政年)-|-five-year-plan$', '', title)
        docs.append(dict(archived=name not in featured, modified=int(path.stat().st_mtime),
                         id=hashlib.sha256(name.encode()).hexdigest()[:16],
                         category=category, title=title, source=name, body=body,
                         words=len(re.findall(r'[\u3400-\u9fff]|[a-zA-Z0-9]+', body))))
    docs.sort(key=lambda doc: doc['modified'], reverse=True)
    if not docs or not featured.issubset({d['source'] for d in docs}):
        raise ValueError('精选成果缺失')
    if len({d['id'] for d in docs}) != len(docs):
        raise ValueError('成果编号重复')
    return dict(categories=CATEGORIES, documents=docs)


# The remote path is fixed. Never publish via portal-static or the developer site.
RECEIVE = """
import fcntl, hashlib, json, os, pathlib, sys, tempfile
os.umask(0o077)
folder = pathlib.Path('/var/lib/office-v5/results')
folder.mkdir(exist_ok=True)
if folder.resolve() != folder:
    raise ValueError('unexpected destination')
data = sys.stdin.buffer.read()
digest = hashlib.sha256(data).hexdigest()
if digest != sys.argv[1]:
    raise ValueError('checksum mismatch')
current = folder / 'catalog.json'
with (folder / '.lock').open('a') as lock:
    fcntl.flock(lock, fcntl.LOCK_EX)
    old = current.read_bytes() if current.exists() else None
    if old != data:
        entries = json.loads(data)['documents']
        if not entries or len({d['id'] for d in entries}) != len(entries) or any(
                not d['id'] or not d['title'] or not d['body'] or type(d['archived']) is not bool
                for d in entries):
            raise ValueError('invalid catalog')
        with tempfile.NamedTemporaryFile(dir=folder, delete=False) as tmp:
            tmp.write(data)
            tmp.flush()
            os.fsync(tmp.fileno())
        if old:
            os.link(current, tmp.name + '.old')
            os.replace(tmp.name + '.old', folder / 'previous.json')
        os.replace(tmp.name, current)
    if current.read_bytes() != data:
        raise ValueError('readback failed')
    print(digest, 'unchanged' if old == data else 'published')
"""


def publish():
    bundle = catalog()
    payload = json.dumps(bundle, ensure_ascii=False, separators=(',', ':')).encode()
    digest = hashlib.sha256(payload).hexdigest()
    stamp = LOG.with_suffix('.sha256')
    if '--scheduled' in sys.argv and stamp.exists() and time.time() - stamp.stat().st_mtime < 86400:
        if stamp.read_text('ascii').strip() == digest:
            return f'{digest} unchanged locally'
    result = subprocess.run(
        ['ssh', '-C', '-oBatchMode=yes', '-oStrictHostKeyChecking=yes', '-oConnectTimeout=15',
         'oci-sg-arm', 'python3 -c ' + shlex.quote(RECEIVE) + ' ' + digest],
        input=payload, capture_output=True, timeout=90,
        creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
    if result.returncode or not result.stdout.startswith(digest.encode()):
        raise RuntimeError(result.stderr.decode(errors='replace') or '同步回执异常')
    stamp.write_text(digest, 'ascii')
    counts = Counter(d['category'] for d in bundle['documents'])
    return f'{result.stdout.decode().strip()} {len(payload)} bytes {dict(counts)}'


if __name__ == '__main__':
    LOG.parent.mkdir(parents=True, exist_ok=True)
    try:
        message = publish()
    except Exception as error:
        message = f'failed {error}'
        raise
    finally:
        line = f'{datetime.now().astimezone().isoformat()} {message}'
        with LOG.open('a', encoding='utf-8') as log:
            print(line, file=log)
        if sys.stdout:
            print(line)
