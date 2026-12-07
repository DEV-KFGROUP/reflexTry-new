import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import robots from "@/app/robots";
import {
    evaluateMobileCrawlerReadiness,
    findBlockedNextJsResourcesInRobots,
} from "./mobile-crawler-audit";

const ROOT = process.cwd();

describe("Mobile Crawler & Mobile-First Indexing Audit", () => {
    it("evaluates mobile crawler readiness cleanly and catches overflow, intrusive overlays, tiny fonts, and blocked resources", () => {
        const clean = evaluateMobileCrawlerReadiness({
            route: "/",
            viewportWidth: 360,
            viewportHeight: 800,
            scrollWidth: 360,
            fixedOverlayHeightPx: 158,
            smallTextNodeCount: 0,
            hasViewportDeviceWidth: true,
            disablesZoom: false,
            visibleNavLinksCount: 6,
            blockedResources: [],
        });
        assert.equal(clean.passed, true);
        assert.equal(clean.fixedCoveragePct, 20);
        assert.equal(clean.issues.length, 0);

        const broken = evaluateMobileCrawlerReadiness({
            route: "/puzzles/queens",
            viewportWidth: 360,
            viewportHeight: 800,
            scrollWidth: 410,
            fixedOverlayHeightPx: 240,
            smallTextNodeCount: 9,
            hasViewportDeviceWidth: true,
            disablesZoom: true,
            visibleNavLinksCount: 1,
            blockedResources: ["/puzzles?_rsc=abc123"],
        });
        assert.equal(broken.passed, false);
        assert.equal(broken.horizontalOverflowPx, 50);
        assert.equal(broken.fixedCoveragePct, 30);
        assert.equal(broken.issues.length, 6);
    });

    it("robots.ts allows Googlebot Smartphone to fetch all Next.js static chunks, images, and RSC flight payloads", () => {
        const config = robots();
        const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
        const wildcard = rules.find((r) => r.userAgent === "*");
        assert.ok(wildcard, "robots.ts must include a wildcard rule for Googlebot / Googlebot-Mobile");

        const allowList = Array.isArray(wildcard.allow)
            ? wildcard.allow
            : wildcard.allow
              ? [wildcard.allow]
              : [];
        assert.ok(allowList.includes("/"), "robots.ts must allow /");
        assert.ok(allowList.includes("/_next/static/"), "robots.ts must explicitly allow /_next/static/");
        assert.ok(allowList.includes("/_next/image"), "robots.ts must explicitly allow /_next/image");

        for (const rule of rules) {
            const disallows = Array.isArray(rule.disallow)
                ? rule.disallow
                : rule.disallow
                  ? [rule.disallow]
                  : [];
            assert.deepEqual(
                findBlockedNextJsResourcesInRobots(disallows),
                [],
                `robots.ts must not block Next.js rendering resources (found: ${disallows.join(", ")})`
            );
        }
    });

    it("layout.tsx declares explicit responsive viewport without zoom lockout, avoids content-visibility skipping, and mounts MobileQuickNav", () => {
        const layoutSrc = fs.readFileSync(path.join(ROOT, "app/layout.tsx"), "utf8");
        assert.match(layoutSrc, /width:\s*["']device-width["']/);
        assert.match(layoutSrc, /initialScale:\s*1/);
        assert.doesNotMatch(layoutSrc, /userScalable:\s*false/);
        assert.doesNotMatch(layoutSrc, /maximumScale:\s*1\b/);
        assert.doesNotMatch(
            layoutSrc,
            /content-visibility:\s*auto/,
            "app/layout.tsx must not use content-visibility: auto which can cause headless mobile crawlers to skip offscreen links/text"
        );
        assert.match(layoutSrc, /<MobileQuickNav\s*\/>/);

        const quickNavSrc = fs.readFileSync(path.join(ROOT, "components/MobileQuickNav.tsx"), "utf8");
        for (const href of ["/puzzles", "/reflex", "/memory", "/classics", "/productivity", "/tools"]) {
            assert.ok(
                quickNavSrc.includes(`href: "${href}"`),
                `MobileQuickNav must expose crawlable mobile link to ${href}`
            );
        }
        assert.match(quickNavSrc, /min-h-\[44px\]/);
    });

    it("CookieBanner stays single-row compact on mobile with >= 44px touch targets and globals.css enforces mobile >= 12px legibility", () => {
        const cookieSrc = fs.readFileSync(path.join(ROOT, "components/CookieBanner.tsx"), "utf8");
        assert.match(cookieSrc, /grid-cols-3/, "CookieBanner must lay out mobile buttons in a single 3-column row without vertical wrapping");
        assert.match(cookieSrc, /min-h-\[44px\]/, "CookieBanner buttons and policy link must meet >= 44px tap targets");
        assert.match(cookieSrc, /safe-area-inset-bottom/);

        const globalsSrc = fs.readFileSync(path.join(ROOT, "app/globals.css"), "utf8");
        assert.match(globalsSrc, /overflow-x:\s*clip/);
        assert.match(globalsSrc, /font-size:\s*0\.75rem/);
    });
});
