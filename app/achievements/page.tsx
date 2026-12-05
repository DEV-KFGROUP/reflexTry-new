import { Metadata } from 'next';
import { headers } from 'next/headers';
import AchievementsClient from './AchievementsClient';
import { generateSEOMetadata } from '@/components/SEO';
import { SchemaInjector } from '@/components/SchemaInjector';
import { generateBreadcrumbStructuredData, generateWebPageSchema } from '@/lib/structured-data';

export async function generateMetadata(): Promise<Metadata> {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';
    return generateSEOMetadata({
        title: "Achievements & Cognitive Milestone Badges | Reflextry",
        description: "Explore all Reflextry milestone badges across reaction speed, memory spans, typing accuracy, daily streaks, and Mensa logic puzzles.",
        keywords: ["cognitive achievements", "brain training badges", "reaction time milestones", "streak rewards", "reflextry badges"],
        url: `/achievements`,
        type: "website",
        locale,
    });
}

export default async function AchievementsPage() {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';

    const breadcrumbSchema = generateBreadcrumbStructuredData([
        { name: "Home", url: "/" },
        { name: "Achievements", url: "/achievements" },
    ], locale);

    const webPageSchema = generateWebPageSchema(
        "Achievements & Cognitive Milestone Badges | Reflextry",
        "Explore all Reflextry milestone badges across reaction speed, memory spans, typing accuracy, daily streaks, and Mensa logic puzzles.",
        "/achievements",
        locale
    );

    return (
        <>
            <SchemaInjector schemas={[breadcrumbSchema, webPageSchema]} />
            <AchievementsClient />
        </>
    );
}

