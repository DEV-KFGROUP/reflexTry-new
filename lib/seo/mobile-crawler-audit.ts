export interface MobileCrawlerSnapshot {
    route: string;
    viewportWidth: number;
    viewportHeight: number;
    scrollWidth: number;
    fixedOverlayHeightPx: number;
    smallTextNodeCount: number;
    hasViewportDeviceWidth: boolean;
    disablesZoom: boolean;
    visibleNavLinksCount: number;
    blockedResources: string[];
}

export interface MobileCrawlerAuditResult {
    route: string;
    passed: boolean;
    fixedCoveragePct: number;
    horizontalOverflowPx: number;
    issues: string[];
}

export const MAX_MOBILE_FIXED_COVERAGE_PCT = 24;
export const MIN_MOBILE_VISIBLE_NAV_LINKS = 4;

/**
 * Pure evaluator for Googlebot Smartphone / Mobile-First Indexing readiness.
 * Flags horizontal overflow, intrusive fixed banners, tiny fonts, zoom lockouts,
 * missing mobile navigation links, and blocked page resources (such as Next.js RSC payloads).
 */
export function evaluateMobileCrawlerReadiness(
    snapshot: MobileCrawlerSnapshot
): MobileCrawlerAuditResult {
    const issues: string[] = [];
    const horizontalOverflowPx = Math.max(0, snapshot.scrollWidth - snapshot.viewportWidth);
    const fixedCoveragePct =
        snapshot.viewportHeight > 0
            ? Math.round((snapshot.fixedOverlayHeightPx / snapshot.viewportHeight) * 100)
            : 0;

    if (!snapshot.hasViewportDeviceWidth) {
        issues.push("Missing responsive viewport meta (width=device-width)");
    }
    if (snapshot.disablesZoom) {
        issues.push("Viewport disables user pinch-to-zoom (maximum-scale=1 or user-scalable=no)");
    }
    if (horizontalOverflowPx > 1) {
        issues.push(`Content wider than mobile viewport by ${horizontalOverflowPx}px`);
    }
    if (fixedCoveragePct > MAX_MOBILE_FIXED_COVERAGE_PCT) {
        issues.push(
            `Fixed chrome overlays cover ${fixedCoveragePct}% of mobile viewport (budget <= ${MAX_MOBILE_FIXED_COVERAGE_PCT}%)`
        );
    }
    if (snapshot.smallTextNodeCount > 0) {
        issues.push(`Detected ${snapshot.smallTextNodeCount} text node(s) smaller than 12px on mobile`);
    }
    if (snapshot.visibleNavLinksCount < MIN_MOBILE_VISIBLE_NAV_LINKS) {
        issues.push(
            `Only ${snapshot.visibleNavLinksCount} primary navigation link(s) visible on mobile (need >= ${MIN_MOBILE_VISIBLE_NAV_LINKS} for Mobile-First Indexing parity)`
        );
    }
    if (snapshot.blockedResources.length > 0) {
        issues.push(
            `Blocked ${snapshot.blockedResources.length} rendering resource(s): ${snapshot.blockedResources.slice(0, 3).join(", ")}`
        );
    }

    return {
        route: snapshot.route,
        passed: issues.length === 0,
        fixedCoveragePct,
        horizontalOverflowPx,
        issues,
    };
}

/**
 * Checks whether a robots.txt rule list would accidentally block Googlebot Smartphone
 * from fetching Next.js static chunks, optimized images, or App Router RSC payloads.
 */
export function findBlockedNextJsResourcesInRobots(disallowRules: string[]): string[] {
    const dangerousPatterns = [
        /_rsc/i,
        /\/_next\/?$/i,
        /\/_next\/static/i,
        /\/_next\/image/i,
        /\.js(\*|$)/i,
        /\.css(\*|$)/i,
    ];
    return disallowRules.filter((rule) => dangerousPatterns.some((rx) => rx.test(rule)));
}
