# Google Search Console indexing and ranking

Reflextry games, tools and articles use sitemap discovery. Google's Indexing API only supports JobPosting and livestream BroadcastEvent pages; a successful notification does not mean a page was indexed.

- [Indexing API eligibility](https://developers.google.com/search/apis/indexing-api/v3/using-api)
- [Sitemap submission](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [URL Inspection API](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect)

## Existing property

The verified property is `sc-domain:reflextry.com`. The CLI uses this by default. Override it with `--site-url` or `GOOGLE_SEARCH_CONSOLE_SITE_URL` when inspecting another property. The public canonical origin remains `https://www.reflextry.com`.

## Authentication

Enable the Google Search Console API in the Google Cloud project. Use the existing service account or OAuth credentials; add the chosen identity to the relevant Search Console property with permissions appropriate to the operation. URL inspection needs full access or ownership. Sitemap submission needs permission to manage the property's sitemaps.

The CLI reads `--key`, `GOOGLE_APPLICATION_CREDENTIALS`, or an existing `service_account.json`. OAuth is available with `--oauth`. Keep credentials and token caches out of version control. Do not commit private keys or copy their contents into reports.

## Commands

```bash
# List properties accessible to the current identity.
node scripts/bulk-indexing.mjs sites

# Preview supported sitemap submission without authentication or writes.
npm run index:dry-run

# Submit the public sitemap through Search Console.
npm run index:submit

# Inspect Google's stored state for canonical URLs from the live sitemap.
npm run index:inspect -- --limit 1500

# Filter by locale without inventing untranslated URLs.
npm run index:inspect -- --lang es --limit 20
npm run index:languages

# Resume a saved report without inspecting completed URLs again.
npm run index:inspect -- --limit 1500 --resume reports/indexing-report-TIMESTAMP.json

# Fetch page and query performance for 28 days ending three days ago.
node scripts/bulk-indexing.mjs performance

# Verify the production build locally.
npm run build
npm run start -- --port 3100
npm run seo:check -- http://localhost:3100 reports/rendered-seo.json
```

Inspection reports are saved incrementally under `reports/`, which is gitignored. Each result preserves Google's coverage reason, crawl date, indexing state, user canonical and Google canonical. Inspection is read-only and does not request a fresh crawl. The CLI uses bounded concurrency and starts at most eight requests per second; quota exhaustion stops further work so a saved report can be resumed later. Check your property's remaining daily quota before a large run.

## After deployment

1. Check the production robots.txt and sitemap.xml, then rerun the rendered-page audit against the public origin.
2. Submit the sitemap once through Search Console or `npm run index:submit`.
3. In Search Console URL Inspection, test important corrected URLs live and use Request indexing where appropriate. There is no general bulk Request indexing API for these pages.
4. Review indexing exclusions separately: old noindex/404/canonical records need fresh crawling; discovered or crawled pages without indexing need investigation of usefulness, duplication, translation quality and internal discovery.
5. Compare page/query impressions, CTR and average position over comparable periods. Search Console averages are historical observations, not guaranteed future rankings.

A sitemap helps discovery; Google decides whether and when to crawl, index and rank each page. Do not submit untranslated copies, fabricate update dates, add fake structured data, or interpret an HTTP 200 API response as an indexing guarantee.
