# ToolNova

**Free online tools that are simple, fast, and accessible.**

ToolNova brings calculators, text utilities, image tools, developer utilities, and everyday tools together in one clean website.

## Release plan

The project is delivered in verified stages. Phase 1 (calculators), Phase 2 (text tools) and Phase 3 (image tools) are implemented in the repository. Developer and everyday tools remain planned until each tool is implemented and tested; we will not publish non-working placeholder tools as finished products.

## Stack

- Semantic HTML, responsive CSS, vanilla JavaScript
- Browser-first processing for privacy and low operating cost
- Static hosting compatible with GitHub Pages
- GitHub Actions for automated checks and deployment

## Run locally

```bash
python -m http.server 8000
```

Open http://localhost:8000.

## Project structure

- `index.html` — homepage
- `calculators/` — calculator category and individual pages
- `text-tools/` — text-tool category and individual pages
- `image-tools/` — image-tool category and individual pages
- `assets/css/` — shared styles
- `assets/js/` — shared scripts, calculator logic and text-tool logic
- `tests/` — automated tests
- `.github/workflows/` — CI and deployment

## Privacy

Calculations, text processing and image processing run in your browser. Images are not uploaded to a ToolNova server. Avoid entering sensitive information on shared devices.

## Roadmap

See [ROADMAP.md](ROADMAP.md). MIT licensed; see [LICENSE](LICENSE).
