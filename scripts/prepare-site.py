#!/usr/bin/env python3
"""Build SEO metadata, useful category copy, internal links and sitemap for ToolNova."""
from pathlib import Path
from html import escape, unescape
import json
import re
import sys
import subprocess
import xml.etree.ElementTree as ET
from urllib.parse import urljoin
from tool_content import DETAILS, FAQS, HOW_TO, guide_block, quick_intro_block

ROOT = Path(__file__).resolve().parents[1]
DOMAIN = "https://toolnova.click"
OLD = "https://harshaldeore412.github.io/toolnova"
LOADER = '<script defer src="/assets/js/theme.js"></script>'
AD_LOADER = '<script async src="/assets/js/ad-loader.js"></script>'
CATEGORIES = {
    "calculators": {
        "heading": "Free calculators for everyday decisions",
        "copy": "ToolNova’s free online calculators help you check everyday numbers without installing an app or creating an account. Calculate percentages and discounts, estimate age and BMI, compare dates, work out simple or compound interest, estimate loan EMIs, and explore GST and salary calculations. Each calculator is designed around clear inputs and an immediate result, so you can test different scenarios and understand how changing one value affects the outcome. For a useful estimate, enter accurate figures and check the units, compounding frequency, tax treatment and time period before comparing results. Loan, salary, GST and interest calculations are illustrative rather than financial, tax or legal advice; actual amounts can depend on lender terms, current rules, deductions and other conditions. Use the result as a starting point, then confirm important decisions with the relevant provider or official source.",
        "links": [("GST Calculator", "gst-calculator"), ("Loan EMI Calculator", "loan-emi-calculator"), ("Percentage Calculator", "percentage-calculator"), ("Salary Calculator", "salary-calculator")]
    },
    "text-tools": {
        "heading": "Free text tools for writing and editing",
        "copy": "ToolNova’s text utilities help prepare, inspect and transform text for documents, websites, study notes and everyday writing. Count words, characters and lines; convert text between upper, lower, title and sentence case; remove extra spaces or duplicate lines; reverse text; compare two versions; and create URL-friendly slugs. These tools are useful when editing an article, checking a short assignment, cleaning copied data or preparing labels and headings. Choose the tool that matches the task, paste or type your text, and review the result before copying it into another application. Formatting rules can behave differently with emoji, combining characters, punctuation and languages that do not use spaces between words, so treat counts as practical estimates rather than a universal linguistic measurement. For sensitive information, avoid pasting confidential material into websites unless you have checked the privacy practices and processing method. Keep an original copy when making large text changes.",
        "links": [("Word Counter", "word-counter"), ("Character Counter", "character-counter"), ("Case Converter", "case-converter"), ("Text Diff Checker", "text-diff-checker")]
    },
    "image-tools": {
        "heading": "Free online image tools for common file tasks",
        "copy": "ToolNova’s image utilities help prepare pictures for websites, forms, documents and sharing. Resize an image to a target width and height, compress a large file, crop a subject, inspect image dimensions and colours, convert supported formats such as JPG, PNG and WebP, or create a PDF from pictures. Other tools can add a watermark, extract text with OCR, generate favicon files and prepare common passport-photo layouts. Select an image from your device and check the preview and output settings before processing. Image quality depends on the original resolution, file format, browser support and chosen compression level; enlarging a small image cannot restore missing detail, and lossy conversion can reduce quality. Processing is designed to happen in your browser, although some features may load open-source libraries or language data from public CDNs. Keep an untouched original, review the exported dimensions and file size, and confirm that a photo meets the receiving organisation’s requirements before submitting it.",
        "links": [("WebP to JPG / PNG", "webp-converter"), ("HEIC to JPG", "heic-to-jpg"), ("AVIF Converter", "avif-converter"), ("Image Watermark", "image-watermark"), ("Image to Text OCR", "image-to-text-ocr"), ("Favicon Generator", "favicon-generator"), ("Passport Photo Maker", "passport-photo-maker"), ("Image to PDF", "image-to-pdf")]
    },
    "pdf-tools": {
        "heading": "Free PDF tools to manage documents in your browser",
        "copy": "ToolNova’s PDF tools cover common document tasks directly in a modern browser. Combine several files into one PDF, split a large document, extract selected pages, rotate or reorder pages, add a text watermark, convert PDF pages into images, or turn images into a PDF. For best results, use files that open correctly in a standard PDF reader and check page order, orientation and output size before downloading. Browser memory and device performance can limit how many large documents can be processed at once, so try smaller batches if a task fails. PDF compression may rebuild pages as images; this can reduce file size but may also remove selectable text, interactive forms, links, bookmarks and vector detail. Keep the original document and verify the exported file before sharing or archiving it. ToolNova processes supported PDF tasks on your device using browser libraries; the tools are not a substitute for reviewing confidential-document handling requirements.",
        "links": [("Merge PDF", "pdf-merger"), ("Compress PDF", "pdf-compressor"), ("Split PDF", "pdf-splitter"), ("PDF to JPG / PNG", "pdf-to-images")]
    },
    "developer-tools": {
        "heading": "Free browser-based developer utilities",
        "copy": "ToolNova’s developer utilities are designed for quick checks while building, debugging and maintaining websites or software. Format and validate JSON, HTML and XML; encode or decode Base64 and URL components; minify CSS or JavaScript; convert YAML to JSON and CSV to JSON or back; generate UUIDs and cryptographic hashes; inspect JWT headers and payloads; test regular expressions; and build cron expressions. These utilities can make data easier to read and help identify common syntax or formatting mistakes, but they do not replace a compiler, linter, security review or application test suite. A decoded JWT payload is not proof that a token is authentic, and a hash is only useful when the algorithm and input are understood. Treat pasted credentials, access tokens, private keys and customer data as sensitive. Use local processing where available, avoid sharing secrets, and validate generated output in the environment where it will run before deploying it.",
        "links": [("UUID Generator", "uuid-generator"), ("Hash Generator", "hash-generator"), ("JWT Decoder", "jwt-decoder"), ("Regex Tester", "regex-tester"), ("Cron Expression Builder", "cron-expression-builder"), ("YAML to JSON", "yaml-to-json"), ("XML Formatter", "xml-formatter"), ("CSV to JSON / JSON to CSV", "csv-json-converter")]
    },
    "everyday-tools": {
        "heading": "Free online utilities for everyday tasks",
        "copy": "ToolNova’s everyday utilities help with small tasks that do not need a dedicated desktop application. Create a QR code for a link or short message, generate a random password, convert common units of length, weight, temperature or volume, compare local times across time zones, and run a countdown timer. Check the selected units and destination values before using a conversion in a recipe, school assignment, workshop or travel plan; rounding and differences between measurement systems can matter. When creating a QR code, test it with a phone camera and make sure the destination is correct before printing or sharing it. Passwords should be long, unique and stored in a reputable password manager rather than reused across accounts. Time-zone results can be affected by daylight-saving changes and local rules, so confirm important meeting times with the calendar invitation or the people involved. These browser-based tools are intended for convenience and do not require an account.",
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
    # Do not cap this list: a fixed limit can leave later alphabetic tools without an incoming contextual link.
    items = "".join(f'<li><a href="{escape(url, quote=True)}">{escape(label)}</a></li>' for label, url in links)
    return (f'<section class="content-block seo-support" aria-label="Related {escape(category)} tools">'
            f'<h2>Related free {escape(category.replace("-", " "))} tools</h2>'
            f'<p>Explore other ToolNova utilities in this category:</p><ul class="seo-related-links">{items}</ul></section>')

def category_block(category):
    data = CATEGORIES[category]
    # Generate the directory from actual tool folders so every tool has a crawlable path from its category page.
    folder = ROOT / category
    tool_links = []
    for candidate in sorted(folder.glob("*/index.html")):
        label = text_of(r"<h1[^>]*>(.*?)</h1>", candidate.read_text(encoding="utf-8"), candidate.parent.name.replace("-", " ").title())
        tool_links.append((label, candidate.parent.name))
    items = "".join(f'<li><a href="{escape(slug, quote=True)}/">{escape(label)}</a></li>' for label, slug in tool_links)
    return (f'<section class="content-block seo-support category-seo-copy"><h2>{escape(data["heading"])}</h2>'
            f'<p>{escape(data["copy"])}</p><h3>All {escape(category.replace("-", " "))}</h3>'
            f'<ul class="seo-related-links">{items}</ul></section>')

def add_meta(source, name, content, attr="name"):
    pattern = re.compile(rf'<meta\s+[^>]*{attr}=["\']{re.escape(name)}["\'][^>]*>', re.I)
    tag = f'<meta {attr}="{escape(name, quote=True)}" content="{escape(content, quote=True)}">'
    if pattern.search(source):
        return pattern.sub(tag, source, count=1)
    return re.sub(r"</head\s*>", tag + "\n</head>", source, count=1, flags=re.I)

def build_schema(source, url, title, description, heading):
    schema = [{
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": title,
        "description": description,
        "url": url,
        "isPartOf": {"@type": "WebSite", "name": "ToolNova", "url": DOMAIN + "/"}
    }]
    # The homepage is the root destination, not a breadcrumb trail with two
    # different labels pointing to the same URL. Omit BreadcrumbList there.
    if url != DOMAIN + "/":
        crumbs = []
        crumb_match = re.search(r'<div[^>]*class=["\'][^"\']*breadcrumbs[^"\']*["\'][^>]*>(.*?)</div>', source, re.I | re.S)
        if crumb_match:
            for href, label in re.findall(r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', crumb_match.group(1), re.I | re.S):
                clean = re.sub(r"<[^>]+>", "", label).strip()
                if clean:
                    crumbs.append({"name": clean, "item": urljoin(url, href)})
            last = re.sub(r"<[^>]+>", "", crumb_match.group(1)).split("/")[-1].strip()
            if last:
                crumbs.append({"name": last, "item": url})
        if not crumbs:
            crumbs = [{"name": "Home", "item": DOMAIN + "/"}, {"name": heading or title, "item": url}]
        schema.append({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": x["name"], "item": x["item"]} for i, x in enumerate(crumbs)]
        })
    else:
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

    # Ensure every published document declares its character encoding. Keep an
    # existing declaration unchanged; add UTF-8 immediately after <head> only
    # when a source template omitted it.
    if not re.search(r'<meta\s+charset=["\'][^"\']+["\']', updated, re.I):
        updated = re.sub(r"<head\b[^>]*>", lambda match: match.group(0) + '<meta charset="utf-8">', updated, count=1, flags=re.I)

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
                    '<p>ToolNova brings together 64 free online tools across six categories: calculators, text, images, PDFs, developer utilities and everyday tasks. Choose a dedicated tool to merge or split PDFs, resize images, count words, calculate GST or loan EMI, format JSON, or create QR codes. Each tool page explains its inputs and output so you can check whether it fits your task. Most tools work in your browser without an account; processing methods and file limits can vary by tool.</p>'
                    '<p>The WhatsApp CRM is a separate browser-based workspace for organizing prospects, importing contacts and preparing individual message drafts. It is an additional workspace and is not included in the 64-tool count; it does not send messages automatically.</p>'
                    '<ul class="seo-related-links"><li><a href="/pdf-tools/">Free PDF tools</a></li><li><a href="/calculators/">Online calculators</a></li><li><a href="/image-tools/">Image tools</a></li><li><a href="/text-tools/">Text tools</a></li><li><a href="/developer-tools/">Developer tools</a></li><li><a href="/everyday-tools/">Everyday tools</a></li></ul></section>')
            updated = inject_before_main_end(updated, home)
    elif path.parent.name in CATEGORIES and path.name == "index.html":
        # Replace older generic SEO/related-link blocks with substantive category-specific copy.
        category_copy = category_block(path.parent.name)
        if 'category-seo-copy' in updated:
            pass
        else:
            section_pattern = r"<section\b(?=[^>]*class=['\"][^'\"]*content-block[^'\"]*seo-support[^'\"]*['\"])[^>]*>.*?</section>"
            if re.search(section_pattern, updated, re.I | re.S):
                updated = re.sub(section_pattern, lambda _match: category_copy, updated, count=1, flags=re.I | re.S)
            else:
                updated = inject_before_main_end(updated, category_copy)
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
        '<a href="/privacy-policy/">Privacy</a><a href="/terms-and-conditions/">Terms</a><a href="/disclaimer/">Disclaimer</a><a href="/editorial-standards/">Editorial Standards</a>'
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
    visible = re.sub(r"<(script|style|noscript)\b[^>]*>.*?</\1>", " ", markup, flags=re.I | re.S)
    visible = re.sub(r"<[^>]+>", " ", visible)
    visible = re.sub(r"&(?:nbsp|amp|quot|#39|lt|gt);", " ", visible, flags=re.I)
    return len(re.findall(r"[A-Za-z0-9]+(?:[’'-][A-Za-z0-9]+)*", visible))

for rel, expected_title in TITLE_OVERRIDES.items():
    title_page = ROOT / rel
    markup = title_page.read_text(encoding="utf-8")
    actual_title = unescape(text_of(r"<title[^>]*>(.*?)</title>", markup))
    if actual_title != expected_title:
        raise SystemExit(f"SEO build failed: {rel} title is {actual_title!r}, expected {expected_title!r}")

for category in CATEGORIES:
    category_page = ROOT / category / "index.html"
    markup = category_page.read_text(encoding="utf-8")
    if 'category-seo-copy' not in markup or visible_word_count(markup) < 120:
        raise SystemExit(f"SEO build failed: {category_page.relative_to(ROOT)} has missing or insufficient category-specific content")
    if visible_word_count(markup) < 120:
        raise SystemExit(f"SEO build failed: {category_page.relative_to(ROOT)} has insufficient visible text")

for path in html_files:
    if ".git" in path.parts or "node_modules" in path.parts:
        continue
    rel = path.relative_to(ROOT).as_posix()
    parts = path.relative_to(ROOT).parts
    if len(parts) == 3 and path.name == "index.html" and parts[0] in CATEGORIES and parts[1] in __import__("tool_content").DETAILS:
        markup = path.read_text(encoding="utf-8")
        if 'tool-quick-intro' not in markup or 'tool-guide' not in markup:
            raise SystemExit(f"SEO build failed: {rel} is missing its generated tool guide")
        slug = parts[1]
        missing_steps = [step for step in HOW_TO[slug] if escape(step) not in markup]
        if missing_steps:
            raise SystemExit(f"SEO build failed: {rel} is missing tool-specific walkthrough steps")
        missing_faqs = [(question, answer) for question, answer in FAQS[slug] if escape(question) not in markup or escape(answer) not in markup]
        if missing_faqs:
            raise SystemExit(f"SEO build failed: {rel} is missing tool-specific FAQs")
        if visible_word_count(markup) < 200:
            raise SystemExit(f"SEO build failed: {rel} has insufficient visible text")

    markup = path.read_text(encoding="utf-8")
    canonicals = re.findall(r'<link\s+rel=["\']canonical["\']\s+href=["\']([^"\']+)["\']', markup, re.I)
    expected = page_url(path)
    if canonicals != [expected]:
        raise SystemExit(f"SEO build failed: {rel} canonical must be exactly {expected}; found {canonicals}")
    if OLD in markup:
        raise SystemExit(f"SEO build failed: {rel} still contains the old GitHub Pages URL")

    is_tool_detail = (
        len(parts) == 3
        and path.name == "index.html"
        and parts[0] in CATEGORIES
    )
    is_blog_article = (
        rel.startswith("blog/")
        and rel.endswith("/index.html")
        and rel.count("/") == 2
        and "/category/" not in rel
    )
    has_ad_loader = bool(re.search(r'<script\b[^>]*src=["\']/assets/js/ad-loader\.js["\'][^>]*>\s*</script>', markup, re.I | re.S))
    if has_ad_loader != (is_tool_detail or is_blog_article):
        raise SystemExit(f"AdSense build failed: unexpected ad-loader eligibility for {rel}")
    if re.search(r'<script\b[^>]*src=["\'][^"\']*(?:adsense\.js|pagead2?\.googlesyndication\.com/pagead/js/adsbygoogle\.js)[^"\']*["\'][^>]*>', markup, re.I | re.S):
        raise SystemExit(f"AdSense build failed: legacy or direct ad script remains on {rel}")

# Generate the sitemap from the final, publishable HTML after blog generation
# and SEO transformations. The sitemap is a build artifact, not a manually
# maintained source file; respect explicit noindex directives and self-canonicals.
sitemap_urls = []
for path in html_files:
    if ".git" in path.parts or "node_modules" in path.parts:
        continue

    markup = path.read_text(encoding="utf-8")
    noindex = False
    for meta_tag in re.findall(r"<meta\\b[^>]*>", markup, re.I):
        name_match = re.search(r"""\\bname=["']([^"']+)["']""", meta_tag, re.I)
        content_match = re.search(r"""\\bcontent=["']([^"']*)["']""", meta_tag, re.I)
        if name_match and content_match and name_match.group(1).lower() in ("robots", "googlebot"):
            directives = {item.strip().lower() for item in content_match.group(1).split(",")}
            if "noindex" in directives:
                noindex = True
                break
    if noindex:
        continue

    loc = page_url(path)
    canonicals = re.findall(r"""<link\\s+rel=["']canonical["']\\s+href=["']([^"']+)["']""", markup, re.I)
    if canonicals != [loc]:
        raise SystemExit(
            f"Sitemap build failed: {path.relative_to(ROOT)} must have exactly one self-canonical {loc}; found {canonicals}"
        )
    sitemap_urls.append(loc)

if len(sitemap_urls) != len(set(sitemap_urls)):
    raise SystemExit("Sitemap build failed: duplicate canonical URLs were generated")
if not sitemap_urls:
    raise SystemExit("Sitemap build failed: no indexable HTML pages were found")
if any(not url.startswith(DOMAIN + "/") for url in sitemap_urls):
    raise SystemExit("Sitemap build failed: a URL points outside the canonical ToolNova domain")

urlset = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
for url in sorted(sitemap_urls):
    entry = ET.SubElement(urlset, "url")
    ET.SubElement(entry, "loc").text = url
ET.indent(urlset, space="  ")
sitemap_xml = '<?xml version="1.0" encoding="UTF-8"?>\\n' + ET.tostring(urlset, encoding="unicode") + "\\n"
(ROOT / "sitemap.xml").write_text(sitemap_xml, encoding="utf-8")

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


# Homepage-specific SEO regression checks.
home_markup = (ROOT / "index.html").read_text(encoding="utf-8")
if not re.search(r'<meta\s+charset=["\']utf-8["\']', home_markup, re.I):
    raise SystemExit("SEO build failed: homepage is missing its UTF-8 charset declaration")
schema_match = re.search(r'<script type=["\']application/ld\+json["\']>(.*?)</script>', home_markup, re.I | re.S)
if not schema_match:
    raise SystemExit("SEO build failed: homepage structured data is missing")
home_schema = json.loads(schema_match.group(1))
home_types = {item.get("@type") for item in home_schema if isinstance(item, dict)}
if "WebPage" not in home_types or "WebSite" not in home_types:
    raise SystemExit("SEO build failed: homepage must include WebPage and WebSite structured data")
if "BreadcrumbList" in home_types:
    raise SystemExit("SEO build failed: homepage must not emit a self-referential breadcrumb trail")
if "not included in the 64-tool count" not in home_markup:
    raise SystemExit("SEO build failed: homepage must distinguish the WhatsApp CRM from the 64 free tools")

print(f"SEO build complete: {html_count} HTML pages processed; canonical/social metadata, structured data, contextual links and sitemap generated.")
