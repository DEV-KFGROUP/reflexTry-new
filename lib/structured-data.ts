// Server-side structured data generators
// These can be called from server components

import { getBaseUrl } from '@/lib/base-url';
import { AVAILABLE_LANGUAGES, GEO_TARGET_COUNTRIES } from '@/lib/international-seo';
import { DEFAULT_LOCALE, getLocalizedPath, isSupportedLocale, type Locale } from '@/lib/i18n/config';
import type { Article } from '@/lib/content/types';

function resolveLocale(locale?: string): Locale {
    return locale && isSupportedLocale(locale) ? locale : DEFAULT_LOCALE;
}

function buildLocalizedUrl(path: string, locale?: string): string {
    const baseUrl = getBaseUrl();
    if (path.startsWith('http')) return path;
    const loc = resolveLocale(locale);
    const localizedPath = getLocalizedPath(path || '/', loc);
    return localizedPath === '/' ? baseUrl : `${baseUrl}${localizedPath}`;
}

/**
 * Safely serializes structured data into a JSON string suitable for inline <script> tags.
 * Escapes `<` to `\u003c` so strings containing `</script>` cannot prematurely terminate the tag.
 */
export function safeJsonLdStringify(data: any): string {
    return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** Standardized SpeakableSpecification CSS selectors used across all schemas */
const SPEAKABLE_SELECTORS = ["h1", ".hero-subtitle", ".aeo-answer", "article p:first-of-type"];

export function generateToolStructuredData(_toolId: string, title: string, description: string, url: string, locale?: string) {
    const baseUrl = getBaseUrl();
    const activeLocale = resolveLocale(locale);
    const pageUrl = buildLocalizedUrl(url, activeLocale);

    return {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: title.replace(/\s*\|\s*Reflextry$/i, ''),
        description: description,
        url: pageUrl,
        image: `${baseUrl}/opengraph-image`,
        applicationCategory: "GameApplication",
        operatingSystem: "All",
        browserRequirements: "Requires JavaScript. Modern HTML5 browser.",
        inLanguage: activeLocale,
        areaServed: GEO_TARGET_COUNTRIES,
        isAccessibleForFree: true,
        publisher: {
            "@type": "Organization",
            name: "Reflextry",
            url: baseUrl,
        },
        offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
        },
    };
}

export function generateWebsiteStructuredData(locale?: string) {
    const baseUrl = getBaseUrl();
    const activeLocale = resolveLocale(locale);
    const siteUrl = buildLocalizedUrl('/', activeLocale);
    const toolsSearchUrl = buildLocalizedUrl('/tools', activeLocale);

    return {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Reflextry",
        alternateName: ["Reflextry Brain Benchmark", "Reflextry Cognitive Lab"],
        description: "Free online brain training games, millisecond reaction time tests, 9 Mensa logic & word puzzles (10,800+ levels), working memory benchmarks, typing WPM, FPS aim trainers, and interactive STEM & 3D labs.",
        url: siteUrl,
        inLanguage: activeLocale,
        availableLanguage: AVAILABLE_LANGUAGES,
        potentialAction: {
            "@type": "SearchAction",
            target: {
                "@type": "EntryPoint",
                urlTemplate: `${toolsSearchUrl}?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
        },
        publisher: {
            "@type": "Organization",
            name: "Reflextry",
            url: baseUrl
        },
    };
}

export function generateArticleStructuredData(meta: Article, slug: string, locale?: string, wordCount?: number) {
    const baseUrl = getBaseUrl();
    const activeLocale = resolveLocale(locale);
    const pageUrl = buildLocalizedUrl(`/blog/${slug}`, activeLocale);
    const resolveUrl = (u: string) => (u.startsWith("http") ? u : `${baseUrl}${u}`);

    const images: string[] = meta.image
        ? [resolveUrl(meta.image)]
        : [`${baseUrl}/opengraph-image`];

    const authorName = meta.author?.name ?? "Reflextry Editorial";
    const author: Record<string, unknown> = {
        "@type": authorName.startsWith("Reflextry") ? "Organization" : "Person",
        name: authorName,
        url: `${baseUrl}/about`
    };
    if (meta.author?.image) {
        author.image = resolveUrl(meta.author.image);
    }

    return {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: meta.title,
        description: meta.description,
        articleSection: meta.category || "Cognitive Training",
        ...(wordCount && wordCount > 0 ? { wordCount } : {}),
        datePublished: meta.publishedAt,
        dateModified: meta.updatedAt ?? meta.publishedAt,
        inLanguage: activeLocale,
        author,
        publisher: {
            "@type": "Organization",
            name: "Reflextry",
            url: baseUrl,
            logo: {
                "@type": "ImageObject",
                url: `${baseUrl}/icon.png`
            }
        },
        mainEntityOfPage: {
            "@type": "WebPage",
            "@id": pageUrl,
        },
        image: images,
        url: pageUrl,
        speakable: {
            "@type": "SpeakableSpecification",
            cssSelector: SPEAKABLE_SELECTORS
        }
    };
}

export function generateBreadcrumbStructuredData(items: { name: string; url: string }[], locale?: string) {
    const activeLocale = resolveLocale(locale);
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: buildLocalizedUrl(item.url, activeLocale),
        })),
    };
}

export function generateOrganizationSchema() {
    const baseUrl = getBaseUrl();
    return {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "Reflextry",
        url: baseUrl,
        logo: `${baseUrl}/icon.png`,
        foundingDate: "2024",
        description: "Free online cognitive training platform providing visual reaction time, working memory, 9 daily logic & word puzzles (10,800+ levels), typing WPM, FPS aim precision, and interactive STEM & 3D WebGL labs.",
        availableLanguage: AVAILABLE_LANGUAGES,
        areaServed: GEO_TARGET_COUNTRIES,
        knowsAbout: [
            "Cognitive Assessment",
            "Visual Reaction Time",
            "Working Memory Capacity",
            "Logic & Word Puzzles",
            "Daily Word Puzzles",
            "Esports Warmup Mechanics",
            "Motor Speed & Typing Benchmarks",
            "Interactive Physics & STEM Simulations",
            "3D WebGL Spatial Benchmarks"
        ],
        contactPoint: {
            "@type": "ContactPoint",
            email: "support@reflextry.com",
            contactType: "customer support",
            availableLanguage: AVAILABLE_LANGUAGES
        },
        sameAs: [
            "https://twitter.com/reflextry_",
            "https://instagram.com/reflextry_",
            "https://github.com/reflextry"
        ]
    };
}

export function generateWebPageSchema(title: string, description: string, urlPath: string, locale?: string) {
    const baseUrl = getBaseUrl();
    const activeLocale = resolveLocale(locale);
    const pageUrl = buildLocalizedUrl(urlPath, activeLocale);
    return {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        description: description,
        url: pageUrl,
        inLanguage: activeLocale,
        isPartOf: {
            "@type": "WebSite",
            url: baseUrl
        },
        publisher: {
            "@type": "Organization",
            name: "Reflextry"
        },
        speakable: {
            "@type": "SpeakableSpecification",
            cssSelector: SPEAKABLE_SELECTORS
        }
    };
}

export function generateFAQPageSchema(faqs: { question: string; answer: string }[]) {
    if (!faqs || faqs.length === 0) return null;
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map(faq => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
                "@type": "Answer",
                text: faq.answer
            }
        }))
    };
}

export function generateSpeakableSchema(cssSelectors: string[] = SPEAKABLE_SELECTORS) {
    return {
        "@context": "https://schema.org",
        "@type": "SpeakableSpecification",
        cssSelector: cssSelectors
    };
}

export function generateDefinedTermSchema(name: string, description: string, termCode: string, urlPath: string) {
    const baseUrl = getBaseUrl();
    return {
        "@context": "https://schema.org",
        "@type": "DefinedTerm",
        name: name,
        description: description,
        termCode: termCode,
        url: `${baseUrl}${urlPath}`,
        inDefinedTermSet: {
            "@type": "DefinedTermSet",
            name: "Reflextry Cognitive Glossary",
            url: `${baseUrl}/science#glossary`
        }
    };
}

export function generateSoftwareApplicationSchema(title: string, description: string, urlPath: string, category = "GameApplication") {
    const baseUrl = getBaseUrl();
    return {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: title,
        description: description,
        url: `${baseUrl}${urlPath}`,
        applicationCategory: category,
        operatingSystem: "Web Browser",
        inLanguage: "en",
        areaServed: GEO_TARGET_COUNTRIES,
        offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD"
        },
    };
}

export function generateHowToSchema(title: string, steps: string[]) {
    if (!steps || steps.length === 0) return null;
    return {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: `How to play ${title}`,
        step: steps.map(step => ({
            "@type": "HowToStep",
            text: step
        }))
    };
}

export function generateItemListSchema(items: { name: string; url: string; description: string; position: number }[]) {
    const baseUrl = getBaseUrl();
    return {
        "@context": "https://schema.org",
        "@type": "ItemList",
        numberOfItems: items.length,
        itemListElement: items.map(item => ({
            "@type": "ListItem",
            position: item.position,
            name: item.name,
            url: item.url.startsWith('http') ? item.url : `${baseUrl}${item.url}`,
            description: item.description
        }))
    };
}
