#!/usr/bin/env python3
"""Validate the committed ToolNova sitemap against every published indexable page."""
from pathlib import Path
import re
import runpy
import xml.etree.ElementTree as ET
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
DOMAIN = "https://toolnova.click"
SITEMAP_NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
NS = {"sm": SITEMAP_NS}
CANONICAL_RE = re.compile(r"""<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']""", re.I)


def fail(message):
    raise SystemExit("Sitemap validation failed: " + message)


def page_url(path):
    relative = path.relative_to(ROOT).as_posix()
    if relative == "index.html":
        return DOMAIN + "/"
    if relative.endswith("/index.html"):
        return DOMAIN + "/" + relative[:-10]
    return DOMAIN + "/" + relative


def is_noindex(markup):
    for tag in re.findall(r"<meta\b[^>]*>", markup, re.I):
        name = re.search(r"""\bname=["']([^"']+)["']""", tag, re.I)
        content = re.search(r"""\bcontent=["']([^"']*)["']""", tag, re.I)
        if name and content and name.group(1).lower() in ("robots", "googlebot"):
            if "noindex" in {item.strip().lower() for item in content.group(1).split(",")}:
                return True
    return False


required_pages = [
    "index.html", "blog/index.html",
    "blog/category/pdf/index.html",
    "blog/category/calculators/index.html",
    "blog/category/images/index.html",
    "blog/category/developer/index.html",
    "blog/category/text/index.html",
    "blog/category/everyday/index.html",
    "sitemap.xml", "robots.txt",
]
missing_pages = [name for name in required_pages if not (ROOT / name).is_file()]
if missing_pages:
    fail("missing required published files: " + ", ".join(missing_pages))

posts = runpy.run_path(str(ROOT / "scripts" / "build-blog.py"))["POSTS"]
articles = [
    path for path in (ROOT / "blog").glob("*/index.html")
    if path.parent.name != "category"
]
if len(articles) != len(posts):
    fail(f"expected {len(posts)} generated blog articles, found {len(articles)}")

# Derive the expected URL set from the final site files. This catches both
# omitted new pages and stale sitemap entries for removed or noindex pages.
expected_urls = set()
for page in ROOT.rglob("*.html"):
    if ".git" in page.parts or "node_modules" in page.parts:
        continue
    markup = page.read_text(encoding="utf-8")
    if is_noindex(markup):
        continue
    expected = page_url(page)
    canonicals = CANONICAL_RE.findall(markup)
    if canonicals != [expected]:
        fail(f"{page.relative_to(ROOT)} must have exactly one self-canonical {expected}; found {canonicals}")
    expected_urls.add(expected)

try:
    sitemap_root = ET.parse(ROOT / "sitemap.xml").getroot()
except (ET.ParseError, OSError) as exc:
    fail(f"committed root sitemap.xml cannot be parsed: {exc}")

if sitemap_root.tag != f"{{{SITEMAP_NS}}}urlset":
    fail(f"unexpected root element {sitemap_root.tag!r}")
url_nodes = sitemap_root.findall("sm:url", NS)
if len(url_nodes) != len(list(sitemap_root)):
    fail("contains elements outside the standard urlset/url structure")

url_list = []
for node in url_nodes:
    loc_nodes = node.findall("sm:loc", NS)
    if len(node) != 1 or len(loc_nodes) != 1 or not (loc_nodes[0].text or "").strip():
        fail("each url must contain exactly one non-empty loc element")
    url_list.append(loc_nodes[0].text.strip())

if not url_list:
    fail("contains no URLs")
if len(url_list) != len(set(url_list)):
    fail("contains duplicate URLs")

for url in url_list:
    parsed = urlsplit(url)
    if parsed.scheme != "https" or parsed.netloc != "toolnova.click" or parsed.query or parsed.fragment:
        fail(f"non-canonical or off-domain URL: {url}")
    if not parsed.path.endswith("/") and parsed.path != "/":
        fail(f"URL must use the canonical trailing-slash route: {url}")

actual_urls = set(url_list)
missing_urls = sorted(expected_urls - actual_urls)
stale_urls = sorted(actual_urls - expected_urls)
if missing_urls:
    fail("committed sitemap is missing published indexable pages: " + ", ".join(missing_urls))
if stale_urls:
    fail("committed sitemap contains stale, missing or noindex pages: " + ", ".join(stale_urls))

robots_lines = (ROOT / "robots.txt").read_text(encoding="utf-8").splitlines()
if f"Sitemap: {DOMAIN}/sitemap.xml" not in [line.strip() for line in robots_lines]:
    fail("robots.txt does not advertise the canonical root sitemap")
if any(line.strip().lower() == "disallow: /" for line in robots_lines):
    fail("robots.txt blocks the entire site")

print(
    f"PASS: committed sitemap covers all {len(expected_urls)} published indexable HTML pages; "
    f"{len(posts)} blog articles; URLs are unique, canonical and advertised by robots.txt."
)
