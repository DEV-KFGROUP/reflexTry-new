# Reflextry SEO audit — December 9, 2026

## Mobile INP follow-up — December 10, 2026

Google's shared PageSpeed report shows mobile origin INP of 314 ms for the November 10–December 7 collection window. It does not identify the responsible interaction or URL. A high Lighthouse performance score does not establish good field INP.

Implemented shared interaction fixes:

- First taps and scrolls no longer trigger a burst of five background modules. Settings load only when requested, with immediate loading feedback; early settings commands are preserved until the panel is ready.
- Achievement and level-up listeners subscribe immediately, while their heavier UI loads only when a reward occurs. Event payloads are queued so loading does not lose notifications.
- Completed results and bounded history writes remain immediate. Global achievement scans, XP, challenge checks, notifications and analytics run after the result has had a paint opportunity. Background-tab fallback prevents completed rewards from being stranded, and stale completions cannot update a new attempt's feedback.
- Pointer and key handlers no longer query the game arena's layout on every input. Arena geometry is captured at attempt start; input modality and reaction measurements remain intact.
- Achievement evaluation reuses one decoded history snapshot. A storage regression test verifies history-only scores, configuration filtering, eligibility and legacy-score precedence without repeated history decoding.
- Tool search uses deferred result updates and a memoized result subtree. Results are revealed in small batches, avoiding a large synchronous card insertion for the first search letter.
- Touch devices do not receive desktop hover-sound handlers. Level-up confetti uses one bounded worker-enabled burst after paint, respecting reduced motion.
- Functional testing caught a pre-existing number-memory last-life transition that never reached game-over/score persistence; that transition is corrected.

A controlled Chrome mobile test (412×823 viewport, 6× CPU slowdown, native taps and typing) recorded a worst sampled homepage interaction of 176 ms before and 64 ms after. Sampled tool navigation remained 40 ms. These are individual local lab interactions, not the origin's 75th-percentile field INP, and do not prove the Search Console issue has cleared. Raw samples: `reports/inp-lab-before.json` and `reports/inp-lab-after.json`.

The production build and 25 regression tests pass, including after-paint ordering, cancellation/background fallback, score preservation, keyboard behavior, SEO and tool engines. All seven final browser checks passed without runtime errors, covering a cold native settings tap, subsequent settings commands, queued achievements/level-up events, exactly-once math score saving, deferred XP and number-memory last-life persistence. The number-memory flow’s worst sampled interaction was 40 ms at 6× CPU slowdown. Toast UI also initializes on an actual toast request instead of waiting for background idle. Browser functional results are saved in `reports/inp-functional.json`.

These changes are local. Deploy, verify representative real interactions on production, then start Validate Fix in Search Console. The historical field aggregate needs new real-user visits; it cannot be reset by a local test or sitemap submission. Guidance: [Google's INP optimization guide](https://web.dev/articles/optimize-inp).

## Follow-up fixes — December 10, 2026

The remaining implementation work is complete. The original Google inspection counts below describe the live site on the audit date; local fixes do not change those stored Google records until deployment and recrawling.

- Added `/site-map`, a server-rendered directory covering every canonical page and published translation. Linked it from the shared footer.
- Added visible native-language links on every translated tool and article. Navigation and language controls only offer published translations, avoiding redirecting fallback copies.
- Removed English-only duplicate rule/benefit lists from localized tool guides and added language identifiers to their structured data. Rewrote the German aim-training guide to match the actual game.
- Corrected math tug-of-war content: five pulls to win, no countdown timer, a 650 ms wrong-answer cooldown, and the actual arithmetic topics. Removed false algebra and timer claims from metadata and instructions.
- Removed randomized initial render values from math tug-of-war, cannon battle and mental math sprint. Randomization happens when a game starts or resets, preserving matching server/client markup.
- Precomputed responsive WebP artwork, omitted the decorative hero image on mobile, and retained the artwork on larger screens. Critical text fonts preload and use optional display to avoid late swaps on slow connections.
- Fixed all contrast failures identified on the homepage. The final homepage accessibility, SEO and best-practices lab scores are 100.
- Disabled experimental full-CSS inlining: the shared stylesheet was repeated three times in the HTML/RSC payload. The measured homepage document fell from 877,701 to 225,581 bytes; gzip fell from 134,289 to 32,931 bytes (about 75% smaller). Shared CSS is now a separately cached, hashed asset. The small critical shell remains inline.
- Extended the rendered audit to verify anchor-based reachability from the homepage, visible links to hreflang targets, and broken internal links. The new crawl found and corrected two MDX link typos in the Italian warm-up guide and Vietnamese Go/No-Go guide; permanent redirects recover the old misspelled URLs.

The final rendered audit passes all 1,148 sitemap URLs, with 1,148 reachable pages, zero orphan pages and zero broken internal links. Canonicals, metadata, reciprocal hreflang, native-language body links, JSON-LD, indexing directives, legacy redirects and unknown-page 404 behavior all pass. The saved report is `reports/rendered-seo-followup-2026-12-09.json`.

The production build and all 15 SEO/tool-engine regression tests pass. Ten browser checks passed, including language navigation, no hydration errors on the corrected games, mobile/desktop artwork behavior, and a complete five-pull winning match. ESLint reports no errors; four pre-existing unused-import warnings remain in HomeClient.

The standard simulated mobile Lighthouse run measured performance 88, LCP 3.70 seconds, accessibility 100, SEO 100 and best practices 100. This remains an estimated mobile LCP concern; it is not equivalent to actual device/network throttling. The final actual-throttling run measured performance 99 and LCP/FCP 1.8 seconds, with accessibility, SEO and best practices all 100. Actual-throttling measurements are saved separately in `reports/lighthouse-actual-throttling-2026-12-09.json`. These lab results do not establish production field Core Web Vitals. Google recrawling, final indexing selection and ranking changes remain external outcomes.

Local changes have not been deployed. After deployment, check production responses and performance, then use Search Console live inspection for the historical exclusions. The supported public sitemap submission succeeded during the original audit.

## Actual Google indexing

Inspected every URL in the public sitemap using the Search Console URL Inspection API against the verified `sc-domain:reflextry.com` property. All 1,147 inspections succeeded. These are Google's stored index records, not live-test results.

| Google coverage state | URLs |
| --- | ---: |
| Submitted and indexed | 415 |
| Discovered — currently not indexed | 430 |
| URL is unknown to Google | 216 |
| Crawled — currently not indexed | 74 |
| Alternate page with proper canonical tag | 4 |
| Excluded by noindex | 3 |
| Not found (404) | 2 |
| Soft 404 | 2 |
| Page with redirect | 1 |
| Total | 1,147 |

English URLs account for 105 indexed pages out of 129. Translated URLs account for 310 indexed pages out of 1,018. The main gap is discovery and selection of translated content, rather than a sitewide robots block.

Raw per-URL report: `reports/indexing-report-2026-12-09T13-08-02-208Z.json`. The report is gitignored and includes Google coverage, crawl date, canonical selection and indexing state. Saved inspection results can be resumed without spending quota on completed URLs again.

## Historical exclusions versus current live responses

Checked all 12 URLs with stored noindex, 404, soft-404, redirect or alternate-canonical exclusions. Each currently returns HTTP 200, declares index/follow and has a self-referencing canonical. This does not prove that Google will accept the content; it establishes that the old errors are not currently reproduced by those HTTP and metadata signals.

- Old noindex: `/statistics`, `/challenges`, `/achievements`. Google's last crawls were September–October; the current pages already permit indexing. No additional noindex removal was required.
- Old 404: `/pt/memory/symbol`, `/de/memory/symbol`. Both now serve canonical translated pages.
- Old redirect: `/ja/memory/card-match`. It now serves its own canonical page.
- Alternate canonical: `/es/reflex/peripheral`, `/pt/gaming/aim`, `/fr/blog/complete-guide-memory-speed-gaming-tools`, `/ja/blog/how-we-score-reflextry-tests`. Current canonicals point to each localized page; Google previously selected English. Review translation quality and request fresh live inspection.
- Soft 404: `/de/gaming/aim`, `/multiplayer/math-tug-of-war`. Both return substantial server-rendered pages and pass the rendered SEO checks. HTTP 200 alone cannot disprove Google's soft-404 classification; request live inspection and review usefulness.

Live checks: `reports/live-google-exclusions-2026-12-09.json`.

## Search traffic and ranking opportunities

Search Console web search page data, November 9–December 6, 2026: 527 clicks and 21,102 impressions across 610 returned page rows. These are sums of page-level rows; Search Console property aggregation and anonymized query reporting can differ. Query data contains 1,504 returned rows. Average positions are historical, query-dependent observations.

| Page | Clicks | Impressions | CTR | Average position |
| --- | ---: | ---: | ---: | ---: |
| `/memory/number` | 29 | 1,516 | 1.91% | 8.59 |
| `/reflex/grid` | 75 | 1,062 | 7.06% | 7.12 |
| `/speed/click` | 2 | 1,041 | 0.19% | 9.75 |
| `/gaming` | 27 | 827 | 3.26% | 22.90 |
| `/reflex/reaction` | 0 | 391 | 0% | 15.61 |

Highest-priority query opportunities: `number memory test` (609 impressions, position 8.39), `gridshot` (454, position 7.42), `cps` (168, position 11.74), and `color memory test` (163, position 8.11). `graphing calculator` has 889 impressions and position 9.24; some impressions went to untranslated localized calculator URLs, so genuine translations must be created before those variants are republished.

Saved metrics: `reports/search-performance-2026-12-06.json`.

## Implemented fixes

- Correct server-rendered HTML language and initial navigation dictionary for translated pages. Locale headers are normalized for English document requests too.
- Permanently redirect untranslated locale copies to their English canonical while retaining published translations and query strings. Existing supported translation coverage remains in the sitemap.
- Let Next.js control document caching rather than adding blanket public cache directives to locale responses. Reading request locale in the root layout makes document routes render on demand; production TTFB and hosting caching should be monitored after deployment.
- Remove the shared hardcoded lastmod date from static pages. Blog sitemap entries use each locale's own editorial date; invalid/future dates are omitted.
- Correct repeated brand suffixes in titles on cognitive profile, mental math sprint, hearing test, mini crossword and connections.
- Improve number-memory and CPS snippets and the Gridshot title using actual query and CTR evidence. Ranking or CTR improvement is not yet measured.
- Add explicit high fetch priority for priority sketch images. Improve homepage muted text contrast and accessible language-switcher names; avoid announcing the brand logo twice beside the visible brand name.
- Replace unsupported general-purpose Indexing API submission with Search Console sitemap submission. Inspection reads only canonical sitemap URLs, supports locale filters, saves incremental results, supports resuming and includes Google canonical/coverage details. Add accessible-property and page/query performance commands. Dry runs do not authenticate or write to Google.
- Update the rendered SEO audit for actual multilingual sitemap policy, HTML language, reciprocal hreflang, metadata, JSON-LD, canonical redirects, invalid dates and indexing directives.

## Validation and external actions

- Production build and TypeScript check passed.
- All eight existing SEO regression tests passed after the metadata changes.
- Final rendered crawl: all 1,147 sitemap pages passed; 16-locale redirect probes, canonical links, hreflang, descriptions, one H1 per page, JSON-LD parsing, indexability, discovery files and unknown-page 404 behavior were checked.
- ESLint passed with four pre-existing unused-import warnings in `app/HomeClient.tsx`.
- The live homepage scored 100 SEO, 99 performance, 96 accessibility and 100 best practices in one Lighthouse mobile lab run. These are lab scores, not real-user Core Web Vitals or a sitewide ranking assessment.
- Final idle local Lighthouse measured SEO 100, accessibility 97, best practices 100 and performance 81, with LCP 4.65 seconds. Earlier local performance runs varied from 78–89 during cold image optimization and concurrent crawling; do not interpret the local/live difference as a measured production improvement. The local LCP finding remains unresolved and needs production comparison before claiming any performance improvement. Remaining contrast findings also need verification. Detailed lab reports are saved in `reports/lighthouse-live-before-2026-12-09.json` and `reports/lighthouse-local-final-2026-12-09.json`.
- Submitted `https://www.reflextry.com/sitemap.xml` through Search Console successfully. This submitted the currently public sitemap; local code changes have not been deployed.

Final rendered report: `reports/rendered-seo-2026-12-09.json`. See `GOOGLE_INDEXING_SETUP.md` for supported commands and credential setup.

## Original audit next actions (implementation items superseded above)

1. Deploy the reviewed code, then rerun the rendered audit and Lighthouse against production. Check TTFB because correct server-side locale selection changes document rendering/caching.
2. In Search Console, live-test and request indexing for the 12 historical exclusions and a small priority set of English hubs: `/puzzles`, `/classics`, `/productivity`, `/multiplayer`, and `/productivity/graphing-calculator`. The URL Inspection API cannot perform Request indexing.
3. For the 430 discovered and 216 unknown URLs, strengthen relevant crawlable internal links and prioritize useful, complete translations. Avoid creating more near-identical locale copies to inflate sitemap counts.
4. Review the 74 crawled-but-not-indexed pages individually for original value, translation quality, duplication and query intent. Investigate Google's selected canonical before changing a URL.
5. Compare CPS, number memory and Gridshot CTR/position over a comparable period after recrawling. Do not treat one-day changes as evidence.

Google decides which pages to crawl, index and rank. Sitemap submission and technically valid pages do not guarantee inclusion or a particular ranking.

Sources: [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [Indexing API eligibility](https://developers.google.com/search/apis/indexing-api/v3/using-api), [multilingual guidance](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites).
