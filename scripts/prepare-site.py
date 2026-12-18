#!/usr/bin/env python3
"""Build SEO metadata, useful category copy, internal links and sitemap for ToolNova."""
from pathlib import Path
from html import escape
import json
import re
import sys
import subprocess
import xml.etree.ElementTree as ET
from urllib.parse import urljoin
from tool_content import guide_block, quick_intro_block

ROOT = Path(__file__).resolve().parents[1]
DOMAIN = "https://toolnova.click"
OLD = "https://harshaldeore412.github.io/toolnova"
LOADER = '<script defer src="/assets/js/theme.js"></script>'
AD_LOADER = '<script async src="/assets/js/ad-loader.js"></script>'
CATEGORIES = {
    "calculators": {
        "heading": "Free calculators for everyday decisions",
        "copy": "Use online calculators to work out percentages, discounts, age, BMI, dates, interest and monthly loan payments. For India-focused calculations, the GST calculator helps estimate tax-inclusive or tax-exclusive amounts, while the salary calculator provides an estimate based on the inputs you enter. Check assumptions and applicable rules before using a result for a financial decision.",
        "links": [("GST Calculator", "gst-calculator"), ("Loan EMI Calculator", "loan-emi-calculator"), ("Percentage Calculator", "percentage-calculator"), ("Salary Calculator", "salary-calculator")]
    },
    "text-tools": {
        "heading": "Free text tools for writing and editing",
        "copy": "Clean up text, count words and characters, convert letter case, compare two versions, remove duplicate lines and create URL-friendly slugs. These browser-based utilities are useful when preparing articles, website copy, documents, social posts or developer content. Review the output before publishing, especially when formatting or comparing multilingual text.",
        "links": [("Word Counter", "word-counter"), ("Character Counter", "character-counter"), ("Case Converter", "case-converter"), ("Text Diff Checker", "text-diff-checker")]
    },
    "image-tools": {
        "heading": "Free online image tools for common file tasks",
        "copy": "Resize and compress images, convert JPG, PNG, WebP, HEIC and AVIF formats where browser decoding is supported, add text or logo watermarks, extract text with OCR, generate favicon packs, prepare common passport-photo dimensions and combine multiple images into a PDF. Image processing happens in your browser. Some tools load open-source libraries and language data from public CDNs on demand. Keep original copies and review outputs before use.",
        "links": [("WebP to JPG / PNG", "webp-converter"), ("HEIC to JPG", "heic-to-jpg"), ("AVIF Converter", "avif-converter"), ("Image Watermark", "image-watermark"), ("Image to Text OCR", "image-to-text-ocr"), ("Favicon Generator", "favicon-generator"), ("Passport Photo Maker", "passport-photo-maker"), ("Image to PDF", "image-to-pdf")]
    },
    "pdf-tools": {
        "heading": "Free PDF tools to manage documents in your browser",
        "copy": "Merge PDF files, split a document into smaller files, extract selected pages, rotate or reorder pages, add a text watermark, convert PDF pages to JPG or PNG, and combine images into a PDF. ToolNova processes PDF files on your device using browser libraries; files are not uploaded to ToolNova. The PDF compressor rebuilds pages as images, so selectable text, forms, links and vector details may not be preserved.",
        "links": [("Merge PDF", "pdf-merger"), ("Compress PDF", "pdf-compressor"), ("Split PDF", "pdf-splitter"), ("PDF to JPG / PNG", "pdf-to-images")]
    },
    "developer-tools": {
        "heading": "Free browser-based developer utilities",
        "copy": "Format and validate JSON, encode or decode Base64 and URL components, format HTML, and reduce CSS or JavaScript whitespace. Generate UUID v4 identifiers and SHA-256 or SHA-512 hashes, decode JWT headers and payloads, test regular expressions, build cron schedules, convert YAML to JSON, format XML, and convert CSV and JSON. Inputs are processed locally where possible; review output and verify it in your target environment before production use.",
        "links": [("UUID Generator", "uuid-generator"), ("Hash Generator", "hash-generator"), ("JWT Decoder", "jwt-decoder"), ("Regex Tester", "regex-tester"), ("Cron Expression Builder", "cron-expression-builder"), ("YAML to JSON", "yaml-to-json"), ("XML Formatter", "xml-formatter"), ("CSV to JSON / JSON to CSV", "csv-json-converter")]
    },
    "everyday-tools": {
        "heading": "Free online utilities for everyday tasks",
        "copy": "Create QR codes, generate random passwords, convert common measurement units, compare times across time zones and run a countdown timer. These small utilities are designed for quick tasks without an account. For passwords, use a unique value for each service and store it in a trusted password manager.",
        "links": [("QR Code Generator", "qr-code-generator"), ("Password Generator", "password-generator"), ("Unit Converter", "unit-converter"), ("Time Zone Converter", "time-zone-converter")]
    }
}

TITLE_OVERRIDES = {
    "calculators/compound-interest-calculator/index.html": "Compound Interest Calculator | ToolNova",
    "calculators/date-difference-calculator/index.html": "Date Difference Calculator | ToolNova",
    "calculators/simple-interest-calculator/index.html": "Simple Interest Calculator | ToolNova",
    "pdf-tools/pdf-organizer/index.html": "PDF Page Organizer & Rotator | ToolNova",
}

def text_of(pattern, source, default=""):
    match = re.search(pattern, source, re.I | re.S)
    return re.sub(r"<[^>]+>", "", match.group(1)).strip() if match else default

def page_url(path):
    rel = path.relative_to(ROOT).as_posix()
    if rel == "index.html":
        return DOMAIN + "/"
    if rel.endswith("/index.html"):
        return DOMAIN + "/" + rel[:-10]
    return DOMAIN + "/" + rel

def inject_before_main_end(source, html):
    return re.sub(r"</main\s*>", html + "\n</main>", source, count=1, flags=re.I)

def seo_links_block(category, current_path):
    folder = ROOT / category
    links = []
    if not folder.exists():
        return ""
    for candidate in sorted(folder.glob("*/index.html")):
        if candidate == current_path:
            continue
        sibling_title = text_of(r"<h1[^>]*>(.*?)</h1>", candidate.read_text(encoding="utf-8"), candidate.parent.name.replace("-", " ").title())
        rel = Path(__import__("os").path.relpath(candidate.parent, current_path.parent)).as_posix()
        links.append((sibling_title, rel.rstrip("/") + "/"))
    if not links:
        return ""
    links = links[:7]
    items = "".join(f'<li><a href="{escape(url, quote=True)}">{escape(label)}</a></li>' for label, url in links)
    return (f'<section class="content-block seo-support" aria-label="Related {escape(category)} tools">'
            f'<h2>Related free {escape(category.replace("-", " "))} tools</h2>'
            f'<p>Explore other ToolNova utilities in this category:</p><ul class="seo-related-links">{items}</ul></section>')

def category_block(category):
    data = CATEGORIES[category]
    items = "".join(f'<li><a href="{slug}/">{escape(label)}</a></li>' for label, slug in data["links"])
    return (f'<section class="content-block seo-support"><h2>{escape(data["heading"])}</h2>'
            f'<p>{escape(data["copy"])}</p><h3>Popular {escape(category.replace("-", " "))}</h3>'
            f'<ul class="seo-related-links">{items}</ul></section>')

def add_meta(source, name, content, attr="name"):
    pattern = re.compile(rf'<meta\s+[^>]*{attr}=["\']{re.escape(name)}["\'][^>]*>', re.I)
    tag = f'<meta {attr}="{escape(name, quote=True)}" content="{escape(content, quote=True)}">'
    if pattern.search(source):
        return pattern.sub(tag, source, count=1)
    return re.sub(r"</head\s*>", tag + "\n</head>", source, count=1, flags=re.I)

def build_schema(source, url, title, description, heading):
    crumbs = []
    crumb_match = re.search(r'<div[^>]*class=["\'][^"\']*breadcrumbs[^"\']*["\'][^>]*>(.*?)</div>', source, re.I | re.S)
    if crumb_match:
        for href, label in re.findall(r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', crumb_match.group(1), re.I | re.S):
            clean = re.sub(r"<[^>]+>", "", label).strip()
            if clean:
                abs_url = urljoin(url, href)
                crumbs.append({"name": clean, "item": abs_url})
        last = re.sub(r"<[^>]+>", "", crumb_match.group(1)).split("/")[-1].strip()
        if last:
            crumbs.append({"name": last, "item": url})
    if not crumbs:
        crumbs = [{"name": "Home", "item": DOMAIN + "/"}, {"name": heading or title, "item": url}]
    schema = [{
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": title,
        "description": description,
        "url": url,
        "isPartOf": {"@type": "WebSite", "name": "ToolNova", "url": DOMAIN + "/"}
    }, {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": x["name"], "item": x["item"]} for i, x in enumerate(crumbs)]
    }]
    if url == DOMAIN + "/":
        schema.append({"@context": "https://schema.org", "@type": "WebSite", "name": "ToolNova", "url": DOMAIN + "/"})
    if url.startswith(DOMAIN + "/blog/") and url != DOMAIN + "/blog/" and "/blog/category/" not in url:
        published = re.search(r"blog-byline[^>]*>.*?(20[0-9]{2}-[0-9]{2}-[0-9]{2})", source, re.I | re.S)
        date_value = published.group(1) if published else "2026-12-13"
        schema.append({"@context": "https://schema.org", "@type": "BlogPosting", "headline": heading or title, "description": description, "datePublished": date_value, "dateModified": date_value, "author": {"@type": "Organization", "name": "ToolNova Editorial Team"}, "publisher": {"@type": "Organization", "name": "ToolNova"}, "mainEntityOfPage": {"@type": "WebPage", "@id": url}, "articleSection": "ToolNova Guides"})
    return '<script type="application/ld+json">' + json.dumps(schema, ensure_ascii=False, separators=(",", ":")) + '</script>'

subprocess.run([sys.executable, str(ROOT / "scripts" / "build-blog.py")], check=True)

html_files = sorted(ROOT.rglob("*.html"))
html_count = 0
for path in html_files:
    if ".git" in path.parts or "node_modules" in path.parts:
        continue
    source = path.read_text(encoding="utf-8")
    updated = source.replace(OLD, DOMAIN).replace("/toolnova/assets/js/adsense.js", "/assets/js/adsense.js")

    # Correct stale factual copy found during the site-wide content audit.
    updated = updated.replace("40 tools across five categories", "64 tools across six categories")
    updated = updated.replace("56 tools across six categories", "64 free tools across six categories: 10 calculators, 10 text tools, 16 image tools, 8 PDF tools, 15 developer tools and 5 everyday utilities")
    updated = updated.replace("56 working tools", "64 working tools")
    updated = updated.replace('class="card-count">7 TOOLS</span><h3>Developer Tools', 'class="card-count">15 TOOLS</span><h3>Developer Tools')
    updated = updated.replace("calculators, text tools, image tools, developer tools and everyday utilities", "calculators, text tools, image tools, PDF tools, developer tools and everyday utilities")

    rel = path.relative_to(ROOT).as_posix()
    if rel in TITLE_OVERRIDES:
        replacement_title = TITLE_OVERRIDES[rel]
        updated = re.sub(
            r"<title[^>]*>.*?</title>",
            lambda _match: "<title>" + escape(replacement_title) + "</title>",
            updated,
            count=1,
            flags=re.I | re.S,
        )
    title = text_of(r"<title[^>]*>(.*?)</title>", updated, "ToolNova — Free Online Tools")
    description = text_of(r'<meta\s+name=["\']description["\']\s+content=["\'](.*?)["\']', updated)
    heading = text_of(r"<h1[^>]*>(.*?)</h1>", updated, title)
    url = page_url(path)

    # Keep one canonical URL per page and complete social preview metadata.
    canonical_tag = f'<link rel="canonical" href="{escape(url, quote=True)}">'
    if re.search(r'<link\s+rel=["\']canonical["\'][^>]*>', updated, re.I):
        updated = re.sub(r'<link\s+rel=["\']canonical["\'][^>]*>', canonical_tag, updated, count=1, flags=re.I)
    else:
        updated = re.sub(r"</head\s*>", canonical_tag + "\n</head>", updated, count=1, flags=re.I)
    updated = add_meta(updated, "og:type", "website", "property")
    updated = add_meta(updated, "og:site_name", "ToolNova", "property")
    updated = add_meta(updated, "og:title", title, "property")
    updated = add_meta(updated, "og:description", description, "property")
    updated = add_meta(updated, "og:url", url, "property")
    updated = add_meta(updated, "twitter:card", "summary")
    updated = add_meta(updated, "twitter:title", title)
    updated = add_meta(updated, "twitter:description", description)
    updated = add_meta(updated, "theme-color", "#ffffff")

    # Keep the theme controller site-wide, but restrict AdSense to substantive pages.
    rel = path.relative_to(ROOT).as_posix()
    if not re.search(r'<script[^>]+src=["\']/assets/js/theme\.js["\']', updated, re.I):
        updated = re.sub(r"</head\s*>", LOADER + "\n</head>", updated, count=1, flags=re.I)
    is_tool_detail = (
        len(path.relative_to(ROOT).parts) == 3
        and path.name == "index.html"
        and path.parent.parent.name in CATEGORIES
    )
    is_blog_article = (
        rel.startswith("blog/")
        and rel.endswith("/index.html")
        and rel.count("/") == 2
        and "/category/" not in rel
    )
    # Remove legacy ad loaders, then apply the explicit content-page allowlist.
    updated = re.sub(
        r'<script\b[^>]*src=["\'][^"\']*(?:adsense\.js|ad-loader\.js|pagead2?\.googlesyndication\.com/pagead/js/adsbygoogle\.js)[^"\']*["\'][^>]*>\s*</script>',
        "",
        updated,
        flags=re.I | re.S,
    )
    if is_tool_detail or is_blog_article:
        updated = re.sub(r"</head\s*>", AD_LOADER + "\n</head>", updated, count=1, flags=re.I)

    # Add useful, static text and contextual internal links to category pages.
    rel = path.relative_to(ROOT).as_posix()
    if rel == "index.html":
        if 'class="seo-support seo-home"' not in updated:
            home = ('<section class="content-block seo-support seo-home"><h2>Free online tools for PDF, images, text and calculations</h2>'
                    '<p>ToolNova brings together free online PDF tools, calculators, image converters, text utilities and developer tools in one place. Merge or split PDF files, resize images, count words, calculate GST or loan EMI, format JSON and create QR codes. Most tools work directly in your browser without an account.</p>'
                    '<ul class="seo-related-links"><li><a href="/pdf-tools/">Free PDF tools</a></li><li><a href="/calculators/">Online calculators</a></li><li><a href="/image-tools/">Image tools</a></li><li><a href="/text-tools/">Text tools</a></li><li><a href="/developer-tools/">Developer tools</a></li><li><a href="/everyday-tools/">Everyday tools</a></li></ul></section>')
            updated = inject_before_main_end(updated, home)
    elif path.parent.name in CATEGORIES and path.name == "index.html":
        if 'class="content-block seo-support"' not in updated:
            updated = inject_before_main_end(updated, category_block(path.parent.name))
    elif len(path.relative_to(ROOT).parts) == 3 and path.name == "index.html" and path.parent.parent.name in CATEGORIES:
        block = seo_links_block(path.parent.parent.name, path)
        if block and 'class="content-block seo-support"' not in updated:
            updated = inject_before_main_end(updated, block)

    # Put a concise, tool-specific explanation before the interactive controls.
    if len(path.relative_to(ROOT).parts) == 3 and path.name == "index.html" and path.parent.parent.name in CATEGORIES:
        intro = quick_intro_block(path, updated)
        if intro:
            intro_pattern = r"<section\b[^>]*class=['\"][^'\"]*tool-quick-intro[^'\"]*['\"][^>]*>.*?</section>"
            if re.search(intro_pattern, updated, re.I | re.S):
                updated = re.sub(intro_pattern, lambda _match: intro, updated, count=1, flags=re.I | re.S)
            else:
                lead_pattern = r"(<p\b[^>]*class=['\"]lead['\"][^>]*>.*?</p>)"
                if re.search(lead_pattern, updated, re.I | re.S):
                    updated = re.sub(lead_pattern, lambda match: match.group(1) + intro, updated, count=1, flags=re.I | re.S)
                else:
                    updated = inject_before_main_end(updated, intro)

        guide = guide_block(path, updated)
        if guide:
            article_pattern = r"<article\b[^>]*class=['\"][^'\"]*content-block[^'\"]*['\"][^>]*>.*?</article>"
            if re.search(article_pattern, updated, re.I | re.S):
                updated = re.sub(article_pattern, lambda _match: guide, updated, count=1, flags=re.I | re.S)
            else:
                updated = inject_before_main_end(updated, guide)

    # Use the same footer navigation and site identity on every published page.
    standard_footer = (
        '<footer class="site-footer"><a class="brand" href="/"><span class="brand-mark">T</span><span>ToolNova</span></a>'
        '<p>Free online tools for PDF documents, calculations, images, text and development.</p>'
        '<nav class="footer-navigation" aria-label="Footer navigation">'
        '<a href="/">Home</a><a href="/calculators/">Calculators</a><a href="/text-tools/">Text Tools</a>'
        '<a href="/image-tools/">Image Tools</a><a href="/pdf-tools/">PDF Tools</a><a href="/blog/">Blog</a>'
        '<a href="/developer-tools/">Developer Tools</a><a href="/everyday-tools/">Everyday Tools</a>'
        '<a href="/about/">About</a><a href="/contact/">Contact</a>'
        '<a href="/privacy-policy/">Privacy</a><a href="/terms-and-conditions/">Terms</a><a href="/disclaimer/">Disclaimer</a>'
        '</nav><small>© <span id="year">2026</span> ToolNova. All rights reserved.</small></footer>'
    )
    if re.search(r"<footer\b[^>]*>.*?</footer>", updated, re.I | re.S):
        updated = re.sub(r"<footer\b[^>]*>.*?</footer>", standard_footer, updated, count=1, flags=re.I | re.S)

    # Add machine-readable page and breadcrumb context, replacing any old generated copy.
    updated = re.sub(r'<script type=["\']application/ld\+json["\'][^>]*>.*?</script>', "", updated, flags=re.I | re.S)
    schema = build_schema(updated, url, title, description, heading)
    updated = re.sub(r"</head\s*>", schema + "\n</head>", updated, count=1, flags=re.I)

    # AdSense is loaded only on allowlisted content pages above.

    if updated != source:
        path.write_text(updated, encoding="utf-8")
    html_count += 1

# Fail the build if SEO transformations were not written into the actual publishable HTML.
def visible_word_count(markup):
    visible = re.sub(r"<(script|style|noscript)\\b[^>]*>.*?</\\1>", " ", markup, flags=re.I | re.S)
    visible = re.sub(r"<[^>]+>", " ", visible)
    visible = re.sub(r"&(?:nbsp|amp|quot|#39|lt|gt);", " ", visible, flags=re.I)
    return len(re.findall(r"[A-Za-z0-9]+(?:[’'-][A-Za-z0-9]+)*", visible))

for category in CATEGORIES:
    category_page = ROOT / category / "index.html"
    markup = category_page.read_text(encoding="utf-8")
    if 'class="content-block seo-support"' not in markup:
        raise SystemExit(f"SEO build failed: {category_page.relative_to(ROOT)} has no static category content")
    if visible_word_count(markup) < 120:
        raise SystemExit(f"SEO build failed: {category_page.relative_to(ROOT)} has insufficient visible text")

for path in html_files:
    if ".git" in path.parts or "node_modules" in path.parts:
        continue
    rel = path.relative_to(ROOT).as_posix()
    parts = path.relative_to(ROOT).parts
    if len(parts) == 3 and path.name == "index.html" and parts[0] in CATEGORIES and parts[1] in __import__("tool_content").DETAILS:
        markup = path.read_text(encoding="utf-8")
        if 'class="tool-quick-intro"' not in markup or 'class="tool-guide"' not in markup:
            raise SystemExit(f"SEO build failed: {rel} is missing its generated tool guide")
        if visible_word_count(markup) < 200:
            raise SystemExit(f"SEO build failed: {rel} has insufficient visible text")

    markup = path.read_text(encoding="utf-8")
    canonicals = re.findall(r'<link\\s+rel=["\\']canonical["\\']\\s+href=["\\']([^"\\']+)["\\']', markup, re.I)
    expected = page_url(path)
    if canonicals != [expected]:
        raise SystemExit(f"SEO build failed: {rel} canonical must be exactly {expected}; found {canonicals}")
    if OLD in markup:
        raise SystemExit(f"SEO build failed: {rel} still contains the old GitHub Pages URL")

# Generate sitemap from the actual published HTML files to prevent missing pages.
urlset = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
for path in html_files:
    if ".git" in path.parts or "node_modules" in path.parts:
        continue
    loc = ET.SubElement(urlset, "url")
    ET.SubElement(loc, "loc").text = page_url(path)
ET.indent(urlset, space="  ")
(ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n' + ET.tostring(urlset, encoding="unicode") + "\n", encoding="utf-8")

css_path = ROOT / "assets/css/style.css"
css = css_path.read_text(encoding="utf-8")
css_add = """
/* Clear tool explanations shown before the interactive controls */
.tool-quick-intro{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(240px,.8fr);gap:18px;margin:22px 0 24px;padding:22px;border:1px solid var(--line);border-radius:16px;background:var(--surface-soft)}
.tool-quick-intro h2{margin:4px 0 8px;font-size:20px;color:var(--ink)}
.tool-quick-intro h3{margin:0 0 7px;font-size:15px;color:var(--ink)}
.tool-quick-intro p{margin:0;line-height:1.7;color:var(--muted)}
.tool-quick-intro .tool-section-kicker{margin:0 0 5px;color:var(--purple);font-size:11px;font-weight:800;letter-spacing:.12em}
.tool-quick-intro-example{padding:16px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
.tool-guide{margin-top:30px}
.tool-guide h2{margin:28px 0 10px;font-size:21px}
.tool-guide h2:first-child{margin-top:0}
.tool-guide p,.tool-guide li{line-height:1.75;color:var(--muted)}
.tool-guide ol{padding-left:24px}
@media(max-width:680px){.tool-quick-intro{grid-template-columns:1fr;padding:17px;gap:14px}.tool-quick-intro h2{font-size:18px}.tool-quick-intro-example{padding:14px}}
html[data-theme="dark"] .tool-quick-intro{background:var(--surface);border-color:var(--line)}

/* SEO content and contextual navigation */
.seo-support{margin:34px 0 18px;padding:24px;border:1px solid var(--line);border-radius:16px;background:var(--surface-soft)}
.seo-support h2{margin-top:0}.seo-support h3{margin:18px 0 8px;font-size:16px}
.seo-support p{max-width:900px;line-height:1.75;color:var(--muted)}
.seo-related-links{display:flex;flex-wrap:wrap;gap:9px 18px;margin:12px 0 0;padding-left:20px}
.seo-related-links li{padding:2px 0}.seo-related-links a{color:var(--purple);font-weight:700}
html[data-theme="dark"] .seo-support{background:var(--surface);border-color:var(--line)}
"""
if "/* SEO content and contextual navigation */" not in css:
    css_path.write_text(css + "\n" + css_add, encoding="utf-8")

print(f"SEO build complete: {html_count} HTML pages processed; canonical/social metadata, structured data, contextual links and sitemap generated.")
