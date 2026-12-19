#!/usr/bin/env python3
"""Mini-mock van Supabase PostgREST voor lokaal testen (alleen wat sync.js gebruikt). Serveert ook de site."""
import json, os, re, urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB = {"antwoorden": [], "examens": []}

def stand():
    last = {}
    for r in DB["antwoorden"]:
        k = (r["student"], r["vraag_id"])
        if k not in last or r["tijd"] >= last[k]["tijd"]:
            last[k] = r
    return list(last.values())

class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
    def _json(self, code, obj):
        b = json.dumps(obj).encode(); self.send_response(code)
        self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        if self.path.startswith("/config.js"):
            b = b"window.RIJRIJP_CONFIG={supabaseUrl:'http://127.0.0.1:8766',supabaseAnonKey:'test'};"
            self.send_response(200); self.send_header("Content-Type", "application/javascript"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b); return
        if not self.path.startswith("/rest/v1/"): return super().do_GET()
        u = urllib.parse.urlparse(self.path); tabel = u.path.split("/")[-1]; q = urllib.parse.parse_qs(u.query)
        rows = stand() if tabel == "stand" else list(DB.get(tabel, []))
        for k, v in q.items():
            if k in ("select", "order"): continue
            if v[0].startswith("eq."): rows = [r for r in rows if str(r.get(k)) == v[0][3:]]
        rows.sort(key=lambda r: r["tijd"])
        rng = self.headers.get("Range")
        if rng:
            a, b = map(int, rng.split("-")); rows = rows[a:b + 1]
        self._json(200, rows)
    def do_POST(self):
        tabel = self.path.split("?")[0].split("/")[-1]
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        for r in body if isinstance(body, list) else [body]:
            r["tijd"] = datetime.now(timezone.utc).isoformat(); DB[tabel].append(r)
        self.send_response(201); self.end_headers()

ThreadingHTTPServer(("127.0.0.1", 8766), H).serve_forever()
