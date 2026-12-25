# ToolNova SEO Recovery Audit — 25 December 2026

## Purpose

Record the evidence currently available before changing production SEO behavior. This is an audit baseline and action register, not a ranking forecast.

## Evidence reviewed

### Google Search Console performance export

Workbook: `toolnova.click-Performance-on-Search-2026-12-25.xlsx`

- Property: `toolnova.click`
- Search type: Web (text-based)
- Selected range: Last 3 months
- Total clicks: 0
- Total impressions: 30
- Average CTR: 0%
- Average position: 11.4 (exported value: 11.37)

The daily chart contains data only from 12–23 December 2026. The date-range selector says three months, but the export's actual recorded daily data starts on 12 December. This may reflect the property's short history or when Search Console began recording data; do not interpret this as three full months of observed activity.

#### Pages

The Pages tab contains exactly one result:

| Page | Clicks | Impressions | CTR | Position |
|---|---:|---:|---:|---:|
| `https://toolnova.click/` | 0 | 30 | 0% | 11.37 |

Important: all 30 reported impressions in this export are attributed to the homepage. No individual tool or blog URL appears in the Pages table. This is the clearest current SEO signal: Google has not yet shown measurable visibility for the site's individual landing pages in this report.

#### Queries

Six query rows were exported, all brand-related variants:

| Query | Clicks | Impressions | Position |
|---|---:|---:|---:|
| toolnova | 0 | 6 | 24.00 |
| toolnownet | 0 | 3 | 7.67 |
| toolnova.bond | 0 | 3 | 8.00 |
| toolnova.bon | 0 | 3 | 9.67 |
| toolnova pro | 0 | 2 | 8.00 |
| toolnovaplus | 0 | 1 | 10.00 |

No non-branded queries appear in this export. Search Console may omit anonymized or low-volume queries, so this does not prove that no other query was ever shown. It does show that the available query sample has no demonstrated generic discovery.

#### Countries

| Country | Impressions |
|---|---:|
| India | 14 |
| Ghana | 2 |
| Pakistan | 1 |
| Canada | 1 |
| Ethiopia | 1 |
| Malaysia | 1 |
| Oman | 1 |
| United States | 1 |
| Germany | 1 |
| Greece | 1 |
| Uzbekistan | 1 |
| Bangladesh | 1 |
| United Kingdom | 1 |
| Thailand | 1 |
| South Sudan | 1 |
| Cambodia | 1 |

India accounts for 14 of 30 impressions (46.7%). The US, UK and Canada have one impression each in this small sample. These figures are far too small to infer market demand or country-level ranking strength.

#### Devices

- Desktop: 15 impressions, average position 10.2.
- Mobile: 15 impressions, average position 12.53.
- Clicks: 0 on both.

No device-specific conclusion is reliable at this sample size. Mobile usability and performance should still be checked because half of the observed impressions are mobile.

### Search Console indexing export

Workbook: `toolnova.click-Coverage-2026-12-25 (1).xlsx`

Reported reasons and affected URL counts:

| Reason | Pages | Initial interpretation |
|---|---:|---|
| Page with redirect | 2 | Expected for redirected source URLs if the final destination is correct; inspect targets and chains |
| Alternate page with proper canonical tag | 1 | Usually expected canonical behavior; verify the selected canonical is the intended URL |
| Crawled - currently not indexed | 1 | Investigate the exact URL, content value, internal links, canonical and rendered response |

The workbook's chart shows 1 indexed and 4 not indexed in its displayed date series. It does not include the exact affected URL list in the exported issue summary. Do not guess which URL is affected.

## Repository/deployment facts checked

- Repository: `HarshalDeore412/toolnova`
- Default branch: `main`
- Latest inspected successful deployment workflow run: `51635311903`
- The deployment log reports: 40 blog articles and 6 category archives generated.
- The SEO build reports: 125 HTML pages processed and 125 sitemap URLs validated.
- Live verification in that workflow reported HTTP 200 and self-canonical checks for the homepage, blog index, PDF blog category, calculators, image tools, text tools and PDF tools.

This confirms the build pipeline generated the blog pages in that run. It does not prove Google indexed those pages or that all current live URLs remain healthy.

## Diagnosis based on current evidence

1. **Search visibility is extremely small:** 30 impressions, zero clicks, and only one page (the homepage) in the exported Pages table.
2. **No generic search discovery is demonstrated:** the six exported queries are brand variants.
3. **The homepage is currently carrying all reported visibility:** individual tool and blog pages have no rows in this export.
4. **The indexed-page issue count is not the main proven problem yet:** two redirect URLs and one correctly canonicalized alternate URL can be normal; the single crawled-not-indexed URL needs inspection.
5. **Country targeting is not yet validated:** almost half the impressions are from India, while the US, UK and Canada each have one impression. The sample is too small to judge any market.
6. **Device performance needs no special intervention based on these numbers alone:** impressions are evenly split desktop/mobile, with zero clicks on both.

The current evidence points more strongly to a lack of established non-branded visibility for individual pages than to a confirmed site-wide indexing failure. This is a working diagnosis, not proof of the algorithmic cause.

## Important strategy mismatch to resolve

The existing `SEO-KEYWORD-PLAN.md` includes India-specific high-priority targets such as GST calculator India and salary calculator India. The previously stated target markets for ToolNova SEO are the US, UK, Canada and Australia. These targets are not automatically wrong, but the geographic strategy is inconsistent and must be explicitly decided page-by-page before further keyword expansion.

The keyword plan itself says its proposed phrases are intent-led targets, not measured search volume, CPC or keyword difficulty. Treat them as hypotheses until validated using Search Console and a keyword research source.

## Action register

### A. Required Search Console evidence

- [ ] Open Indexing > Pages > Crawled - currently not indexed and record the exact URL.
- [ ] For both redirect URLs, record source and final destination.
- [ ] For the alternate canonical URL, record Google-selected canonical and user-declared canonical from URL Inspection.
- [ ] Inspect the homepage and representative high-value tool/blog URLs in URL Inspection.
- [ ] Export a longer date range once sufficient history exists, and retain separate Pages, Queries and Countries exports.
- [ ] Review Search Console query/page filters to ensure no country, page, query or search-appearance filter is active.

### B. Repository validation

- [ ] Compare all sitemap URLs against generated HTML routes.
- [ ] Check every sitemap URL returns HTTP 200 and has one correct self-canonical (unless intentionally canonicalized elsewhere).
- [ ] Check robots.txt and sitemap discovery.
- [ ] Review page titles and meta descriptions for duplication, truncation and search-intent mismatch.
- [ ] Review the 40 article pages and priority tool pages for actual task usefulness, unique examples and accurate feature claims.
- [ ] Verify the recurring /blog/ route against the current live deployment, not only a prior workflow log.
- [ ] Identify pages that are orphaned or only discoverable through the sitemap rather than contextual internal links.

### C. Optimization order after evidence arrives

1. Fix confirmed technical defects only.
2. Establish crawlable, useful, internally linked landing pages for the strongest tools.
3. Research specific non-branded queries and country intent for each selected tool.
4. Improve pages with a real chance to satisfy those queries better than current results.
5. Consolidate overlapping pages instead of creating near-duplicates.
6. Measure changes using page/query-level Search Console data over a meaningful period.

## Guardrails

- Do not noindex or delete pages based only on low impressions.
- Do not force indexing of redirect sources or valid alternate canonical URLs.
- Do not add keyword volume or difficulty estimates without a source.
- Do not mass-generate articles or rewrite all tools in one batch.
- Do not promise first-page rankings or traffic outcomes.
- Keep changes in a branch, test them, and review the pull request before merging.


## Follow-up repository inspection — 25 December 2026

### Sitemap and blog generation discrepancy resolved

The committed `sitemap.xml` snapshot on `main` contains 77 URLs and the committed `blog/index.html` snapshot currently shows one article. However, inspection of `.github/workflows/deploy.yml` and `scripts/prepare-site.py` explains the discrepancy:

- The deploy workflow runs `python3 scripts/prepare-site.py` before uploading the Pages artifact.
- `prepare-site.py` invokes `scripts/build-blog.py`.
- `build-blog.py` generates the article pages, category archives and blog index from the `POSTS` registry.
- `prepare-site.py` then scans the actual generated HTML files and rewrites `sitemap.xml` from those files.
- The workflow validates the generated article count against the source registry and requires the blog category URLs in the generated sitemap.

Therefore, the committed sitemap/blog files are pre-build snapshots; the deployment process is designed to generate the full published set. The earlier successful deployment log's 40 articles and 125 sitemap URLs is consistent with this workflow. Do not manually edit the committed sitemap or blog index to add those generated URLs; fix the generator/source registry if a real generated-output defect is found.

### Current CI status for the audit branch

- ToolNova CI: completed successfully for audit branch commit `96da7d9`.
- Full Site Browser QA: running at the time of this note.
- Blog Browser QA: running at the time of this note.
- Image Browser QA: running at the time of this note.

These tests were triggered by the documentation-only audit commit. Their completion should be checked before treating the PR checks as fully green.

### Page-level source review

Representative source pages inspected:

- `/pdf-tools/pdf-compressor/`
- `/text-tools/word-counter/`
- `/calculators/gst-calculator/`
- Homepage and blog index.

The individual tool pages contain tool-specific titles, descriptions, a live interface mount point, basic usage instructions, privacy/processing notes and FAQs. The PDF compressor description discloses its image-based compression limitations in the blog source registry. The word counter and GST calculator have short generic FAQ and usage sections in their base HTML; the deploy-time SEO build injects further tool-specific quick-intro and guide content from `scripts/tool_content.py` and validates minimum visible text and required walkthrough/FAQ content.

The homepage currently targets the broad phrase "free online tools" and lists six unrelated categories plus a WhatsApp CRM workspace. This may be too broad to establish a distinct search-intent proposition. Do not rewrite the homepage until keyword research establishes the strongest category/use-case to emphasize.

### Confirmed facts versus remaining unknowns

Confirmed:
- All 30 impressions in the supplied Pages export belong to the homepage.
- No non-branded query is present in the six supplied query rows.
- Search Console has one crawled-but-not-indexed URL, two redirect URLs and one alternate canonical URL.
- The build workflow generates blog articles and the sitemap at deploy time.

Still unknown:
- Exact URL for the crawled-but-not-indexed report.
- Whether the GSC report was exported with a page/query/country filter active.
- Whether Search Console has sufficient history to show any individual tool/blog page impressions.
- Which tool/category query clusters have viable demand and manageable competition.
- Whether Google has selected the expected canonical for each important URL.


## Current blocker

The current Search Console exports show only aggregate issue counts, not the exact affected URLs. URL-level indexing fixes remain evidence-gated. The performance export is complete enough to establish that all 30 impressions are attributed to the homepage, but query/page-level prioritization requires more history and subsequent data.


## Search Console follow-up: crawled-not-indexed example supplied

The exact example URL for the `Crawled - currently not indexed` reason is:

- `https://toolnova.click/sitemap.xml`
- Last crawled: 13 December 2026
- Validation status: Validation Started (started 14 December 2026)

This is an XML sitemap, not a user-facing HTML landing page. It is not expected to appear as an indexed search result. Its exclusion from the page index is normal and should not be “fixed” by adding it to the index, removing it, or applying page-level indexing directives. The sitemap's purpose is URL discovery; its processing/submission status belongs in Search Console > Sitemaps.

This corrects the earlier working assumption that the one crawled-not-indexed example was a tool or blog page. The supplied example does not establish that any actual HTML page is in this issue bucket. Continue to inspect other Not indexed reason groups and verify actual important HTML URLs with URL Inspection.

Do not count this sitemap URL as an HTML page indexing failure in the SEO diagnosis.
