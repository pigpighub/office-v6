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

from tenant_ctl import HERE, USERS, VERSION, fingerprint, registry

ASSETS = {
    "/": ("workbench.html", "text/html"),
    "/workbench.html": ("workbench.html", "text/html"),
    "/workbench.js": ("workbench.js", "text/javascript"),
}


class TenantServer(ThreadingMixIn, HTTPServer):
    # server_close joins non-daemon workers, including in-flight settlement.
    daemon_threads = False
    request_queue_size = 32


def control(tenant, action, digest):
    command = "bill" if action == "quota" else action
    env = os.environ.copy()
    if tenant not in USERS:
        env["OFFICE_SANDBOX_REQUEST_DIGEST"] = digest
    result = subprocess.run([sys.executable, "-B", str(HERE / "tenant_ctl.py"), command, tenant],
                            capture_output=True, text=True, start_new_session=True, env=env)
    if result.returncode == 3:
        return 401, {"error": "Unauthorized"}
    if result.returncode == 4:
        return 429, dict(exit_code=4, **json.loads(result.stderr))
    if result.returncode == 5:
        return 409, {"error": "No registered AIP"}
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
        self.send_body(status, "application/json", json.dumps(data, ensure_ascii=False).encode(),
                       **headers)

    def send_body(self, status, mime, body, **headers):
        self.send_response(status)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'none'; script-src 'self'; "
                         "style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; "
                         "frame-ancestors 'none'; form-action 'none'")
        for key, value in headers.items():
            self.send_header(key, value)
        # Logout can cancel a poll while the CLI is finishing a transaction.
        try:
            self.end_headers()
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            self.close_connection = True

    def dispatch(self):
        if self.path in ASSETS or self.path == "/health":
            if self.command != "GET":
                return self.reply(405, {"error": "Method not allowed"}, Allow="GET")
            if self.path in ASSETS:
                file, mime = ASSETS[self.path]
                return self.send_body(200, mime, (HERE / file).read_bytes())
            return self.reply(200, {"status": "ok", "version": VERSION})

        route = re.fullmatch(r"/tenants/([^/?]+)(/.*)?", self.path)
        if not route and self.path != "/me":
            return self.reply(404, {"error": "Not found"})
        auth = self.headers.get_all("Authorization", [])
        matches = []
        if len(auth) == 1:
            scheme, _, token = auth[0].partition(" ")
            if scheme.lower() == "bearer" and token and token.isascii():
                digest = fingerprint(token)
                expected = {name: item["digest"] for name, item in registry().items()}
                expected.update(self.server.tokens)
                matches = [name for name, value in expected.items()
                           if value and secrets.compare_digest(value, digest)]
        if len(matches) != 1:
            return self.reply(401, {"error": "Unauthorized"}, **{"WWW-Authenticate": "Bearer"})
        owner = matches[0]
        if route and owner != route[1]:
            return self.reply(403, {"error": "Forbidden"})
        action = route[2] if route else "/me"
        if route and action not in ("/catalog", "/quota", "/bill", "/run-inspect"):
            return self.reply(404, {"error": "Not found"})
        action = action[1:]
        method = "POST" if action == "run-inspect" else "GET"
        if self.command != method:
            return self.reply(405, {"error": "Method not allowed"}, Allow=method)
        lengths = self.headers.get_all("Content-Length", [])
        if "Transfer-Encoding" in self.headers or lengths not in ([], ["0"]):
            return self.reply(400, {"error": "Expected empty body"})
        if action == "me":
            return self.reply(200, {"tenant": owner})
        self.reply(*control(owner, action, digest))

    do_GET = do_POST = dispatch


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--version", action="version", version="tenant-sandbox v" + VERSION)
    parser.add_argument("--port", type=int, default=0)
    args = parser.parse_args()
    if args.port != 0 and not 1024 <= args.port <= 65535:
        parser.error("use 0 or an unprivileged test port")
    os.environ.pop("OFFICE_SANDBOX_REQUEST_DIGEST", None)
    tokens = {}
    for name in USERS:
        key = name.upper().replace("-", "_") + "_TOKEN"
        token = os.environ.pop(key, None)
        if token is None:
            continue
        if not re.fullmatch(r"[A-Za-z0-9._~+/-]+=*", token) or fingerprint(token) in tokens.values():
            parser.error(f"set a distinct Bearer token in {key}")
        tokens[name] = fingerprint(token)
    if tokens and len(tokens) != len(USERS):
        parser.error("set all three example tokens or omit all three")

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
