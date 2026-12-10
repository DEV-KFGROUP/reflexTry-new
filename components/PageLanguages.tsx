import { getLocalizedPath, LOCALES_METADATA, type Locale } from "@/lib/i18n/config";
import { getTranslatedLocalesForRoute, normalizeRoutePath } from "@/lib/seo/indexing-policy";

/** Real, visible links let readers and crawlers discover published translations. */
export function PageLanguages({ pathname, locale }: { pathname: string; locale: Locale }) {
    const route = normalizeRoutePath(pathname);
    const locales = getTranslatedLocalesForRoute(route);
    if (locales.length < 2) return null;

    return (
        <nav aria-label="Available languages" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 border-t border-[#E6E3DB]">
            <p className="text-sm font-semibold text-[#3F3E39] mb-3">Languages</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                {locales.map(language => (
                    <li key={language}>
                        <a
                            href={getLocalizedPath(route, language)}
                            hrefLang={LOCALES_METADATA[language].hreflang}
                            lang={language}
                            aria-current={language === locale ? "page" : undefined}
                            className="inline-flex items-center min-h-11 text-[#1E40AF] underline underline-offset-4 hover:text-[#161614]"
                        >
                            {LOCALES_METADATA[language].nativeName}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
