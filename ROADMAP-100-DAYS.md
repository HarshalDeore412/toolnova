# ToolNova: 100-Day Tool Expansion Plan

**Planning window:** 100 days from approval  
**Current catalogue:** 64 tools across six categories  
**Target:** Add up to 36 well-tested tools, prioritising high-intent utility searches and useful clusters.

## How to interpret demand

This is a product-priority roadmap, not a claim of verified monthly search volumes. The ranking is based on recurring tool categories visible across established online-tool products and current competitor catalogues: PDF conversion/management, image conversion, text utilities, developer tools, and SEO utilities. Validate exact query demand and country mix in Google Search Console, Google Trends, and a keyword research tool before investing in large integrations.

## Priority 1 — PDF tools (Days 1–25)

1. **Merge PDF** — combine multiple PDFs in a chosen order.
2. **Split PDF** — extract page ranges or individual pages.
3. **Compress PDF** — offer selectable compression levels and report before/after size.
4. **PDF to JPG/PNG** — render pages to images with selectable DPI.
5. **JPG/PNG to PDF** — combine images into a paginated PDF.
6. **Rotate and reorder PDF pages** — rotate selected pages and rearrange page order.
7. **PDF watermark tool** — add text/image watermarks with position and opacity controls.
8. **PDF page extractor** — export selected pages as a new PDF.

**Implementation note:** Use a browser-side PDF library where possible. Clearly disclose browser memory limits. Do not promise perfect PDF-to-Word fidelity; treat that as a separate, more complex project.

## Priority 2 — Image and document tools (Days 26–45)

9. **WebP to JPG/PNG converter** — include transparent-background handling.
10. **HEIC to JPG converter** — validate browser codec support and provide a fallback path.
11. **AVIF converter** — convert supported images to JPG, PNG or WebP.
12. **Image watermark tool** — batch text or logo watermarking.
13. **Image to text (OCR)** — extract editable text from images, with language selection.
14. **Favicon generator** — generate favicon sizes plus a web manifest.
15. **Passport/photo-size maker** — presets by country and print dimensions; label presets clearly.
16. **Image to PDF** — multi-image upload, ordering, page size and margins.

**Priority 2 status:** Implemented in ToolNova as eight browser-based tools. Browser codec support, CDN availability, photo-rule compliance and OCR accuracy still require real-device QA; see the release gates below.

## Priority 3 — Developer utilities (Days 46–65) — IMPLEMENTED

17. **UUID generator** — single and bulk UUID v4 generation.
18. **Hash generator** — SHA-256/SHA-512 for text and files using Web Crypto.
19. **JWT decoder** — decode header and payload locally; clearly state that decoding does not verify signatures.
20. **Regex tester** — live matches, capture groups, flags and sample presets.
21. **Cron expression builder/tester** — human-readable explanation and next-run preview.
22. **YAML to JSON converter** — bidirectional conversion with validation.
23. **XML formatter and validator** — indentation and useful parser errors.
24. **CSV to JSON / JSON to CSV** — quote-safe parsing, headers and download.

**Priority 3 status:** All eight tools are implemented as browser-based pages. Automated unit and browser QA must pass before the release gate is complete. JWT decoding does not verify signatures; cron previews use standard five-field syntax; YAML parsing loads js-yaml from a public CDN.\n\n## Priority 4 — SEO and small-business tools (Days 66–82)

25. **Meta tag generator** — title, description, canonical and social tags.
26. **Open Graph preview** — inspect supplied metadata and render a share-card preview; remote URL fetching may need a proxy because of CORS.
27. **XML sitemap generator** — generate valid sitemap XML from a list of URLs.
28. **robots.txt generator** — common crawler rules with plain-language explanations.
29. **UTM link builder** — campaign/source/medium fields, validation and copyable URLs.
30. **Invoice and quotation generator** — editable line items, tax/discount, PDF print layout and reusable business details.
31. **Email signature generator** — responsive HTML signature with copy/export.
32. **Color contrast checker** — WCAG contrast ratio, AA/AAA result and suggested accessible colors.

## Priority 5 — Calculators and everyday utilities (Days 83–92)

33. **Scientific calculator** — trigonometry, logarithms, powers and memory functions.
34. **Tip and bill splitter** — split by people, custom shares and tip percentage.
35. **Currency converter** — clearly timestamped exchange rates and a visible data source.
36. **Unix timestamp converter** — seconds/milliseconds to local/UTC date and back.

## Days 93–100 — Quality, discoverability and launch

- Test every new tool on desktop and mobile, including empty, invalid and boundary inputs.
- Add unique page titles, meta descriptions, canonical URLs, instructions, examples, FAQs and related links.
- Add every production URL to the sitemap and verify robots.txt.
- Add structured data only where it accurately represents visible page content.
- Review keyboard navigation, focus states, contrast, screen-reader labels and reduced-motion preferences.
- Check Core Web Vitals, bundle sizes, external dependencies and browser console errors.
- Submit sitemap in Google Search Console and monitor impressions, clicks, indexing and query-level CTR.
- Expand only the tools with evidence of impressions, usage or user requests.

## Release gates

A tool is not considered launched until it:
1. Works without uncaught console errors.
2. Has automated tests for normal, invalid and boundary inputs.
3. Works at common mobile widths and with keyboard navigation.
4. Explains limitations, privacy and external dependencies.
5. Has a unique SEO page and appears in its category and sitemap.

## Current catalogue audit — recommended fixes

- Replace the modulo-based password character selection with rejection-sampled cryptographic randomness and guarantee selected character classes when the requested length permits.
- Improve time-zone conversion messaging and handling for daylight-saving ambiguous/nonexistent local times.
- Replace the JavaScript whitespace cleaner with a parser-based minifier, or rename it so users do not mistake it for a production minifier.
- Improve the HTML formatter so inline scripts, styles, comments and malformed markup are not silently damaged.
- Make the CSS minifier token/string-aware; regex-only comment removal can corrupt CSS strings.
- Upgrade text word/sentence counting to Unicode-aware segmentation and grapheme counting.
- Use a real line-diff algorithm for Text Diff rather than set membership, which loses ordering and duplicate-line context.
- Improve slug conversion for non-Latin scripts and add locale-aware options.
- For image compression, show original/output sizes and percentage saved; warn that PNG output quality settings do not behave like lossy JPEG/WebP quality.
- Validate crop coordinates/dimensions and cap canvas pixel counts to reduce memory failures on very large images.
- Expand the Salary Calculator explanation: it currently subtracts entered deductions and is not a tax-regime or payroll-compliance calculator.
- Expand Percentage Calculator to include percentage change, increase/decrease and reverse percentage.
- Expand GST results to show CGST/SGST split where appropriate.
- Add loan tenure in months, amortisation schedule and prepayment scenarios to the Loan EMI Calculator.
- Add inclusive-day option to Date Difference Calculator and clarify the reading-time/word-count conventions.
- Keep QR code dependency status visible; the current generator requires a third-party CDN to load.
- Add a manual QA checklist for browser compatibility, accessibility, privacy claims, and mobile performance.

