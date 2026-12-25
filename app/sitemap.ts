import { MetadataRoute } from 'next';
import { getContentSlugs, getContentBySlug } from '@/lib/content/loader';
import { getBaseUrl } from '@/lib/base-url';
import {
    getHreflangAlternatesForRoute,
    getTranslatedLocalesForRoute,
} from '@/lib/seo/indexing-policy';
import { DEFAULT_LOCALE, getLocalizedPath } from '@/lib/i18n/config';
import type { Article } from '@/lib/content/types';

export const dynamic = 'force-static';

// All public static routes in the application
const STATIC_ROUTES = [
    '', // Home
    '/about',
    '/privacy',
    '/terms',
    '/cookies',
    '/contact',
    '/blog',
    '/faq',
    '/science',
    '/methodology',
    '/training-programs',
    '/tools',
    '/site-map',
    '/leaderboard',
    '/statistics',
    '/challenges',
    '/achievements',
    '/cognitive-profile',
];

const GAME_ROUTES = [
    // Memory
    '/memory',
    '/memory/number',
    '/memory/sequence',
    '/memory/visual',
    '/memory/color',
    '/memory/shape',
    '/memory/symbol',
    '/memory/word-recall',
    '/memory/card-match',
    '/memory/chimp-test',
    '/memory/verbal-memory',
    '/memory/object-tracking',
    '/memory/n-back',
    // Reflex
    '/reflex',
    '/reflex/reaction',
    '/reflex/sound',
    '/reflex/grid',
    '/reflex/peripheral',
    '/reflex/direction',
    '/reflex/multi-stimulus',
    '/reflex/sequence-reaction',
    '/reflex/whack-a-mole',
    '/reflex/color-switch',
    '/reflex/time-perception',
    '/reflex/go-no-go',
    '/reflex/flanker',
    '/reflex/choice-reaction',
    // Speed
    '/speed',
    '/speed/click',
    '/speed/typing',
    '/speed/math',
    '/speed/words',
    '/speed/grid',
    '/speed/number-rush',
    '/speed/quick-sort',
    '/speed/schulte-table',
    '/speed/mental-math-sprint',
    // Accuracy
    '/accuracy',
    '/accuracy/pattern-matching',
    '/accuracy/precision-click',
    '/accuracy/data',
    '/accuracy/image-recognition',
    '/accuracy/angle-estimation',
    '/accuracy/color-match',
    '/accuracy/color-blindness',
    '/accuracy/mental-rotation',
    '/accuracy/hearing-test',
    // Gaming
    '/gaming',
    '/gaming/aim',
    '/gaming/reaction',
    '/gaming/endless-dodge',
    '/gaming/stroop-drop',
    '/gaming/target-tracking',
    '/gaming/flick-shot',
    '/gaming/rhythm-tap',
    // STEM & Physics Lab
    '/stem',
    '/stem/gravity-lab',
    '/stem/laser-reflection',
    '/stem/projectile-cannon',
    '/stem/torque-balance',
    // 3D Interactive Lab
    '/lab-3d',
    '/lab-3d/solar-gravity',
    '/lab-3d/spatial-aim',
    // 2-Player Battle Arena
    '/multiplayer',
    '/multiplayer/reaction-duel',
    '/multiplayer/math-tug-of-war',
    '/multiplayer/cannon-battle',
    // Student & Work Suite
    '/productivity',
    '/productivity/graphing-calculator',
    '/productivity/unit-converter',
    '/productivity/gpa-calculator',
    '/productivity/flashcards',
    '/productivity/speed-reading',
    '/productivity/ten-key',
    '/productivity/focus-sprint',
    // Flagship Classics
    '/classics',
    '/classics/wordle',
    '/classics/tetris',
    '/classics/chess',
    // Mensa Logic & Word Puzzles
    '/puzzles',
    '/puzzles/queens',
    '/puzzles/tango',
    '/puzzles/zip',
    '/puzzles/mini-sudoku',
    '/puzzles/patches',
    '/puzzles/sumbreak',
    '/puzzles/wend',
    '/puzzles/pinpoint',
    '/puzzles/crossclimb',
    '/puzzles/mini-crossword',
    '/puzzles/connections',
    '/puzzles/nonogram',
    '/puzzles/sudoku',
    '/puzzles/word-search',
    '/puzzles/kakuro',
    '/puzzles/hashi',
    '/puzzles/minesweeper',
    '/puzzles/anagram',
    '/puzzles/print',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const siteUrl = getBaseUrl();
    const allRoutes = [...STATIC_ROUTES, ...GAME_ROUTES];

    const entries: MetadataRoute.Sitemap = [];

    for (const route of allRoutes) {
        const isHome = route === '';
        const routePath = isHome ? '/' : route;
        const priority = isHome ? 1.0 : route.split('/').length === 2 ? 0.9 : 0.8;
        const translatedLocales = getTranslatedLocalesForRoute(routePath);
        const hasLocalizedAlternates = translatedLocales.length > 1;
        const alternates = hasLocalizedAlternates
            ? { languages: getHreflangAlternatesForRoute(routePath, siteUrl) }
            : undefined;

        for (const loc of translatedLocales) {
            const localizedPath = getLocalizedPath(routePath, loc);
            const localizedUrl = localizedPath === '/' ? siteUrl : `${siteUrl}${localizedPath}`;

            entries.push({
                url: localizedUrl,
                changeFrequency: isHome ? 'daily' : 'weekly',
                priority: loc === DEFAULT_LOCALE ? priority : Math.max(0.5, Number((priority - 0.1).toFixed(1))),
                ...(alternates ? { alternates } : {}),
            });
        }
    }

    const blogSlugs = await getContentSlugs('blog');
    for (const file of blogSlugs) {
        const cleanSlug = file.replace(/\.mdx?$/, '');
        const routePath = `/blog/${cleanSlug}`;
        const translatedLocales = getTranslatedLocalesForRoute(routePath);
        const hasLocalizedAlternates = translatedLocales.length > 1;
        const alternates = hasLocalizedAlternates
            ? { languages: getHreflangAlternatesForRoute(routePath, siteUrl) }
            : undefined;

        for (const loc of translatedLocales) {
            const localizedPath = getLocalizedPath(routePath, loc);
            const localizedBlogUrl = `${siteUrl}${localizedPath}`;

            // Each translation has its own editorial publication/update date.
            const { meta } = await getContentBySlug<Article>('blog', cleanSlug, loc);
            const modified = new Date(meta.updatedAt ?? meta.publishedAt);
            const lastModified = Number.isFinite(modified.getTime()) && modified.getTime() <= Date.now()
                ? modified : undefined;

            entries.push({
                url: localizedBlogUrl,
                ...(lastModified ? { lastModified } : {}),
                changeFrequency: 'weekly',
                priority: loc === DEFAULT_LOCALE ? 0.7 : 0.6,
                ...(alternates ? { alternates } : {}),
            });
        }
    }

    return entries;
}

