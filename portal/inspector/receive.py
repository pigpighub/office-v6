"""Executed over SSH on Singapore. Only compiled/ belongs to this publisher."""
import ctypes
import fcntl
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shutil
import signal
import sys
from tempfile import TemporaryDirectory

root = Path('/var/lib/office-v5/aip-inspects')
live = root / 'compiled'


def inventory(directory):
    return {p.name: sha256(p.read_bytes()).hexdigest() for p in directory.iterdir()
            if not p.is_symlink() and p.is_file()}


def exchange(stage):
    if not live.exists():
        stage.rename(live)
        return
    # Both names remain present, even while replacing a non-empty directory.
    at_fdcwd, rename_exchange = -100, 2
    libc = ctypes.CDLL(None, use_errno=True)
    if libc.renameat2(at_fdcwd, bytes(stage), at_fdcwd, bytes(live), rename_exchange):
        err = ctypes.get_errno()
        raise OSError(err, os.strerror(err))


def commit(current, expected, changes):
    stamp = root / '.synced'
    if not changes and current == expected:
        actual = inventory(live)
        if actual == expected:
            stamp.touch(mode=0o600)
            return actual
    with TemporaryDirectory(dir=root, prefix='.incoming-') as tmp:
        stage = Path(tmp)
        for name in expected:
            if not re.fullmatch(r'[0-9a-f]{64}\.json', name):
                raise ValueError('Invalid export filename')
            dest = stage / name
            if name in changes:
                dest.write_bytes(changes[name].encode('utf-8'))
            elif current.get(name) == expected[name]:
                shutil.copyfile(live / name, dest)
            else:
                raise ValueError('Missing export')
        if inventory(stage) != expected:
            raise ValueError('Staged export checksums differ')
        exchange(stage)
        # After RENAME_EXCHANGE, temporary directory cleanup removes the old set.
        try:
            actual = inventory(live)
            if actual != expected:
                raise ValueError('Published export checksums differ')
            stamp.touch(mode=0o600)
            return actual
        except Exception:
            if stage.exists():
                exchange(stage)
            else:
                live.rename(stage)
            raise


def receive():
    if live.is_symlink():
        raise ValueError('Unexpected compiled symlink')
    current = inventory(live) if live.exists() else {}
    print(json.dumps(current), flush=True)
    line = sys.stdin.buffer.readline()
    if not line.endswith(b'\n'):
        raise EOFError('Incomplete upload')
    expected, changes = json.loads(line)
    if not expected or set(changes) - set(expected):
        raise ValueError('Invalid file list')
    actual = commit(current, expected, changes)
    print(json.dumps(dict(checksums=actual, transferred=len(changes),
                          synced_ns=(root / '.synced').stat().st_mtime_ns,
                          inode=live.stat().st_ino)), flush=True)


if __name__ == '__main__':
    os.umask(0o077)
    signal.alarm(45)
    # A disconnected sender may be retrying while its old session shuts down.
    with (root / '.sync.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        receive()
