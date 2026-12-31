"""Serve the tenant sandbox API on IPv4 loopback only."""
import argparse
from http.server import BaseHTTPRequestHandler, HTTPServer
from socketserver import ThreadingMixIn
import json
import os
import re
import secrets
import signal
import subprocess
import sys

from tenant_ctl import HERE, USERS, VERSION


class TenantServer(ThreadingMixIn, HTTPServer):
    # server_close joins non-daemon workers, including in-flight settlement.
    daemon_threads = False
    request_queue_size = 32


def control(tenant, action):
    command = "bill" if action == "quota" else action
    result = subprocess.run([sys.executable, "-B", str(HERE / "tenant_ctl.py"), command, tenant],
                            capture_output=True, text=True, start_new_session=True)
    if result.returncode == 4:
        return 429, dict(exit_code=4, **json.loads(result.stderr))
    if result.returncode:
        print(result.stderr, file=sys.stderr, flush=True)
        return 500, {"error": "Sandbox command failed"}
    data = json.loads(result.stdout)
    if action == "quota":
        data = {key: data[key] for key in ("tenant", "limits", "runs", "total_seconds",
                                           "remaining_runs", "remaining_seconds")}
    return 200, data


class Handler(BaseHTTPRequestHandler):
    timeout = 5

    def log_message(self, *args):
        # Never log the request line or authorization headers.
        pass

    def reply(self, status, data, **headers):
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        for key, value in headers.items():
            self.send_header(key, value)
        self.end_headers()
        self.wfile.write(body)

    def dispatch(self):
        if self.path == "/health":
            if self.command != "GET":
                return self.reply(405, {"error": "Method not allowed"}, Allow="GET")
            return self.reply(200, {"status": "ok", "version": VERSION})

        route = re.fullmatch(r"/tenants/([^/]+)/(quota|bill|run-inspect)", self.path)
        if not route:
            return self.reply(404, {"error": "Not found"})
        tenant, action = route.groups()
        auth = self.headers.get_all("Authorization", [])
        owner = None
        if len(auth) == 1:
            scheme, _, token = auth[0].partition(" ")
            if scheme.lower() == "bearer" and token.isascii():
                for name, expected in self.server.tokens.items():
                    if secrets.compare_digest(expected, token):
                        owner = name
        if owner is None:
            return self.reply(401, {"error": "Unauthorized"}, **{"WWW-Authenticate": "Bearer"})
        if owner != tenant:
            return self.reply(403, {"error": "Forbidden"})
        method = "POST" if action == "run-inspect" else "GET"
        if self.command != method:
            return self.reply(405, {"error": "Method not allowed"}, Allow=method)
        lengths = self.headers.get_all("Content-Length", [])
        if "Transfer-Encoding" in self.headers or lengths not in ([], ["0"]):
            return self.reply(400, {"error": "Expected empty body"})
        self.reply(*control(owner, action))

    do_GET = do_POST = dispatch


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--version", action="version", version="tenant-sandbox v" + VERSION)
    parser.add_argument("--port", type=int, default=0)
    args = parser.parse_args()
    if args.port != 0 and not 1024 <= args.port <= 65535:
        parser.error("use 0 or an unprivileged test port")
    tokens = {}
    for name in USERS:
        key = name.upper().replace("-", "_") + "_TOKEN"
        token = os.environ.pop(key, "")
        if not re.fullmatch(r"[A-Za-z0-9._~+/-]+=*", token) or token in tokens.values():
            parser.error(f"set a distinct Bearer token in {key}")
        tokens[name] = token

    # Stop accepting new requests, then drain all CLI transactions.
    stopping = False

    def stop(signum, frame):
        nonlocal stopping
        stopping = True

    signal.signal(signal.SIGINT, stop)
    signal.signal(signal.SIGTERM, stop)
    with TenantServer(("127.0.0.1", args.port), Handler) as server:
        server.tokens = tokens
        server.timeout = 0.25
        print(json.dumps(dict(version=VERSION, host="127.0.0.1", port=server.server_port)),
              flush=True)
        while not stopping:
            server.handle_request()


if __name__ == "__main__":
    main()
