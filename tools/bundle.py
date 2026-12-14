"""Bundle each prototype into ONE self-contained .html file in dist/.

Stylesheets, scripts, fonts and local images are inlined. Product and
slider images stay as links to the market's public storage.

Usage:  python3 tools/bundle.py
"""
import base64
import mimetypes
import os
import re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DIST = os.path.join(ROOT, "dist")

PAGES = {
    "H-tidy.html": "h-tidy.html",
    "G-sections.html": "g-sections.html",
    "F-current-categories.html": "f-current-cats.html",
    "E-quiet.html": "e-quiet.html",
    "D-merge.html": "d-merge.html",
    "A-sky.html": "a-brand-blue.html",
    "B-fresh.html": "b-fresh.html",
    "C-deals.html": "c-navy.html",
}


def data_uri(path):
    mime = "font/ttf" if path.endswith(".ttf") else mimetypes.guess_type(path)[0] or "application/octet-stream"
    with open(path, "rb") as f:
        return f"data:{mime};base64,{base64.b64encode(f.read()).decode()}"


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def inline_css(path):
    base = os.path.dirname(path)
    return re.sub(r'url\("([^"]+)"\)', lambda m: f'url("{data_uri(os.path.join(base, m.group(1)))}")', read(path))


def inline_js(path):
    return re.sub(r'"(assets/images/[^"]+)"', lambda m: f'"{data_uri(os.path.join(ROOT, m.group(1)))}"', read(path))


def script(path):
    js = inline_js(path).replace("</script", "<\\/script")
    return f"<script>\n{js}\n</script>"


def bundle(src):
    html = read(os.path.join(ROOT, src))
    html = re.sub(r'<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?">',
                  lambda m: f"<style>\n{inline_css(os.path.join(ROOT, m.group(1)))}\n</style>", html)
    return re.sub(r'<script src="([^"?]+)(?:\?[^"]*)?"></script>', lambda m: script(os.path.join(ROOT, m.group(1))), html)


os.makedirs(DIST, exist_ok=True)
for out, src in PAGES.items():
    with open(os.path.join(DIST, out), "w", encoding="utf-8") as f:
        f.write(bundle(src))
    print(out, os.path.getsize(os.path.join(DIST, out)) // 1024, "KB")
