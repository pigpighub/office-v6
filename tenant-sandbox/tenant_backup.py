"""Bounded tenant archives. Never extract a tar member to a supplied path."""
from contextlib import contextmanager
import gzip
import hashlib
from io import BytesIO
import json
import os
from pathlib import Path
import stat
import tarfile
import zlib

MAX_INPUT = 16 << 20
MAX_ARCHIVE = 64 << 20
FLAGS = os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK


def require(ok, message):
    if not ok:
        raise RuntimeError(message)


@contextmanager
def directory(path, exclude=None):
    path = Path(path).absolute()
    require(".." not in path.parts and "\\" not in str(path), "Unsafe directory")
    fd = os.open("/", FLAGS | os.O_DIRECTORY)
    try:
        for part in path.parts[1:]:
            child = os.open(part, FLAGS | os.O_DIRECTORY, dir_fd=fd)
            os.close(fd)
            fd = child
            if exclude:
                require(not os.path.samestat(os.fstat(fd), exclude), "Sandbox state excluded")
        yield fd
    finally:
        os.close(fd)


def read_file(fd, name, limit=MAX_ARCHIVE):
    before = os.stat(name, dir_fd=fd, follow_symlinks=False)
    require(stat.S_ISREG(before.st_mode), "Link or special file")
    with os.fdopen(os.open(name, FLAGS, dir_fd=fd), "rb") as stream:
        info = os.fstat(stream.fileno())
        require(os.path.samestat(before, info) and info.st_nlink == 1, "Changed file or hard link")
        require(info.st_size <= limit, "File too large")
        data = stream.read(info.st_size + 1)
        require(len(data) == info.st_size, "File changed")
        return data


def read_aip(source, exclude=None):
    entries = {}
    remaining = MAX_INPUT

    def visit(fd, prefix, depth):
        nonlocal remaining
        require(depth <= 32, "AIP directory too deep")
        with os.scandir(fd) as items:
            for item in items:
                require(len(entries) < 1024 and "\\" not in item.name, "Invalid AIP entry")
                key = prefix + item.name
                before = item.stat(follow_symlinks=False)
                if stat.S_ISDIR(before.st_mode):
                    child = os.open(item.name, FLAGS | os.O_DIRECTORY, dir_fd=fd)
                    try:
                        require(os.path.samestat(before, os.fstat(child)), "AIP directory changed")
                        if exclude:
                            require(not os.path.samestat(os.fstat(child), exclude),
                                    "Sandbox state excluded")
                        entries[key] = None
                        visit(child, key + "/", depth + 1)
                    finally:
                        os.close(child)
                else:
                    entries[key] = read_file(fd, item.name, remaining)
                    remaining -= len(entries[key])

    with directory(source, exclude) as fd:
        visit(fd, "", 0)
    require(any(entries.get(k) is not None for k in ("aip.yaml", "aip.json")), "Missing AIP")
    return entries


def write_aip(root, entries):
    require(len(entries) <= 1024 and sum(len(v or b"") for v in entries.values()) <= MAX_INPUT,
            "AIP too large")
    require(any(entries.get(k) is not None for k in ("aip.yaml", "aip.json")), "Missing AIP")
    root.mkdir()
    root.chmod(0o755)
    for key, data in sorted(entries.items()):
        parts = key.split("/")
        require(len(parts) <= (32 if data is None else 33) and "\\" not in key
                and not {"", ".", ".."}.intersection(parts), "Unsafe AIP path")
        path = root / key
        if data is None:
            path.mkdir()
            path.chmod(0o755)
        else:
            with path.open("xb") as out:
                out.write(data)
            path.chmod(0o444)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def checksums(entries):
    return {k: digest(v) if v is not None else None for k, v in entries.items()}


def pack(path, entries, state):
    entries = {**entries, "sha256.json": json.dumps(checksums(entries)).encode()}
    buf = BytesIO()
    with tarfile.open(fileobj=buf, mode="w") as tar:
        for name, data in entries.items():
            info = tarfile.TarInfo(name)
            if data is None:
                info.type = tarfile.DIRTYPE
            info.size = len(data or b"")
            tar.addfile(info, BytesIO(data or b""))
            require(buf.tell() <= MAX_ARCHIVE, "Archive too large")
    require(buf.tell() <= MAX_ARCHIVE, "Archive too large")
    raw = gzip.compress(buf.getvalue())
    require(len(raw) <= MAX_ARCHIVE, "Archive too large")
    path = Path(path)
    with directory(path.parent, state) as fd:
        out = os.open(path.name, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW,
                      0o600, dir_fd=fd)
        try:
            with os.fdopen(out, "wb") as stream:
                stream.write(raw)
                stream.flush()
                os.fsync(stream.fileno())
        except BaseException:
            os.unlink(path.name, dir_fd=fd)
            raise
    return digest(raw)


def unpack(path, state):
    path = Path(path)
    with directory(path.parent, state) as fd:
        raw = read_file(fd, path.name)
    entries = {}
    try:
        with gzip.GzipFile(fileobj=BytesIO(raw)) as stream:
            data = stream.read(MAX_ARCHIVE + 1)
        require(len(data) <= MAX_ARCHIVE, "Archive too large")
        with tarfile.open(fileobj=BytesIO(data), mode="r:") as tar:
            for item in tar:
                key = item.name
                require(len(entries) < 1030 and key not in entries and "\\" not in key
                        and not {"", ".", ".."}.intersection(key.split("/")), "Unsafe archive path")
                require(item.type in (tarfile.REGTYPE, tarfile.AREGTYPE, tarfile.DIRTYPE)
                        and not item.issparse() and not item.linkname
                        and 0 <= item.size <= MAX_ARCHIVE, "Invalid archive entry")
                if item.isdir():
                    require(not item.size and key.startswith("workspace/"), "Invalid directory")
                    entries[key] = None
                else:
                    with tar.extractfile(item) as stream:
                        entries[key] = stream.read()
    except (tarfile.TarError, EOFError, zlib.error) as exc:
        raise RuntimeError("Invalid archive") from exc
    expected = json.loads(entries.pop("sha256.json"))
    require(checksums(entries) == expected, "SHA-256 mismatch")
    return entries, digest(raw)
