import sitemap from "@/app/sitemap";
import { generateSEOMetadata } from "@/components/SEO";
import { TOOL_MAPPING } from "@/config/tool-mapping";
import { getContentBySlug } from "@/lib/content/loader";
import type { Article } from "@/lib/content/types";
import { extractLocaleFromPath, LOCALES_METADATA, SUPPORTED_LOCALES } from "@/lib/i18n/config";
import { getToolSEOConfig } from "@/lib/seo-utils";

export const metadata = generateSEOMetadata({
    title: "All Pages — Games, Tools & Guides | Reflextry",
    description: "Browse every Reflextry game, cognitive test, practical tool and guide, including published translations. Find the page and language you need in one directory.",
    keywords: ["Reflextry pages", "brain training tools", "memory tests", "reaction games"],
    url: "/site-map",
});

const toolByPath = new Map(Object.entries(TOOL_MAPPING).map(([id, path]) => [path, id]));

export default async function SiteMapPage() {
    const entries = await sitemap();
    const pages = await Promise.all(entries.map(async entry => {
        const pathname = new URL(entry.url).pathname;
        const { locale, cleanPath } = extractLocaleFromPath(pathname);
        const toolId = toolByPath.get(cleanPath);
        let title = cleanPath === "/" ? "Home" : cleanPath.slice(1).split("/").map(segment =>
            segment.replaceAll("-", " ").replace(/\b\w/g, character => character.toUpperCase())
        ).join(" / ");
        if (toolId) title = getToolSEOConfig(toolId, locale).title.replace(/\s*\|\s*Reflextry$/i, "");
        if (cleanPath.startsWith("/blog/")) {
            const { meta } = await getContentBySlug<Article>("blog", cleanPath.slice(6), locale);
            title = meta.title;
        }
        return { pathname, locale, title };
    }));

    return (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
            <header className="max-w-2xl space-y-4">
                <h1 className="font-serif text-4xl sm:text-5xl text-[#161614]">All pages &amp; languages</h1>
                <p className="text-[#57554E] leading-relaxed">Find a game, test, practical tool or guide. Each language section lists the pages available in that language.</p>
            </header>
            <nav aria-label="Directory languages" className="flex flex-wrap gap-x-5 gap-y-2">
                {SUPPORTED_LOCALES.map(locale => <a key={locale} href={`#pages-${locale}`} lang={locale} className="inline-flex min-h-11 items-center text-[#1E40AF] underline underline-offset-4">{LOCALES_METADATA[locale].nativeName}</a>)}
            </nav>
            {SUPPORTED_LOCALES.map(locale => (
                <section key={locale} id={`pages-${locale}`} lang={locale} aria-labelledby={`heading-${locale}`} className="scroll-mt-24 border-t border-[#E6E3DB] pt-8 space-y-5">
                    <h2 id={`heading-${locale}`} className="font-serif text-2xl text-[#161614]">{LOCALES_METADATA[locale].nativeName}</h2>
                    <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                        {pages.filter(page => page.locale === locale).map(page => (
                            <li key={page.pathname}><a href={page.pathname} hrefLang={LOCALES_METADATA[locale].hreflang} className="inline-flex min-h-11 items-center py-2 text-sm text-[#1E40AF] underline underline-offset-4 hover:text-[#161614]">{page.title}</a></li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}
