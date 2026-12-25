# ToolNova SEO Recovery Audit — 25 December 2026

## Purpose

Record the evidence currently available before changing production SEO behavior. This is an audit baseline and action register, not a ranking forecast.

## Evidence reviewed

### Google Search Console performance screenshot

- Property: `toolnova.click`
- Search type: Web
- Selected range: 3 months
- Total clicks: 0
- Total impressions: 30
- Average CTR: 0%
- Average position: 11.4
- The visible daily graph begins on 12 December 2026.
- Previously shared top-query rows were all branded or brand-variant queries. No non-branded query rows were included in that extract.

Interpretation: the sample is too small to infer stable ranking performance. Average position 11.4 is an aggregate and does not mean every page ranks around position 11.4. The next analysis needs the Pages and Queries exports for the same date range.

### Search Console indexing export

Workbook: `toolnova.click-Coverage-2026-12-25.xlsx`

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

## Important strategy mismatch to resolve

The existing `SEO-KEYWORD-PLAN.md` includes India-specific high-priority targets such as GST calculator India and salary calculator India. The previously stated target markets for ToolNova SEO are the US, UK, Canada and Australia. These targets are not automatically wrong, but the geographic strategy is inconsistent and must be explicitly decided page-by-page before further keyword expansion.

The keyword plan itself says its proposed phrases are intent-led targets, not measured search volume, CPC or keyword difficulty. Treat them as hypotheses until validated using Search Console and a keyword research source.

## Action register

### A. Required Search Console evidence

- [ ] Export Performance > Search results > Pages for the last 3 months.
- [ ] Export Performance > Search results > Queries for the last 3 months.
- [ ] Include country breakdown for US, UK, Canada and Australia.
- [ ] Open Indexing > Pages > Crawled - currently not indexed and record the exact URL.
- [ ] For both redirect URLs, record source and final destination.
- [ ] For the alternate canonical URL, record Google-selected canonical and user-declared canonical from URL Inspection.

### B. Repository validation

- [ ] Compare all sitemap URLs against generated HTML routes.
- [ ] Check every sitemap URL returns HTTP 200 and has one correct self-canonical (unless intentionally canonicalized elsewhere).
- [ ] Check robots.txt and sitemap discovery.
- [ ] Review page titles and meta descriptions for duplication, truncation and search-intent mismatch.
- [ ] Review the 40 article pages and priority tool pages for actual task usefulness, unique examples and accurate feature claims.
- [ ] Verify the recurring /blog/ route against the current live deployment, not only a prior workflow log.

### C. Optimization order after evidence arrives

1. Fix confirmed technical defects only.
2. Prioritize pages already receiving non-branded impressions.
3. Improve pages ranking around positions 5–20 where content and tool usefulness can be materially improved.
4. Consolidate overlapping pages instead of creating near-duplicates.
5. Research country-specific search intent before assigning keyword targets.
6. Measure changes using page/query-level Search Console data.

## Guardrails

- Do not noindex or delete pages based only on low impressions.
- Do not force indexing of redirect sources or valid alternate canonical URLs.
- Do not add keyword volume or difficulty estimates without a source.
- Do not mass-generate articles or rewrite all tools in one batch.
- Do not promise first-page rankings or traffic outcomes.
- Keep changes in a branch, test them, and review the pull request before merging.

## Current blocker

The available Search Console workbook contains issue counts but not the exact affected URL list. The supplied performance screenshot contains aggregate metrics but not the Pages export. URL-level fixes and prioritization therefore remain evidence-gated.
