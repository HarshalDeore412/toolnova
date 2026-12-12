# ToolNova

**Free online tools that are simple, fast, and accessible.**

ToolNova brings calculators, text utilities, image tools, developer utilities, and everyday tools together in one clean website.

## Release plan

The project is delivered in verified stages. Phases 1–4 are implemented: calculators, text tools, image tools and developer tools. Phase 5 everyday tools remains planned until each tool is implemented and tested.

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
- `image-tools/` — image-tool category and individual pages\n- `developer-tools/` — developer-tool category and individual pages
- `assets/css/` — shared styles
- `assets/js/` — shared scripts, calculator, text, image and developer-tool logic
- `tests/` — automated tests
- `.github/workflows/` — CI and deployment

## Privacy

Calculations, text processing and image processing run in your browser. Images are not uploaded to a ToolNova server. Avoid entering sensitive information on shared devices.

## Roadmap

See [ROADMAP.md](ROADMAP.md). MIT licensed; see [LICENSE](LICENSE).
