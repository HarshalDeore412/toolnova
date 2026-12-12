#!/usr/bin/env python3
"""Normalize ToolNova's static-site URLs before publishing to its custom domain."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
OLD = "https://harshaldeore412.github.io/toolnova"
NEW = "https://toolnova.click"

# Remove duplicate inline AdSense vendor tags. The shared loader owns this script.
adsense_tag = re.compile(
    r'<script\b(?=[^>]*src=["\']https://pagead2?\.googlesyndication\.com/pagead/js/adsbygoogle\.js[^>]*)(?:[^>]*)>\s*</script>',
    re.IGNORECASE | re.DOTALL,
)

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
        updated = adsense_tag.sub("", updated)

    if updated != content:
        path.write_text(updated, encoding="utf-8")
        print(f"Normalized {path.relative_to(ROOT)}")
