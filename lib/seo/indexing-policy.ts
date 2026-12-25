import {
    DEFAULT_LOCALE,
    LOCALES_METADATA,
    SUPPORTED_LOCALES,
    extractLocaleFromPath,
    getLocalizedPath,
    isSupportedLocale,
    type Locale,
} from "@/lib/i18n/config";
import { getBaseUrl } from "@/lib/base-url";

/**
 * Verified canonical routes that have BOTH localized SEO metadata (`seo-config.json`)
 * and localized SSR editorial copy (`tool-content.json`) in `content/translations/{locale}/`.
 *
 * Kept pure (zero `node:fs`) so `components/SEO.tsx` stays safe across Server Components,
 * Edge runtime, and Turbopack client-shared metadata modules, while `lib/seo/seo-audit.test.ts`
 * verifies exact parity against `content/translations/` on disk.
 */
export const TRANSLATED_TOOL_ROUTES = new Set<string>([
    "/accuracy/color-blindness",
    "/accuracy/data",
    "/accuracy/image-recognition",
    "/accuracy/mental-rotation",
    "/accuracy/pattern-matching",
    "/accuracy/precision-click",
    "/gaming/aim",
    "/gaming/reaction",
    "/lab-3d/solar-gravity",
    "/lab-3d/spatial-aim",
    "/memory/card-match",
    "/memory/chimp-test",
    "/memory/color",
    "/memory/n-back",
    "/memory/number",
    "/memory/object-tracking",
    "/memory/sequence",
    "/memory/shape",
    "/memory/symbol",
    "/memory/verbal-memory",
    "/memory/visual",
    "/multiplayer/cannon-battle",
    "/multiplayer/math-tug-of-war",
    "/multiplayer/reaction-duel",
    "/productivity/focus-sprint",
    "/productivity/speed-reading",
    "/productivity/ten-key",
    "/reflex/choice-reaction",
    "/reflex/direction",
    "/reflex/flanker",
    "/reflex/go-no-go",
    "/reflex/grid",
    "/reflex/multi-stimulus",
    "/reflex/peripheral",
    "/reflex/reaction",
    "/reflex/sequence-reaction",
    "/reflex/sound",
    "/reflex/time-perception",
    "/speed/click",
    "/speed/grid",
    "/speed/math",
    "/speed/schulte-table",
    "/speed/typing",
    "/speed/words",
    "/stem/gravity-lab",
    "/stem/laser-reflection",
    "/stem/projectile-cannon",
    "/stem/torque-balance",
]);

/**
 * Per-locale exclusions where `content/translations/{locale}/tool-content.json`
 * does not yet contain a verified translation for that tool route.
 */
export const MISSING_TOOL_ROUTES_BY_LOCALE: Partial<Record<Locale, ReadonlySet<string>>> = {
    it: new Set(["/accuracy/precision-click"]),
    tr: new Set(["/accuracy/data"]),
    id: new Set([
        "/memory/color",
        "/memory/number",
        "/memory/sequence",
        "/memory/shape",
        "/memory/symbol",
        "/memory/verbal-memory",
        "/memory/visual",
        "/reflex/direction",
        "/reflex/grid",
        "/reflex/peripheral",
        "/reflex/reaction",
        "/reflex/sound",
        "/reflex/time-perception",
        "/speed/click",
        "/speed/typing",
    ]),
};

/**
 * Verified blog slugs with localized MDX files across all 15 non-English locales.
 */
export const TRANSLATED_BLOG_SLUGS = new Set<string>([
    "aim-trainer-practice-protocol",
    "brain-training-benefits",
    "browser-reaction-time-limits",
    "choice-reaction-vs-simple-reaction",
    "cognitive-aging-prevention",
    "color-vision-test-online-limits",
    "complete-guide-memory-speed-gaming-tools",
    "complete-guide-reflex-accuracy-tools",
    "daily-cognitive-warmup-routine",
    "false-alarms-go-no-go",
    "go-no-go-and-flanker-explained",
    "how-to-improve-memory-techniques",
    "how-we-score-reflextry-tests",
    "mental-math-addition-subtraction",
    "n-back-working-memory-guide",
    "reaction-time-training-guide",
    "reflex-science",
    "schulte-table-visual-attention",
    "typing-speed-improvement",
    "what-is-a-good-reaction-time",
    "working-memory-exercises",
    "working-memory-span-explained",
]);

/**
 * Normalizes any URL or pathname to its clean English canonical route path:
 * - "" or "/" -> "/"
 * - "https://www.reflextry.com/es/reflex/reaction/" -> "/reflex/reaction"
 * - "puzzles/queens/" -> "/puzzles/queens"
 */
export function normalizeRoutePath(input: string): string {
    let pathname = (input || "").trim();
    if (!pathname) return "/";

    if (pathname.startsWith("http://") || pathname.startsWith("https://")) {
        try {
            pathname = new URL(pathname).pathname;
        } catch {
            // fallback to raw input
        }
    }

    const queryIdx = pathname.indexOf("?");
    if (queryIdx !== -1) pathname = pathname.slice(0, queryIdx);
    const hashIdx = pathname.indexOf("#");
    if (hashIdx !== -1) pathname = pathname.slice(0, hashIdx);

    if (!pathname.startsWith("/")) {
        pathname = `/${pathname}`;
    }
    if (pathname.length > 1 && pathname.endsWith("/")) {
        pathname = pathname.slice(0, -1);
    }

    const { cleanPath } = extractLocaleFromPath(pathname);
    if (!cleanPath || cleanPath === "/") return "/";
    return cleanPath.endsWith("/") ? cleanPath.slice(0, -1) : cleanPath;
}

/**
 * Returns true ONLY when the given route serves genuine server-rendered
 * localized metadata and body content for `locale` (not an English fallback).
 *
 * Preventing untranslated localized URLs from claiming self-referencing
 * canonicals or appearing in sitemap.xml eliminates Google Search Console
 * duplicate-canonical and crawl-budget bloat issues.
 */
export function isRouteTranslatedInLocale(routePath: string, locale: Locale): boolean {
    if (locale === DEFAULT_LOCALE) return true;
    if (!isSupportedLocale(locale)) return false;

    const normalized = normalizeRoutePath(routePath);

    // 1. Localized MDX blog articles
    if (normalized.startsWith("/blog/")) {
        const slug = normalized.slice("/blog/".length);
        return Boolean(slug && !slug.includes("/") && TRANSLATED_BLOG_SLUGS.has(slug));
    }

    // 2. Localized interactive benchmark tools
    if (TRANSLATED_TOOL_ROUTES.has(normalized)) {
        const missing = MISSING_TOOL_ROUTES_BY_LOCALE[locale];
        return !missing || !missing.has(normalized);
    }

    // 3. All other pages (home, category hubs, legal/info pages, puzzles, classics, calculators)
    // render static English SSR content and therefore canonicalize cleanly to English.
    return false;
}

/**
 * Returns all locales for which `routePath` has genuine translated SSR content.
 * Always begins with 'en'.
 */
export function getTranslatedLocalesForRoute(routePath: string): Locale[] {
    const normalized = normalizeRoutePath(routePath);
    const locales: Locale[] = [DEFAULT_LOCALE];

    for (const loc of SUPPORTED_LOCALES) {
        if (loc === DEFAULT_LOCALE) continue;
        if (isRouteTranslatedInLocale(normalized, loc)) {
            locales.push(loc);
        }
    }

    return locales;
}

/**
 * Builds strictly reciprocal hreflang alternates for a route, including ONLY
 * locales where genuine translated content exists plus `en` and `x-default`.
 */
export function getHreflangAlternatesForRoute(
    routePath: string,
    baseUrl = getBaseUrl()
): Record<string, string> {
    const normalized = normalizeRoutePath(routePath);
    const translatedLocales = getTranslatedLocalesForRoute(normalized);
    const englishUrl = normalized === "/" ? baseUrl : `${baseUrl}${normalized}`;

    const alternates: Record<string, string> = {
        en: englishUrl,
        "x-default": englishUrl,
    };

    for (const loc of translatedLocales) {
        if (loc === DEFAULT_LOCALE) continue;
        const hreflang = LOCALES_METADATA[loc].hreflang;
        alternates[hreflang] = `${baseUrl}/${loc}${normalized === "/" ? "" : normalized}`;
    }

    return alternates;
}

export interface CanonicalResolution {
    normalizedPath: string;
    canonicalLocale: Locale;
    canonicalPath: string;
    canonicalUrl: string;
    englishCanonicalUrl: string;
    isLocallyTranslated: boolean;
    translatedLocales: Locale[];
    hreflangAlternates: Record<string, string>;
}

/**
 * Resolves the authoritative canonical URL and reciprocal hreflang map for a
 * `(routePath, activeLocale)` pair.
 *
 * - Translated routes (e.g. /es/reflex/reaction) get a self-referencing canonical
 *   and reciprocal hreflang links across all translated locales.
 * - Untranslated localized URLs (e.g. /es/puzzles/queens, /de/about) canonicalize
 *   cleanly to the English canonical URL so Google never flags duplicate content.
 */
export function resolveCanonicalAndAlternates(
    routePath: string,
    activeLocale: Locale,
    baseUrl = getBaseUrl()
): CanonicalResolution {
    const normalizedPath = normalizeRoutePath(routePath);
    const translatedLocales = getTranslatedLocalesForRoute(normalizedPath);
    const isLocallyTranslated = translatedLocales.includes(activeLocale);
    const canonicalLocale: Locale = isLocallyTranslated ? activeLocale : DEFAULT_LOCALE;
    const canonicalPath = getLocalizedPath(normalizedPath, canonicalLocale);
    const englishCanonicalUrl =
        normalizedPath === "/" ? baseUrl : `${baseUrl}${normalizedPath}`;
    const canonicalUrl =
        canonicalPath === "/" ? baseUrl : `${baseUrl}${canonicalPath}`;
    const hreflangAlternates = getHreflangAlternatesForRoute(normalizedPath, baseUrl);

    return {
        normalizedPath,
        canonicalLocale,
        canonicalPath,
        canonicalUrl,
        englishCanonicalUrl,
        isLocallyTranslated,
        translatedLocales,
        hreflangAlternates,
    };
}
