#!/usr/bin/env python3
"""Validate the generated ToolNova sitemap against published HTML and robots.txt."""
from pathlib import Path
import re
import runpy
import xml.etree.ElementTree as ET
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
DOMAIN = "https://toolnova.click"
SITEMAP_NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
NS = {"sm": SITEMAP_NS}


def fail(message):
    raise SystemExit("Sitemap validation failed: " + message)


required_pages = [
    "index.html",
    "blog/index.html",
    "blog/category/pdf/index.html",
    "blog/category/calculators/index.html",
    "blog/category/images/index.html",
    "blog/category/developer/index.html",
    "blog/category/text/index.html",
    "blog/category/everyday/index.html",
    "sitemap.xml",
]
missing_pages = [name for name in required_pages if not (ROOT / name).is_file()]
if missing_pages:
    fail("missing required published files: " + ", ".join(missing_pages))

articles = [
    path for path in (ROOT / "blog").glob("*/index.html")
    if path.parent.name != "category"
]
posts = runpy.run_path(str(ROOT / "scripts" / "build-blog.py"))["POSTS"]
if len(articles) != len(posts):
    fail(f"expected {len(posts)} generated blog articles, found {len(articles)}")

try:
    sitemap_root = ET.parse(ROOT / "sitemap.xml").getroot()
except (ET.ParseError, OSError) as exc:
    fail(f"XML cannot be parsed: {exc}")

expected_root = f"{{{SITEMAP_NS}}}urlset"
if sitemap_root.tag != expected_root:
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

urls = set(url_list)
required_urls = {
    DOMAIN + "/",
    DOMAIN + "/blog/",
    DOMAIN + "/blog/category/pdf/",
    DOMAIN + "/blog/category/calculators/",
    DOMAIN + "/blog/category/images/",
    DOMAIN + "/blog/category/developer/",
    DOMAIN + "/blog/category/text/",
    DOMAIN + "/blog/category/everyday/",
}
missing_urls = sorted(required_urls - urls)
if missing_urls:
    fail("missing required URLs: " + ", ".join(missing_urls))

expected_blog_urls = {f"{DOMAIN}/blog/{post['slug']}/" for post in posts}
missing_blog_urls = sorted(expected_blog_urls - urls)
if missing_blog_urls:
    fail("missing published blog articles: " + ", ".join(missing_blog_urls))

canonical_pattern = re.compile(
    r"""<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']""",
    re.I,
)
for url in url_list:
    parsed = urlsplit(url)
    if parsed.scheme != "https" or parsed.netloc != "toolnova.click" or parsed.query or parsed.fragment:
        fail(f"non-canonical or off-domain URL: {url}")

    route = unquote(parsed.path)
    relative = route.strip("/")
    page = ROOT / relative / "index.html" if relative else ROOT / "index.html"
    if not page.is_file():
        fail(f"URL has no generated HTML page: {url}")

    markup = page.read_text(encoding="utf-8")
    canonicals = canonical_pattern.findall(markup)
    if canonicals != [url]:
        fail(f"URL does not match its page's unique canonical: {url}; found {canonicals}")

robots_path = ROOT / "robots.txt"
if not robots_path.is_file():
    fail("robots.txt is missing")
robots_lines = robots_path.read_text(encoding="utf-8").splitlines()
if f"Sitemap: {DOMAIN}/sitemap.xml" not in [line.strip() for line in robots_lines]:
    fail("robots.txt does not advertise the canonical sitemap")
if any(line.strip().lower() == "disallow: /" for line in robots_lines):
    fail("robots.txt blocks the entire site")

print(
    f"PASS: {len(articles)} blog articles; {len(url_list)} unique canonical sitemap URLs; "
    "all URLs map to generated HTML; robots.txt advertises the sitemap."
)
