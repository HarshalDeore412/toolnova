# ToolNova

**Free online tools that are simple, fast, and accessible.**

ToolNova brings 40 free browser-first tools together across calculators, text, images, developer utilities and everyday tasks.

## Release status

All five planned phases are implemented:
- Phase 1: 10 calculators
- Phase 2: 10 text tools
- Phase 3: 8 image tools
- Phase 4: 7 developer tools
- Phase 5: 5 everyday tools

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
- `image-tools/` — 8 image-tool pages
- `developer-tools/` — 7 developer-tool pages
- `everyday-tools/` — 5 everyday-tool pages
- `assets/css/` — shared styles
- `assets/js/` — shared browser-side tool engines
- `tests/` — automated tests
- `.github/workflows/` — CI and deployment

## Privacy

Most processing runs locally in your browser. The QR Code Generator loads its QR rendering library from jsDelivr; the QR content itself is processed in the browser and is not sent to ToolNova. Time-zone conversion uses the browser's built-in time-zone database. Avoid entering sensitive information on shared devices.

## Roadmap

All five planned phases are complete. See [ROADMAP.md](ROADMAP.md). MIT licensed; see [LICENSE](LICENSE).
