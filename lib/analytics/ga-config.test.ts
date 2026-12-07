import { describe, it } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {
    GA_TRACKING_ID,
    GA_GTAG_SRC,
    GDPR_CONSENT_REGIONS,
    buildGaBootstrapScript,
    detectAiAssistantTraffic,
    parseStoredConsentSignals,
} from "./ga-config";

function runBootstrapWithStorage(storedConsent: string | null) {
    const dataLayer: unknown[][] = [];
    const storage = new Map<string, string>();
    if (storedConsent !== null) {
        storage.set("reflextry_cookie_consent", storedConsent);
    }
    const sandboxWindow: Record<string, unknown> = {
        dataLayer,
        localStorage: {
            getItem: (k: string) => storage.get(k) ?? null,
        },
        location: { pathname: "/", search: "" },
        document: { referrer: "" },
    };
    sandboxWindow.window = sandboxWindow;
    const context = vm.createContext(sandboxWindow);
    const script = buildGaBootstrapScript("G-Y88CPQZ0HG");
    vm.runInContext(script, context);
    return (sandboxWindow.dataLayer as unknown[]).map((entry) => Array.from(entry as ArrayLike<unknown>));
}

describe("Google Analytics 4 & AI Assistant Traffic Attribution", () => {
    it("configures a valid GA4 Measurement ID and gtag.js URL", () => {
        assert.match(GA_TRACKING_ID, /^G-[A-Z0-9]+$/);
        assert.equal(
            GA_GTAG_SRC,
            `https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`
        );
    });

    it("builds a complete GA4 bootstrap script with GDPR region-based Consent Mode v2 and AI attribution", () => {
        const script = buildGaBootstrapScript("G-Y88CPQZ0HG");
        assert.ok(script.includes("window.dataLayer = window.dataLayer || [];"));
        assert.ok(script.includes("function gtag(){dataLayer.push(arguments);}"));
        assert.ok(script.includes("gtag('consent', 'default'"));
        assert.ok(script.includes("gtag('set', 'url_passthrough', true);"));
        assert.ok(script.includes("gtag('js', new Date());"));
        assert.ok(script.includes("gtag('config', 'G-Y88CPQZ0HG');"));
        assert.ok(script.includes("chatgpt.com"));
        assert.ok(script.includes("perplexity.ai"));
        assert.ok(script.includes("ai_assistant_referral"));
        assert.equal(GDPR_CONSENT_REGIONS.length, 32);
        assert.ok(GDPR_CONSENT_REGIONS.includes("DE"));
        assert.ok(GDPR_CONSENT_REGIONS.includes("FR"));
        assert.ok(GDPR_CONSENT_REGIONS.includes("GB"));
        assert.ok(GDPR_CONSENT_REGIONS.includes("CH"));
        assert.ok(GDPR_CONSENT_REGIONS.includes("NO"));
    });

    it("defaults to denied for EEA/UK/CH and granted for non-EEA when visitor has no saved choice", () => {
        const calls = runBootstrapWithStorage(null);
        const consentDefaults = calls.filter((c) => c[0] === "consent" && c[1] === "default");
        assert.equal(consentDefaults.length, 2);

        const gdprRule = consentDefaults[0][2] as Record<string, unknown>;
        assert.equal(gdprRule.analytics_storage, "denied");
        assert.equal(gdprRule.ad_storage, "denied");
        assert.equal(gdprRule.ad_user_data, "denied");
        assert.equal(gdprRule.ad_personalization, "denied");
        assert.deepEqual(Array.from(gdprRule.region as string[]), [...GDPR_CONSENT_REGIONS]);

        const restOfWorldRule = consentDefaults[1][2] as Record<string, unknown>;
        assert.equal(restOfWorldRule.analytics_storage, "granted");
        assert.equal(restOfWorldRule.ad_storage, "granted");
        assert.equal(restOfWorldRule.region, undefined);
    });

    it("strictly honors explicit saved Reject or Customize choices globally", () => {
        assert.deepEqual(parseStoredConsentSignals(null), {
            hasSavedChoice: false,
            analytics: "denied",
            advertising: "denied",
        });

        const rejectedCalls = runBootstrapWithStorage(
            JSON.stringify({ analytics: false, advertising: false })
        );
        const rejectedDefaults = rejectedCalls.filter((c) => c[0] === "consent" && c[1] === "default");
        assert.equal(rejectedDefaults.length, 1);
        const rejectedPayload = rejectedDefaults[0][2] as Record<string, unknown>;
        assert.equal(rejectedPayload.analytics_storage, "denied");
        assert.equal(rejectedPayload.ad_storage, "denied");
        assert.equal(rejectedPayload.region, undefined);

        const analyticsOnlyCalls = runBootstrapWithStorage(
            JSON.stringify({ analytics: true, advertising: false })
        );
        const analyticsOnlyDefaults = analyticsOnlyCalls.filter(
            (c) => c[0] === "consent" && c[1] === "default"
        );
        assert.equal(analyticsOnlyDefaults.length, 1);
        const analyticsOnlyPayload = analyticsOnlyDefaults[0][2] as Record<string, unknown>;
        assert.equal(analyticsOnlyPayload.analytics_storage, "granted");
        assert.equal(analyticsOnlyPayload.ad_storage, "denied");
    });

    it("detects visits sent by ChatGPT, Perplexity, Claude, Gemini, and Copilot via referrer or UTM source", () => {
        const chatgptRef = detectAiAssistantTraffic("https://chatgpt.com/c/12345");
        assert.deepEqual(chatgptRef, {
            isAiReferral: true,
            source: "chatgpt",
            medium: "ai_assistant",
            referrerHost: "chatgpt.com",
        });

        const chatgptUtm = detectAiAssistantTraffic("", "?utm_source=chatgpt.com");
        assert.deepEqual(chatgptUtm, {
            isAiReferral: true,
            source: "chatgpt",
            medium: "ai_assistant",
            referrerHost: "chatgpt.com",
        });

        const perplexityRef = detectAiAssistantTraffic("https://www.perplexity.ai/search/brain-games");
        assert.deepEqual(perplexityRef, {
            isAiReferral: true,
            source: "perplexity",
            medium: "ai_assistant",
            referrerHost: "www.perplexity.ai",
        });

        const claudeRef = detectAiAssistantTraffic("https://claude.ai/chat/abc");
        assert.equal(claudeRef.isAiReferral, true);
        assert.equal(claudeRef.source, "claude");

        const geminiRef = detectAiAssistantTraffic("https://gemini.google.com/app");
        assert.equal(geminiRef.isAiReferral, true);
        assert.equal(geminiRef.source, "gemini");

        const organicRef = detectAiAssistantTraffic("https://www.google.com/search?q=reflextry");
        assert.deepEqual(organicRef, {
            isAiReferral: false,
            source: null,
            medium: null,
            referrerHost: null,
        });
    });
});
