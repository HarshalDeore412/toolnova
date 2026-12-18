#!/usr/bin/env python3
"""Verify the live HTML for every URL flagged by the December 2026 ToolNova SEO audit."""
from html.parser import HTMLParser
from html import unescape
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError
import os
import re
import sys

DOMAIN = "https://toolnova.click"
CACHE_BUSTER = os.environ.get("GITHUB_SHA", "live-check")

THIN_ROUTES = [
    "/calculators/",
    "/calculators/age-calculator/",
    "/calculators/bmi-calculator/",
    "/calculators/compound-interest-calculator/",
    "/calculators/date-difference-calculator/",
    "/calculators/discount-calculator/",
    "/calculators/gst-calculator/",
    "/calculators/loan-emi-calculator/",
    "/calculators/percentage-calculator/",
    "/calculators/salary-calculator/",
    "/calculators/simple-interest-calculator/",
    "/developer-tools/base64-encoder-decoder/",
    "/developer-tools/css-minifier/",
    "/developer-tools/html-formatter/",
    "/developer-tools/javascript-minifier/",
    "/developer-tools/json-formatter/",
    "/developer-tools/json-validator/",
    "/developer-tools/url-encoder-decoder/",
    "/image-tools/",
    "/image-tools/image-color-picker/",
    "/image-tools/image-compressor/",
    "/image-tools/image-cropper/",
    "/image-tools/image-dimensions-checker/",
    "/image-tools/image-resizer/",
    "/image-tools/image-to-base64/",
    "/image-tools/jpg-to-png/",
    "/image-tools/png-to-jpg/",
    "/pdf-tools/pdf-compressor/",
    "/pdf-tools/pdf-extractor/",
    "/pdf-tools/pdf-merger/",
    "/pdf-tools/pdf-splitter/",
    "/pdf-tools/pdf-watermark/",
    "/text-tools/",
    "/text-tools/case-converter/",
    "/text-tools/character-counter/",
    "/text-tools/duplicate-line-remover/",
    "/text-tools/lorem-ipsum-generator/",
    "/text-tools/reading-time-calculator/",
    "/text-tools/remove-extra-spaces/",
    "/text-tools/text-diff-checker/",
    "/text-tools/text-reverser/",
    "/text-tools/text-to-slug-converter/",
    "/text-tools/word-counter/",
]

CANONICAL_ROUTES = [
    "/calculators/",
    "/calculators/age-calculator/",
    "/calculators/bmi-calculator/",
    "/calculators/compound-interest-calculator/",
    "/calculators/date-difference-calculator/",
    "/calculators/discount-calculator/",
    "/calculators/gst-calculator/",
    "/calculators/loan-emi-calculator/",
    "/calculators/percentage-calculator/",
    "/calculators/salary-calculator/",
    "/calculators/simple-interest-calculator/",
    "/developer-tools/",
    "/developer-tools/base64-encoder-decoder/",
    "/developer-tools/css-minifier/",
    "/developer-tools/html-formatter/",
    "/developer-tools/javascript-minifier/",
    "/developer-tools/json-formatter/",
    "/developer-tools/json-validator/",
    "/developer-tools/url-encoder-decoder/",
    "/everyday-tools/",
    "/image-tools/",
    "/image-tools/image-color-picker/",
    "/image-tools/image-compressor/",
    "/image-tools/image-cropper/",
    "/image-tools/image-dimensions-checker/",
    "/image-tools/image-resizer/",
    "/image-tools/image-to-base64/",
    "/image-tools/jpg-to-png/",
    "/image-tools/png-to-jpg/",
    "/text-tools/",
    "/text-tools/case-converter/",
    "/text-tools/character-counter/",
    "/text-tools/duplicate-line-remover/",
    "/text-tools/lorem-ipsum-generator/",
    "/text-tools/reading-time-calculator/",
    "/text-tools/remove-extra-spaces/",
    "/text-tools/text-diff-checker/",
    "/text-tools/text-reverser/",
    "/text-tools/text-to-slug-converter/",
    "/text-tools/word-counter/",
]

TITLE_EXPECTATIONS = {
    "/calculators/compound-interest-calculator/": "Compound Interest Calculator | ToolNova",
    "/calculators/date-difference-calculator/": "Date Difference Calculator | ToolNova",
    "/calculators/simple-interest-calculator/": "Simple Interest Calculator | ToolNova",
    "/pdf-tools/pdf-organizer/": "PDF Page Organizer & Rotator | ToolNova",
    "/blog/how-to-calculate-a-percentage/": "How to Calculate a Percentage | ToolNova",
    "/blog/how-to-calculate-gst-in-india/": "How to Calculate GST in India | ToolNova",
    "/blog/how-to-resize-an-image-without-losing-quality/": "Resize Images Without Losing Quality | ToolNova",
    "/blog/when-to-use-avif-webp-and-jpg/": "AVIF vs WebP vs JPG: Which Format to Use | ToolNova",
}

class VisibleText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.skip_depth = 0

    def handle_starttag(self, tag, attrs):
        if tag.lower() in ("script", "style", "noscript"):
            self.skip_depth += 1

    def handle_endtag(self, tag):
        if tag.lower() in ("script", "style", "noscript") and self.skip_depth:
            self.skip_depth -= 1

    def handle_data(self, data):
        if not self.skip_depth:
            self.parts.append(data)

def word_count(markup):
    parser = VisibleText()
    parser.feed(markup)
    text = unescape(" ".join(parser.parts))
    return len(re.findall(r"[A-Za-z0-9]+(?:[’'-][A-Za-z0-9]+)*", text))

def fetch(route):
    url = f"{DOMAIN}{route}?__seo_verify={CACHE_BUSTER}"
    request = Request(url, headers={"Cache-Control": "no-cache", "User-Agent": "ToolNova-SEO-Verification/1.0"})
    with urlopen(request, timeout=30) as response:
        if response.status != 200:
            raise RuntimeError(f"{route}: expected HTTP 200, got {response.status}")
        return response.read().decode("utf-8", "replace")

def main():
    routes = sorted(set(THIN_ROUTES) | set(CANONICAL_ROUTES) | set(TITLE_EXPECTATIONS))
    failures = []
    for route in routes:
        try:
            markup = fetch(route)
            if route in CANONICAL_ROUTES:
                canonicals = re.findall(r'<link\s+rel=["\']canonical["\']\s+href=["\']([^"\']+)["\']', markup, re.I)
                expected = DOMAIN + route
                if canonicals != [expected]:
                    failures.append(f"{route}: canonical {canonicals!r}, expected exactly [{expected!r}]")
            if route in THIN_ROUTES:
                words = word_count(markup)
                minimum = 120 if route.count("/") == 2 else 200
                if words < minimum:
                    failures.append(f"{route}: only {words} visible words; expected at least {minimum}")
            if route in TITLE_EXPECTATIONS:
                titles = re.findall(r"<title[^>]*>(.*?)</title>", markup, re.I | re.S)
                title = unescape(re.sub(r"<[^>]+>", "", titles[0])).strip() if titles else ""
                expected = TITLE_EXPECTATIONS[route]
                if title != expected or len(title) > 60:
                    failures.append(f"{route}: title {title!r}; expected {expected!r} (60 chars max)")
            print(f"CHECKED {route}")
        except (HTTPError, URLError, TimeoutError, RuntimeError) as exc:
            failures.append(f"{route}: {exc}")
    if failures:
        print("\nSEO LIVE VERIFICATION FAILED:")
        for failure in failures:
            print("- " + failure)
        return 1
    print(f"PASS: {len(routes)} live pages verified; 43 content pages, 40 self-canonicals and 8 shortened titles.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
