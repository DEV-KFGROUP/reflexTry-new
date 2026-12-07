import { CONSENT_KEY } from "@/lib/cookie-consent";

export const GA_TRACKING_ID =
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-Y88CPQZ0HG";

export const GA_GTAG_SRC = `https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`;

export interface AiAssistantMatch {
    isAiReferral: boolean;
    source: string | null;
    medium: "ai_assistant" | null;
    referrerHost: string | null;
}

/**
 * Canonical lookup of AI assistant domains and UTM source tokens so Google Analytics 4
 * can separately attribute visits sent by ChatGPT, Perplexity, Claude, Gemini, Copilot, etc.
 */
export const AI_ASSISTANT_HOST_PATTERNS: ReadonlyArray<{
    pattern: RegExp;
    source: string;
}> = [
    { pattern: /(^|\.)chatgpt\.com$/i, source: "chatgpt" },
    { pattern: /(^|\.)chat\.openai\.com$/i, source: "chatgpt" },
    { pattern: /(^|\.)openai\.com$/i, source: "chatgpt" },
    { pattern: /(^|\.)perplexity\.ai$/i, source: "perplexity" },
    { pattern: /(^|\.)claude\.ai$/i, source: "claude" },
    { pattern: /(^|\.)anthropic\.com$/i, source: "claude" },
    { pattern: /(^|\.)gemini\.google\.com$/i, source: "gemini" },
    { pattern: /(^|\.)bard\.google\.com$/i, source: "gemini" },
    { pattern: /(^|\.)copilot\.microsoft\.com$/i, source: "copilot" },
    { pattern: /(^|\.)deepseek\.com$/i, source: "deepseek" },
    { pattern: /(^|\.)grok\.com$/i, source: "grok" },
    { pattern: /(^|\.)x\.ai$/i, source: "grok" },
    { pattern: /(^|\.)meta\.ai$/i, source: "meta_ai" },
    { pattern: /(^|\.)you\.com$/i, source: "you_ai" },
    { pattern: /(^|\.)phind\.com$/i, source: "phind" },
    { pattern: /(^|\.)poe\.com$/i, source: "poe" },
    { pattern: /(^|\.)mistral\.ai$/i, source: "mistral" },
];

export const AI_UTM_SOURCE_PATTERNS: ReadonlyArray<{
    pattern: RegExp;
    source: string;
}> = [
    { pattern: /^(chatgpt\.com|chatgpt|openai)$/i, source: "chatgpt" },
    { pattern: /^(perplexity\.ai|perplexity)$/i, source: "perplexity" },
    { pattern: /^(claude\.ai|claude|anthropic)$/i, source: "claude" },
    { pattern: /^(gemini\.google\.com|gemini|bard)$/i, source: "gemini" },
    { pattern: /^(copilot\.microsoft\.com|copilot|bing_chat)$/i, source: "copilot" },
    { pattern: /^(deepseek\.com|deepseek)$/i, source: "deepseek" },
    { pattern: /^(grok\.com|grok)$/i, source: "grok" },
    { pattern: /^(meta\.ai|meta_ai)$/i, source: "meta_ai" },
    { pattern: /^(you\.com|you_ai)$/i, source: "you_ai" },
    { pattern: /^(phind\.com|phind)$/i, source: "phind" },
    { pattern: /^(poe\.com|poe)$/i, source: "poe" },
    { pattern: /^(mistral\.ai|mistral)$/i, source: "mistral" },
];

/**
 * Pure detector for visits originating from AI assistants (ChatGPT, Perplexity, Claude, Gemini, Copilot, etc.)
 * via either HTTP Referer header / document.referrer or query parameters (utm_source / ref).
 */
export function detectAiAssistantTraffic(
    referrer: string | null | undefined,
    search?: string | URLSearchParams | null
): AiAssistantMatch {
    if (search) {
        try {
            const params =
                typeof search === "string"
                    ? new URLSearchParams(search.startsWith("?") ? search.slice(1) : search)
                    : search;
            const candidate = (
                params.get("utm_source") ||
                params.get("ref") ||
                params.get("source") ||
                ""
            ).trim();
            if (candidate) {
                for (const entry of AI_UTM_SOURCE_PATTERNS) {
                    if (entry.pattern.test(candidate)) {
                        return {
                            isAiReferral: true,
                            source: entry.source,
                            medium: "ai_assistant",
                            referrerHost: candidate.toLowerCase(),
                        };
                    }
                }
            }
        } catch {
            // Ignore malformed query strings
        }
    }

    if (referrer && referrer.trim().length > 0) {
        try {
            const parsed = new URL(referrer);
            const host = parsed.hostname.toLowerCase();
            for (const entry of AI_ASSISTANT_HOST_PATTERNS) {
                if (entry.pattern.test(host)) {
                    return {
                        isAiReferral: true,
                        source: entry.source,
                        medium: "ai_assistant",
                        referrerHost: host,
                    };
                }
            }
        } catch {
            // Ignore invalid referrer URLs
        }
    }

    return {
        isAiReferral: false,
        source: null,
        medium: null,
        referrerHost: null,
    };
}

/**
 * ISO 3166-1 alpha-2 country codes for the European Economic Area (27 EU + IS, LI, NO),
 * the United Kingdom (GB), and Switzerland (CH). Visitors in these regions default to
 * strict opt-in (`denied`) under GDPR / ePrivacy / Google EU User Consent Policy.
 */
export const GDPR_CONSENT_REGIONS = [
    "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
    "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
    "PL", "PT", "RO", "SK", "SI", "ES", "SE",
    "IS", "LI", "NO",
    "GB", "CH",
] as const;

/**
 * Pure resolver for a serialized localStorage consent value, used both by unit tests
 * and mirrored inside the inline GA4 bootstrap snippet.
 */
export function parseStoredConsentSignals(raw: string | null | undefined): {
    hasSavedChoice: boolean;
    analytics: "granted" | "denied";
    advertising: "granted" | "denied";
} {
    if (raw === "accepted") {
        return { hasSavedChoice: true, analytics: "granted", advertising: "granted" };
    }
    if (raw && raw !== "customized") {
        try {
            const parsed = JSON.parse(raw) as { analytics?: unknown; advertising?: unknown };
            if (
                parsed &&
                typeof parsed === "object" &&
                typeof parsed.analytics === "boolean" &&
                typeof parsed.advertising === "boolean"
            ) {
                return {
                    hasSavedChoice: true,
                    analytics: parsed.analytics ? "granted" : "denied",
                    advertising: parsed.advertising ? "granted" : "denied",
                };
            }
        } catch {
            // Ignore corrupted storage entries
        }
    }
    return { hasSavedChoice: false, analytics: "denied", advertising: "denied" };
}

/**
 * Builds the standard Google tag (gtag.js) inline initialization snippet with
 * GDPR-compliant region-based Google Consent Mode v2 and automatic AI assistant
 * traffic classification:
 * - If the visitor has saved a preference (Accept / Reject / Customize), honor it globally.
 * - Otherwise, default to `denied` for EEA + UK + Switzerland (`region: GDPR_CONSENT_REGIONS`)
 *   and `granted` for non-EEA regions (e.g. India, US, Canada, Australia) so GA4 captures
 *   full analytics data outside GDPR opt-in jurisdictions while remaining GDPR-compliant.
 */
export function buildGaBootstrapScript(trackingId: string = GA_TRACKING_ID): string {
    const regionsJson = JSON.stringify(GDPR_CONSENT_REGIONS);

    return `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
(function() {
  var hasSaved = false;
  var analyticsGranted = 'denied';
  var adGranted = 'denied';
  try {
    var raw = window.localStorage.getItem('${CONSENT_KEY}');
    if (raw === 'accepted') {
      hasSaved = true;
      analyticsGranted = 'granted';
      adGranted = 'granted';
    } else if (raw && raw !== 'customized') {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed.analytics === 'boolean' && typeof parsed.advertising === 'boolean') {
        hasSaved = true;
        analyticsGranted = parsed.analytics ? 'granted' : 'denied';
        adGranted = parsed.advertising ? 'granted' : 'denied';
      }
    }
  } catch (e) {}
  if (hasSaved) {
    gtag('consent', 'default', {
      analytics_storage: analyticsGranted,
      ad_storage: adGranted,
      ad_user_data: adGranted,
      ad_personalization: adGranted,
      wait_for_update: 500
    });
  } else {
    gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      region: ${regionsJson},
      wait_for_update: 500
    });
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      wait_for_update: 500
    });
  }
  gtag('set', 'url_passthrough', true);
})();
gtag('js', new Date());
gtag('config', '${trackingId}');
(function() {
  try {
    var ref = document.referrer || '';
    var search = window.location ? window.location.search : '';
    var combined = (ref + ' ' + search).toLowerCase();
    var aiMap = [
      ['chatgpt.com', 'chatgpt'],
      ['chat.openai.com', 'chatgpt'],
      ['perplexity.ai', 'perplexity'],
      ['claude.ai', 'claude'],
      ['gemini.google.com', 'gemini'],
      ['copilot.microsoft.com', 'copilot'],
      ['deepseek.com', 'deepseek'],
      ['grok.com', 'grok'],
      ['meta.ai', 'meta_ai'],
      ['you.com', 'you_ai'],
      ['phind.com', 'phind']
    ];
    for (var i = 0; i < aiMap.length; i++) {
      if (combined.indexOf(aiMap[i][0]) !== -1) {
        gtag('event', 'ai_assistant_referral', {
          ai_source: aiMap[i][1],
          traffic_medium: 'ai_assistant',
          page_path: window.location ? window.location.pathname : '/'
        });
        break;
      }
    }
  } catch (e) {}
})();
`.trim();
}
