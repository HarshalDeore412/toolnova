# ToolNova roadmap

## Release principles
- A tool gets its own indexable URL only when it works and has been tested.
- Each page needs a unique title, description, H1, instructions, examples, FAQs and related-tool links.
- Prefer local browser processing for privacy and low infrastructure cost.
- Validate mobile layout, keyboard access, error states and calculations before release.

## Phase 1 — Calculators
Age, Percentage, BMI, Discount, GST, Loan EMI, Simple Interest, Compound Interest, Date Difference and Salary calculators.

## Phase 2 — Text tools — implemented
Word Counter, Character Counter, Case Converter, Remove Extra Spaces, Text Reverser, Duplicate Line Remover, Lorem Ipsum Generator, Text to Slug Converter, Reading Time Calculator and Text Diff Checker.

## Phase 3 — Image tools — implemented
Image Resizer, Image Compressor, JPG to PNG, PNG to JPG, Image Cropper, Image to Base64, Image Color Picker and Image Dimensions Checker.

## Phase 4 — Developer tools — implemented
JSON Formatter, JSON Validator, Base64 Encoder/Decoder, URL Encoder/Decoder, HTML Formatter, CSS Minifier and JavaScript Minifier.

## Phase 5 — Everyday tools (next)
QR Code Generator, Password Generator, Unit Converter, Time Zone Converter and Countdown Timer.

## Phase 4 implementation notes\n- Added seven developer-tool pages and a shared browser-side processing module.\n- Added JSON formatting and validation, UTF-8 Base64 conversion, URL component encoding/decoding, HTML formatting, and lightweight CSS/JavaScript minification.\n- Added automated tests and updated homepage, navigation, documentation and sitemap.\n- JavaScript minification is intentionally conservative and is not a parser-based production minifier.\n\n## Phase 3 implementation notes
- Added eight individual image-tool pages and a shared browser-side image processing module.
- Added image resizing, compression, format conversion, cropping, Base64 conversion, pixel color reading and dimension inspection.
- Added automated module tests and updated the homepage, navigation and XML sitemap.
- Run `npm test` and verify the GitHub Actions result before considering the phase verified for release.

## Phase 2 implementation notes
- Added ten individual text-tool pages and a shared browser-side text processing module.
- Added automated tests for all ten text tools.
- Updated the homepage, category navigation and XML sitemap.
- Run `npm test` and check the GitHub Actions result before considering the phase verified for release.

## Automation and growth
- GitHub Actions: run automated checks on pull requests and deploy approved changes.
- SEO: sitemap, robots.txt, canonical URLs, structured data and internal linking.
- Google Search Console: monitor indexing, impressions, clicks and queries.
- AdSense: apply only after the site has substantial original content and complies with current publisher policies.
