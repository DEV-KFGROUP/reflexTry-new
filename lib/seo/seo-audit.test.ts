import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { SEO_CONFIGS } from "@/config/seo-config";
import { PUZZLE_LIST, PUZZLES_HUB_FAQS } from "@/lib/puzzles/meta";
import { FLAGSHIP_TOOLS_META } from "@/lib/flagship-tools-meta";
import { fitMetaDescription, formatSeoTitle, generateSEOMetadata } from "@/components/SEO";
import { getToolContent } from "@/lib/tool-content";
import { getHomeMetadata } from "@/lib/seo-utils";
import {
    generateArticleStructuredData,
    generateBreadcrumbStructuredData,
    generateFAQPageSchema,
    generateHowToSchema,
    generateItemListSchema,
    generateOrganizationSchema,
    generateToolStructuredData,
    generateWebPageSchema,
    generateWebsiteStructuredData,
    safeJsonLdStringify,
} from "@/lib/structured-data";
import {
    getHreflangAlternatesForRoute,
    getTranslatedLocalesForRoute,
    isRouteTranslatedInLocale,
    resolveCanonicalAndAlternates,
} from "@/lib/seo/indexing-policy";
import sitemap from "@/app/sitemap";
import { getDailyChallengeForDate } from "@/utils/dailyChallenge";
import { extractLocaleFromPath } from "@/lib/i18n/config";

const ROOT = process.cwd();
const INTENTIONAL_NOINDEX_ROUTES = new Set<string>();

function walkPageFiles(dir: string, acc: string[] = []): string[] {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walkPageFiles(full, acc);
        } else if (entry.name === "page.tsx") {
            acc.push(full);
        }
    }
    return acc;
}

function fileToRoute(filePath: string): string {
    const rel = path.relative(path.join(ROOT, "app"), filePath);
    const dir = path.dirname(rel);
    if (dir === ".") return "/";
    return "/" + dir.split(path.sep).join("/");
}

describe("Full-Site Technical & On-Page SEO Audit", () => {
    it("all SEO_CONFIGS entries produce SERP-safe titles (<=60 chars, single brand suffix) and descriptions", () => {
        const entries = Object.entries(SEO_CONFIGS);
        assert.ok(entries.length >= 75, `Expected >=75 SEO_CONFIGS entries, found ${entries.length}`);

        for (const [key, cfg] of entries) {
            const formattedTitle = formatSeoTitle(cfg.title, 60);
            assert.ok(
                formattedTitle.length >= 25 && formattedTitle.length <= 60,
                `${key}: formatted title out of bounds (${formattedTitle.length}): "${formattedTitle}"`
            );
            const brandMatches = formattedTitle.match(/Reflextry/gi) || [];
            assert.equal(
                brandMatches.length,
                1,
                `${key}: expected single Reflextry brand suffix in "${formattedTitle}"`
            );

            const safeDesc = fitMetaDescription(cfg.description, 158);
            assert.ok(
                safeDesc.length >= 90 && safeDesc.length <= 160,
                `${key}: description out of bounds (${safeDesc.length}): "${safeDesc}"`
            );
            assert.ok(Array.isArray(cfg.keywords) && cfg.keywords.length >= 3, `${key}: missing keywords`);
        }
    });

    it("all logic & word puzzles have zero-truncation metadata, >=3 FAQs, and valid JSON-LD", () => {
        assert.ok(PUZZLE_LIST.length >= 16, `Expected >=16 puzzles, found ${PUZZLE_LIST.length}`);
        assert.ok(PUZZLES_HUB_FAQS.length >= 3, "Expected >=3 hub FAQs");

        const hubFaqLd = generateFAQPageSchema(PUZZLES_HUB_FAQS);
        assert.ok(hubFaqLd && hubFaqLd["@type"] === "FAQPage");
        assert.doesNotThrow(() => JSON.parse(safeJsonLdStringify(hubFaqLd)));

        for (const puzzle of PUZZLE_LIST) {
            assert.ok(
                puzzle.title.length <= 60,
                `Puzzle ${puzzle.id} title exceeds 60 chars (${puzzle.title.length}): "${puzzle.title}"`
            );
            assert.ok(
                puzzle.description.length >= 115 && puzzle.description.length <= 160,
                `Puzzle ${puzzle.id} raw description out of SERP bounds (${puzzle.description.length}): "${puzzle.description}"`
            );
            assert.ok(
                puzzle.faqs.length >= 3,
                `Puzzle ${puzzle.id} must define >=3 FAQs`
            );

            const schemas = [
                generateToolStructuredData(`puzzle-${puzzle.id}`, puzzle.shortTitle, puzzle.description, puzzle.path, "en"),
                generateBreadcrumbStructuredData(
                    [
                        { name: "Home", url: "/" },
                        { name: "Logic Puzzles", url: "/puzzles" },
                        { name: puzzle.shortTitle, url: puzzle.path },
                    ],
                    "en"
                ),
                generateWebPageSchema(puzzle.shortTitle, puzzle.description, puzzle.path, "en"),
                generateHowToSchema(puzzle.shortTitle, puzzle.rules),
                generateFAQPageSchema(puzzle.faqs),
            ];

            for (const schema of schemas) {
                assert.ok(schema, `Null schema for puzzle ${puzzle.id}`);
                const serialized = safeJsonLdStringify(schema);
                assert.ok(!serialized.includes("</script>"), "Unsafe script termination in JSON-LD");
                const parsed = JSON.parse(serialized);
                assert.equal(parsed["@context"], "https://schema.org");
            }
        }
    });

    it("all 7 Flagship Classics & Productivity tools have SERP-safe metadata, >=3 FAQs, and valid JSON-LD", () => {
        const entries = Object.entries(FLAGSHIP_TOOLS_META);
        assert.equal(entries.length, 7, "Expected 7 flagship tools");

        for (const [id, item] of entries) {
            assert.ok(item.title.length <= 60, `Flagship ${id} title exceeds 60 chars: ${item.title}`);
            assert.ok(
                item.description.length >= 115 && item.description.length <= 160,
                `Flagship ${id} description out of bounds (${item.description.length})`
            );
            assert.ok(item.faqs.length >= 3, `Flagship ${id} must define >=3 FAQs`);

            const faqSchema = generateFAQPageSchema(item.faqs);
            assert.ok(faqSchema && faqSchema["@type"] === "FAQPage");
            assert.equal(faqSchema.mainEntity.length, item.faqs.length);
            assert.doesNotThrow(() => JSON.parse(safeJsonLdStringify(faqSchema)));
        }
    });

    it("homepage metadata, WebSite SearchAction, Organization, and ItemList schemas are valid", () => {
        const homeMeta = getHomeMetadata("en");
        const titleStr =
            typeof homeMeta.title === "object" && homeMeta.title && "absolute" in homeMeta.title
                ? String(homeMeta.title.absolute)
                : String(homeMeta.title || "");
        assert.ok(titleStr.length >= 35 && titleStr.length <= 60, `Home title length ${titleStr.length}`);
        assert.ok(
            typeof homeMeta.description === "string" &&
                homeMeta.description.length >= 120 &&
                homeMeta.description.length <= 160,
            `Home description length ${String(homeMeta.description).length}`
        );

        const langs = homeMeta.alternates?.languages as Record<string, string> | undefined;
        assert.ok(langs, "Home hreflang alternates missing");
        assert.deepEqual(
            langs,
            getHreflangAlternatesForRoute("/"),
            "Home hreflang alternates must strictly match verified translated locales"
        );
        assert.ok(langs["x-default"], "Missing x-default hreflang");

        const siteLd = generateWebsiteStructuredData("en");
        assert.equal(siteLd["@type"], "WebSite");
        assert.equal(siteLd.potentialAction["@type"], "SearchAction");
        assert.match(siteLd.potentialAction.target.urlTemplate, /\/tools\?q=\{search_term_string\}$/);

        const orgLd = generateOrganizationSchema();
        assert.equal(orgLd["@type"], "Organization");
        assert.ok(orgLd.knowsAbout.includes("Logic & Word Puzzles"));

        const listLd = generateItemListSchema([
            { position: 1, name: "Mensa Logic Puzzles", url: "/puzzles", description: "9 logic games" },
        ]);
        assert.equal(listLd["@type"], "ItemList");
        assert.equal(listLd.numberOfItems, 1);
    });

    it("all blog MDX articles have clean <=160 char descriptions and valid Article JSON-LD with wordCount", () => {
        const blogDir = path.join(ROOT, "content/blog");
        const files = fs.readdirSync(blogDir).filter((f) => f.endsWith(".mdx"));
        assert.ok(files.length >= 20, `Expected >=20 blog MDX files, found ${files.length}`);

        for (const file of files) {
            const raw = fs.readFileSync(path.join(blogDir, file), "utf8");
            const descMatch = raw.match(/^description:\s*['"](.+?)['"]\s*$/m);
            const titleMatch = raw.match(/^title:\s*['"](.+?)['"]\s*$/m);
            assert.ok(titleMatch, `${file}: missing title frontmatter`);
            assert.ok(descMatch, `${file}: missing description frontmatter`);
            const desc = descMatch[1];
            assert.ok(
                desc.length >= 80 && desc.length <= 160,
                `${file}: description length ${desc.length} outside [80..160]: "${desc}"`
            );

            const articleLd = generateArticleStructuredData(
                {
                    title: titleMatch[1],
                    description: desc,
                    publishedAt: "2025-01-15",
                    category: "Science",
                } as any,
                file.replace(/\.mdx$/, ""),
                "en",
                850
            );
            assert.equal(articleLd["@type"], "Article");
            assert.equal(articleLd.wordCount, 850);
            assert.equal(articleLd.articleSection, "Science");
            assert.doesNotThrow(() => JSON.parse(safeJsonLdStringify(articleLd)));
        }
    });

    it("100% of indexable app/**/page.tsx routes are Server Components with metadata and match app/sitemap.ts with zero deleted routes", () => {
        const pageFiles = walkPageFiles(path.join(ROOT, "app"));
        assert.ok(pageFiles.length >= 100, `Expected >=100 app routes, found ${pageFiles.length}`);

        const sitemapSource = fs.readFileSync(path.join(ROOT, "app/sitemap.ts"), "utf8");
        assert.ok(!sitemapSource.includes("/games-2d"), "Stale /games-2d found in sitemap.ts");
        assert.ok(!sitemapSource.includes("/games-3d"), "Stale /games-3d found in sitemap.ts");

        const sitemapRouteMatches = new Set(
            Array.from(sitemapSource.matchAll(/'(\/[^']*)'/g)).map((m) => m[1])
        );
        sitemapRouteMatches.add("/");

        for (const file of pageFiles) {
            const route = fileToRoute(file);
            assert.ok(!route.startsWith("/games-2d") && !route.startsWith("/games-3d"), `Stale deleted route ${route}`);

            const src = fs.readFileSync(file, "utf8");
            assert.ok(
                !/^['"]use client['"]/m.test(src),
                `Route ${route} (${file}) must be a Server Component to export metadata`
            );
            assert.ok(
                /export\s+(async\s+function\s+generateMetadata|const\s+metadata)\b/.test(src),
                `Route ${route} is missing metadata / generateMetadata export`
            );

            if (route.includes("[") || INTENTIONAL_NOINDEX_ROUTES.has(route)) {
                continue;
            }
            assert.ok(
                sitemapRouteMatches.has(route),
                `Indexable route ${route} is missing from app/sitemap.ts`
            );
        }
    });

    it("keeps critical shell styles inline and defers heavy Three.js / Framer Motion bundles", () => {
        const nextConfigSrc = fs.readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
        assert.match(
            nextConfigSrc,
            /\boptimizePackageImports:/,
            "next.config.ts must enable optimizePackageImports for heavy libraries"
        );

        const layoutSrc = fs.readFileSync(path.join(ROOT, "app/layout.tsx"), "utf8");
        assert.match(
            layoutSrc,
            /id=["']critical-above-the-fold-css["']/,
            "app/layout.tsx must inline critical above-the-fold CSS in <head>"
        );
        assert.doesNotMatch(
            layoutSrc,
            /<link[^>]+rel=["']stylesheet["']/i,
            "app/layout.tsx must not hardcode render-blocking external <link rel='stylesheet'> tags"
        );

        const toolIconSrc = fs.readFileSync(path.join(ROOT, "components/ToolIcon.tsx"), "utf8");
        assert.doesNotMatch(
            toolIconSrc,
            /^import\s+.*from\s+["']three["']/m,
            "components/ToolIcon.tsx must not statically import three at top level"
        );
        assert.doesNotMatch(
            toolIconSrc,
            /^import\s+.*from\s+["']@\/lib\/three\/icon-renderer["']/m,
            "components/ToolIcon.tsx must dynamically import @/lib/three/icon-renderer during idle time"
        );
        assert.match(
            toolIconSrc,
            /import\(["']@\/lib\/three\/icon-renderer["']\)/,
            "components/ToolIcon.tsx must lazily import @/lib/three/icon-renderer"
        );

        for (const rootChromeFile of [
            "components/ThemeProvider.tsx",
            "components/Navbar.tsx",
            "components/LanguageSwitcher.tsx",
            "components/ui/Button.tsx",
        ]) {
            const chromeSrc = fs.readFileSync(path.join(ROOT, rootChromeFile), "utf8");
            assert.doesNotMatch(
                chromeSrc,
                /^import\s+.*from\s+["']framer-motion["']/m,
                `${rootChromeFile} must not pull framer-motion into the synchronous root layout bundle`
            );
        }

        const lazySrc = fs.readFileSync(path.join(ROOT, "components/LazyLoadedComponents.tsx"), "utf8");
        assert.match(
            lazySrc,
            /requestIdleCallback/,
            "LazyLoadedComponents.tsx must defer mounting non-critical background widgets until browser idle"
        );

        const gaSrc = fs.readFileSync(path.join(ROOT, "components/GoogleAnalytics.tsx"), "utf8");
        assert.doesNotMatch(
            gaSrc,
            /strategy=["']beforeInteractive["']/,
            "GoogleAnalytics.tsx must never use render-blocking beforeInteractive scripts"
        );
        assert.match(
            gaSrc,
            /strategy=["']lazyOnload["']/,
            "GoogleAnalytics.tsx must defer third-party scripts with lazyOnload"
        );

        assert.match(
            layoutSrc,
            /<script\s+async\s+src=\{GA_GTAG_SRC\}\s*\/>/,
            "app/layout.tsx must render non-blocking <script async src={GA_GTAG_SRC} /> in <head> for Google Analytics detection"
        );
        assert.match(
            layoutSrc,
            /id=["']google-analytics["']/,
            "app/layout.tsx must render the inline #google-analytics gtag config script in <head>"
        );
        assert.match(
            layoutSrc,
            /const plusJakartaSans[\s\S]*?preload:\s*true/,
            "The critical body font should be discoverable before first paint"
        );
        assert.match(
            layoutSrc,
            /requestHeaders = await headers\(\)/,
            "Root HTML language must match the server-rendered translation"
        );
        assert.match(
            toolIconSrc,
            /\beager3D\s*=\s*false\b/,
            "components/ToolIcon.tsx must default eager3D to false to eliminate main-thread WebGL Total Blocking Time on page load"
        );
    });

    it("enforces Search Console indexing health: zero untranslated sitemap duplicates, reciprocal canonicals/hreflang, zero Soft 404 loading gates, and zero public noindex routes", async () => {
        // 1. No public app route (outside catch-block 404s) should emit robots: { index: false }
        for (const publicRoute of ["app/statistics/page.tsx", "app/challenges/page.tsx", "app/achievements/page.tsx"]) {
            const src = fs.readFileSync(path.join(ROOT, publicRoute), "utf8");
            assert.doesNotMatch(
                src,
                /index:\s*false/,
                `${publicRoute} must be indexable to resolve GSC 'Excluded by noindex tag' failures`
            );
        }

        // 2. Soft 404 guardrails: DailyChallenge works deterministically on SSR and key pages never render loading/empty Soft 404 copy
        const daily = getDailyChallengeForDate(new Date("2026-12-05T12:00:00Z"));
        assert.ok(daily && daily.toolId && daily.target > 0, "getDailyChallengeForDate must return a deterministic challenge on server");

        const challengesClientSrc = fs.readFileSync(path.join(ROOT, "app/challenges/ChallengesClient.tsx"), "utf8");
        assert.doesNotMatch(
            challengesClientSrc,
            /Loading today&apos;s challenge|Loading today's challenge/i,
            "ChallengesClient must not render an empty loading placeholder on SSR"
        );

        const statsClientSrc = fs.readFileSync(path.join(ROOT, "app/statistics/StatisticsClient.tsx"), "utf8");
        assert.doesNotMatch(
            statsClientSrc,
            /No benchmark scores recorded yet|No deep work sessions logged yet/i,
            "StatisticsClient must use constructive onboarding copy instead of Soft-404-like empty placeholders"
        );

        // 3. Translation & canonical policy accuracy
        assert.equal(isRouteTranslatedInLocale("/reflex/reaction", "es"), true, "/reflex/reaction should be translated in es");
        assert.equal(isRouteTranslatedInLocale("/puzzles/queens", "es"), false, "/puzzles/queens has no Spanish SSR translation");
        assert.equal(isRouteTranslatedInLocale("/about", "de"), false, "/about has no German SSR translation");

        const untranslatedCanonical = resolveCanonicalAndAlternates("/puzzles/queens", "es");
        assert.equal(untranslatedCanonical.canonicalPath, "/puzzles/queens", "Untranslated localized URL must canonicalize to English");
        assert.equal(untranslatedCanonical.canonicalLocale, "en");
        assert.deepEqual(Object.keys(untranslatedCanonical.hreflangAlternates).sort(), ["en", "x-default"]);

        const translatedCanonical = resolveCanonicalAndAlternates("/reflex/reaction", "es");
        assert.equal(translatedCanonical.canonicalPath, "/es/reflex/reaction", "Translated localized URL must be self-canonical");
        assert.equal(translatedCanonical.canonicalLocale, "es");
        assert.ok(translatedCanonical.translatedLocales.length >= 15, "Core translated tool should include translated locales");

        // 4. Sitemap hygiene: every entry is www HTTPS, zero /en prefix, zero trailing slash, self-canonical, and strictly reciprocal hreflang
        const entries = await sitemap();
        assert.ok(entries.length >= 500 && entries.length <= 1500, `Expected pruned sitemap size between 500 and 1500 URLs, got ${entries.length}`);

        const urlSet = new Set(entries.map((e) => e.url));
        assert.equal(urlSet.size, entries.length, "Sitemap must not contain duplicate URLs");

        for (const forbidden of [
            "https://www.reflextry.com/es/puzzles/queens",
            "https://www.reflextry.com/de/about",
            "https://www.reflextry.com/fr/classics/wordle",
            "https://www.reflextry.com/es/statistics",
            "https://www.reflextry.com/es",
        ]) {
            assert.ok(!urlSet.has(forbidden), `Untranslated duplicate URL must not appear in sitemap: ${forbidden}`);
        }

        for (const required of [
            "https://www.reflextry.com",
            "https://www.reflextry.com/statistics",
            "https://www.reflextry.com/challenges",
            "https://www.reflextry.com/achievements",
            "https://www.reflextry.com/puzzles/queens",
            "https://www.reflextry.com/es/reflex/reaction",
        ]) {
            assert.ok(urlSet.has(required), `Required canonical URL missing from sitemap: ${required}`);
        }

        for (const entry of entries) {
            assert.ok(entry.url.startsWith("https://www.reflextry.com"), `Non-canonical origin in sitemap: ${entry.url}`);
            assert.ok(!entry.url.includes("/en/") && !entry.url.endsWith("/en"), `Redirecting /en URL in sitemap: ${entry.url}`);
            assert.ok(entry.url === "https://www.reflextry.com" || !entry.url.endsWith("/"), `Trailing slash URL in sitemap: ${entry.url}`);

            const pathname = new URL(entry.url).pathname;
            const { locale, cleanPath } = extractLocaleFromPath(pathname);
            const resolved = resolveCanonicalAndAlternates(cleanPath, locale);
            assert.equal(
                resolved.canonicalUrl,
                entry.url,
                `Sitemap URL ${entry.url} is not self-canonical (resolved to ${resolved.canonicalUrl})`
            );

            const altLangs = entry.alternates?.languages as Record<string, string> | undefined;
            if (altLangs) {
                for (const altUrl of Object.values(altLangs)) {
                    assert.ok(
                        urlSet.has(altUrl),
                        `Non-reciprocal hreflang target ${altUrl} on ${entry.url} is missing from sitemap`
                    );
                }
            }
        }

        // 5. Legacy 404 recovery redirects exist in next.config.ts
        const nextConfigSrc = fs.readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
        for (const legacyPath of ["/games-2d", "/games-3d", "/privacy-policy", "/stats", "/daily", "/reaction", "/cps", "/typing", "/aim"]) {
            assert.ok(nextConfigSrc.includes(`source: '${legacyPath}'`), `Missing legacy 404 recovery redirect for ${legacyPath} in next.config.ts`);
        }

        // 6. Parity check: verify Indonesian missing tool routes are properly excluded from indexing-policy
        assert.equal(isRouteTranslatedInLocale("/reflex/reaction", "id"), false, "/reflex/reaction has no Indonesian tool-content translation");
        assert.equal(isRouteTranslatedInLocale("/accuracy/precision-click", "it"), false, "/accuracy/precision-click has no Italian tool-content translation");
        assert.equal(isRouteTranslatedInLocale("/accuracy/data", "tr"), false, "/accuracy/data has no Turkish tool-content translation");
        assert.equal(getTranslatedLocalesForRoute("/about")[0], "en");
    });

    it("guarantees zero U+FFFD corruption, complete Quick Setup steps, full TR guide translation, and noindex on untranslated fallbacks", () => {
        // 1. Zero U+FFFD in content/ and lib/i18n/dictionaries/
        for (const dir of ["content", "lib", "app", "components", "config"]) {
            const walk = (d: string) => {
                for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
                    const full = path.join(d, entry.name);
                    if (entry.isDirectory()) {
                        walk(full);
                    } else if (/\.(ts|tsx|js|mjs|json|mdx)$/.test(entry.name)) {
                        const txt = fs.readFileSync(full, "utf8");
                        assert.ok(!txt.includes("\ufffd"), `Found U+FFFD replacement character in ${full}`);
                    }
                }
            };
            walk(path.join(ROOT, dir));
        }

        // 2. All 15 Quick Setup tools have non-empty step copy and ToolContentBase renders step.description || step.content
        const toolContentBaseSrc = fs.readFileSync(path.join(ROOT, "components/ToolContentBase.tsx"), "utf8");
        assert.match(
            toolContentBaseSrc,
            /step\.description \|\| step\.content/,
            "ToolContentBase renderHowToUse must render both step.description and step.content"
        );

        const quickSetupTools: Array<[string, string]> = [
            ["visual-memory", "Visual Memory"],
            ["word-recall", "Word Recall"],
            ["reaction-time", "Reaction Time"],
            ["sound-reaction", "Sound Reaction"],
            ["whack-a-mole", "Whack-a-Mole"],
            ["color-switch", "Color Switch"],
            ["number-rush", "Number Rush"],
            ["quick-sort", "Quick Sort"],
            ["angle-estimation", "Angle Estimation"],
            ["color-match", "Color Match"],
            ["endless-dodge", "Endless Dodge"],
            ["stroop-drop", "Stroop Drop"],
            ["target-tracking", "Target Tracking"],
            ["flick-shot", "Flick Shot"],
            ["rhythm-tap", "Rhythm Tap"],
        ];
        for (const [id, name] of quickSetupTools) {
            const data = getToolContent(id, name, "en");
            assert.ok(Array.isArray(data.howToUse) && data.howToUse.length >= 3, `${id}: expected >=3 howToUse steps`);
            for (const step of data.howToUse as Array<{ title: string; description?: string; content?: string; steps?: string[]; subSteps?: string[] }>) {
                const hasBody = Boolean(
                    (step.description && step.description.trim().length > 10) ||
                    (step.content && step.content.trim().length > 10) ||
                    (step.steps && step.steps.length > 0) ||
                    (step.subSteps && step.subSteps.length > 0)
                );
                assert.ok(hasBody, `${id}: empty Quick Setup step "${step.title}"`);
            }
        }

        // 3. Turkish article completeness vs English source
        const enBlog = fs.readFileSync(path.join(ROOT, "content/blog/complete-guide-reflex-accuracy-tools.mdx"), "utf8");
        const trBlog = fs.readFileSync(path.join(ROOT, "content/translations/tr/blog/complete-guide-reflex-accuracy-tools.mdx"), "utf8");
        const enHeadings = enBlog.match(/^##\s+/gm) || [];
        const trHeadings = trBlog.match(/^##\s+/gm) || [];
        assert.equal(trHeadings.length, enHeadings.length, `TR article section count (${trHeadings.length}) must match EN (${enHeadings.length})`);

        // 4. Untranslated locale fallbacks emit robots index:false while canonical stays on English
        const fallbackMeta = generateSEOMetadata({
            title: "Queens | Reflextry",
            description: "Solve Queens puzzle online free with clean logic rules and unlimited daily boards.",
            keywords: ["queens", "logic", "puzzle"],
            url: "/puzzles/queens",
            locale: "es",
        });
        assert.deepEqual(fallbackMeta.robots, { index: false, follow: true });
        assert.equal(fallbackMeta.alternates?.canonical, "/puzzles/queens");

        const idFallbackMeta = generateSEOMetadata({
            title: "Reaction Time Test | Reflextry",
            description: "Measure your visual reaction latency in milliseconds across five trials in browser.",
            keywords: ["reaction time", "reflex", "test"],
            url: "/reflex/reaction",
            locale: "id",
        });
        assert.deepEqual(idFallbackMeta.robots, { index: false, follow: true });

        const translatedMeta = generateSEOMetadata({
            title: "Prueba de Tiempo de Reacción | Reflextry",
            description: "Mide tu velocidad de reacción visual en milisegundos con cinco intentos en tu navegador.",
            keywords: ["reacción", "reflejos", "test"],
            url: "/reflex/reaction",
            locale: "es",
        });
        assert.equal((translatedMeta.robots as { index?: boolean })?.index, true);
        assert.equal(translatedMeta.alternates?.canonical, "/es/reflex/reaction");
    });
});

