# ToolNova

**Free online tools that are simple, fast, and accessible.**

ToolNova brings 64 free browser-first tools together across calculators, text, images, PDF management, developer utilities and everyday tasks.

## Release status

Six categories are available:
- Phase 1: 10 calculators
- Phase 2: 10 text tools
- Phase 3: 16 image tools
- Phase 4: 15 developer tools
- Phase 5: 5 everyday tools
- PDF tools: 8 PDF management and conversion tools

## Stack

- Semantic HTML, responsive CSS, vanilla JavaScript
- Browser-first processing for privacy and low infrastructure cost
- Static hosting compatible with GitHub Pages
- GitHub Actions for automated checks and deployment

## Run locally

```bash
python -m http.server 8000
```

Open http://localhost:8000.

## Project structure

- `index.html` — homepage
- `calculators/` — 10 calculator pages
- `text-tools/` — 10 text-tool pages
- `image-tools/` — 16 image-tool pages
- `developer-tools/` — 15 developer-tool pages
- `everyday-tools/` — 5 everyday-tool pages
- `assets/css/` — shared styles
- `assets/js/` — shared browser-side tool engines
- `tests/` — automated tests
- `.github/workflows/` — CI and deployment

## Privacy

Most processing runs locally in your browser. The QR Code Generator loads its QR rendering library from jsDelivr. The HEIC converter loads heic2any, OCR loads Tesseract.js and language data, the favicon pack and watermark ZIP load JSZip, and image-to-PDF loads PDF-Lib from public CDNs on demand. Selected images are processed in the browser and are not uploaded to ToolNova. Time-zone conversion uses the browser's built-in time-zone database. Avoid entering sensitive information on shared devices.

## Roadmap

Priority 3 developer tools are now included. See [ROADMAP-100-DAYS.md](ROADMAP-100-DAYS.md) for the internal development plan. MIT licensed; see [LICENSE](LICENSE).
