#!/usr/bin/env python3
"""
Pesimist — Micro-Servidor Local Opcional (stdlib Python 3, 0 dependencias)
Sirve dist/Pesimist_Portable.html en http://localhost:8775 y ofrece endpoints
de guardado automático en datos/proyecto_actual.pesimist.json con historial
en datos/versiones/ y copias diarias en datos/backups/.
"""
from __future__ import annotations

import datetime
import http.server
import json
import shutil
import socketserver
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORTABLE_HTML = ROOT / "dist" / "Pesimist_Portable.html"
DATOS_DIR = ROOT / "datos"
VERSIONS_DIR = DATOS_DIR / "versiones"
BACKUPS_DIR = DATOS_DIR / "backups"
CURRENT_FILE = DATOS_DIR / "proyecto_actual.pesimist.json"
PORT = 8775


def ensure_dirs() -> None:
    DATOS_DIR.mkdir(parents=True, exist_ok=True)
    VERSIONS_DIR.mkdir(parents=True, exist_ok=True)
    BACKUPS_DIR.mkdir(parents=True, exist_ok=True)


class PesimistHandler(http.server.BaseHTTPRequestHandler):
    def _send(self, code: int, body: bytes, content_type: str) -> None:
        self.send_response(code)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        if self.path in ("/", "/index.html"):
            if not PORTABLE_HTML.is_file():
                self._send(404, b"Falta dist/Pesimist_Portable.html. Ejecuta python3 build/build_portable.py", "text/plain; charset=utf-8")
                return
            self._send(200, PORTABLE_HTML.read_bytes(), "text/html; charset=utf-8")
            return
        if self.path == "/api/project":
            if CURRENT_FILE.is_file():
                self._send(200, CURRENT_FILE.read_bytes(), "application/json; charset=utf-8")
            else:
                self._send(404, b'{"error":"no_saved_project"}', "application/json")
            return
        self._send(404, b"Not Found", "text/plain")

    def do_POST(self) -> None:
        if self.path == "/api/project":
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length)
            try:
                json.loads(raw.decode("utf-8"))
            except Exception as exc:
                self._send(400, json.dumps({"error": str(exc)}).encode("utf-8"), "application/json")
                return
            ensure_dirs()
            CURRENT_FILE.write_bytes(raw)
            ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
            (VERSIONS_DIR / f"v_{ts}.pesimist.json").write_bytes(raw)
            day = datetime.datetime.now().strftime("%Y-%m-%d")
            daily = BACKUPS_DIR / f"backup_{day}.pesimist.json"
            if not daily.exists():
                shutil.copy2(CURRENT_FILE, daily)
            # Keep last 100 versions
            versions = sorted(VERSIONS_DIR.glob("v_*.pesimist.json"))
            for old in versions[:-100]:
                old.unlink(missing_ok=True)
            self._send(200, b'{"ok":true}', "application/json")
            return
        self._send(404, b"Not Found", "text/plain")


if __name__ == "__main__":
    ensure_dirs()
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", PORT), PesimistHandler) as httpd:
        url = f"http://127.0.0.1:{PORT}/"
        print(f"[Pesimist Server] Corriendo en {url} (Ctrl+C para detener)")
        try:
            webbrowser.open(url)
        except Exception:
            pass
        httpd.serve_forever()
