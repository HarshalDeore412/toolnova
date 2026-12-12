#!/usr/bin/env python3
"""Normalize ToolNova's static-site URLs and add the AdSense verification tag."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
OLD = "https://harshaldeore412.github.io/toolnova"
NEW = "https://toolnova.click"
ADSENSE = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6654729011337755" crossorigin="anonymous"></script>'

adsense_tag = re.compile(
    r'<script\\b(?=[^>]*src=["\\']https://pagead2?\\.googlesyndication\\.com/pagead/js/adsbygoogle\\.js[^>]*)(?:[^>]*)>\\s*</script>',
    re.IGNORECASE | re.DOTALL,
)
head_close = re.compile(r'</head\\s*>', re.IGNORECASE)

html_count = 0
for path in ROOT.rglob("*"):
    if not path.is_file() or path.suffix.lower() not in {".html", ".xml", ".txt"}:
        continue
    if ".git" in path.parts or "node_modules" in path.parts:
        continue
    try:
        content = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        continue

    updated = content.replace(OLD, NEW)
    updated = updated.replace("/toolnova/assets/js/adsense.js", "/assets/js/adsense.js")
    if path.suffix.lower() == ".html":
        # Remove any existing copies, then put one static verification tag in <head>.
        updated = adsense_tag.sub("", updated)
        if not re.search(r'<head\\b', updated, re.IGNORECASE):
            raise SystemExit(f"HTML page has no <head>: {path}")
        updated, count = head_close.subn(ADSENSE + "\\n</head>", updated, count=1)
        if count != 1:
            raise SystemExit(f"HTML page has no closing </head>: {path}")
        html_count += 1

    if updated != content:
        path.write_text(updated, encoding="utf-8")
        print(f"Normalized {path.relative_to(ROOT)}")

print(f"AdSense verification tag inserted into {html_count} HTML pages.")
