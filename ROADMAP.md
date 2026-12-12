# ToolNova roadmap

## Release principles
- A tool gets its own indexable URL only when it works and has been tested.
- Each page needs a unique title, description, H1, instructions, examples, FAQs and related-tool links.
- Prefer local browser processing for privacy and low infrastructure cost.
- Validate mobile layout, keyboard access, error states and calculations before release.

## Phase 1 — Calculators — implemented
Age, Percentage, BMI, Discount, GST, Loan EMI, Simple Interest, Compound Interest, Date Difference and Salary calculators (10 tools).

## Phase 2 — Text tools — implemented
Word Counter, Character Counter, Case Converter, Remove Extra Spaces, Text Reverser, Duplicate Line Remover, Lorem Ipsum Generator, Text to Slug Converter, Reading Time Calculator and Text Diff Checker (10 tools).

## Phase 3 — Image tools — implemented
Image Resizer, Image Compressor, JPG to PNG, PNG to JPG, Image Cropper, Image to Base64, Image Color Picker and Image Dimensions Checker (8 tools).

## Phase 4 — Developer tools — implemented
JSON Formatter, JSON Validator, Base64 Encoder/Decoder, URL Encoder/Decoder, HTML Formatter, CSS Minifier and JavaScript Minifier (7 tools). JavaScript minification is intentionally conservative and is not a parser-based production minifier.

## Phase 5 — Everyday tools — implemented
QR Code Generator, Password Generator, Unit Converter, Time Zone Converter and Countdown Timer (5 tools).

## Phase 5 implementation notes
- Added five individual everyday-tool pages and a shared browser-side module.
- Added QR code generation and PNG download, cryptographically random password generation, unit conversion (length, weight, volume, area, speed and temperature), time-zone conversion and a start/pause/reset countdown timer.
- Added automated tests and updated homepage, category navigation, sitemap and project documentation.
- QR generation uses the qrcode library from jsDelivr; QR content is processed locally in the browser.
- Time-zone conversion relies on the browser's Intl time-zone database. Ambiguous or nonexistent local times around daylight-saving transitions should be checked independently.

## Project verification
Run `npm test` to execute the calculator, text, image, developer and everyday tool test suites. GitHub Actions runs the same suite on repository updates.

## Future improvements
- Continue accessibility, mobile and cross-browser QA.
- Monitor indexing and search performance using Google Search Console.
- Consider additional tools based on actual user demand.
