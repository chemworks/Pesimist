#!/usr/bin/env python3
"""
Pesimist Portable Builder
Empaqueta src/index.html + todos sus CSS y JS modulares en un único archivo
autocontenido: dist/Pesimist_Portable.html (100% offline, listo para doble clic).
"""
from __future__ import annotations

import datetime
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "src"
DIST_DIR = ROOT / "dist"
INPUT_HTML = SRC_DIR / "index.html"
OUTPUT_HTML = DIST_DIR / "Pesimist_Portable.html"

LINK_RE = re.compile(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>', re.IGNORECASE)
SCRIPT_RE = re.compile(r'<script\s+src="([^"]+)"></script>', re.IGNORECASE)


def inline_css(match: re.Match[str]) -> str:
    rel_path = match.group(1)
    css_file = (SRC_DIR / rel_path).resolve()
    if not css_file.is_file():
        raise FileNotFoundError(f"CSS no encontrado: {css_file}")
    content = css_file.read_text(encoding="utf-8")
    return f"<style data-source=\"{rel_path}\">\n{content}\n</style>"


def inline_js(match: re.Match[str]) -> str:
    rel_path = match.group(1)
    js_file = (SRC_DIR / rel_path).resolve()
    if not js_file.is_file():
        raise FileNotFoundError(f"JS no encontrado: {js_file}")
    content = js_file.read_text(encoding="utf-8").replace("</script>", "<\\/script>")
    return f"<script data-source=\"{rel_path}\">\n{content}\n</script>"


def build() -> Path:
    if not INPUT_HTML.is_file():
        raise FileNotFoundError(f"No existe {INPUT_HTML}")

    html = INPUT_HTML.read_text(encoding="utf-8")
    html = LINK_RE.sub(inline_css, html)
    html = SCRIPT_RE.sub(inline_js, html)

    banner = (
        f"<!-- Pesimist Portable Build — generado {datetime.datetime.now().isoformat(timespec='seconds')} -->\n"
    )
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_HTML.write_text(banner + html, encoding="utf-8")
    return OUTPUT_HTML


if __name__ == "__main__":
    out = build()
    size_kb = out.stat().st_size / 1024.0
    print(f"[Pesimist] Portable generado OK: {out} ({size_kb:.1f} KB)")
