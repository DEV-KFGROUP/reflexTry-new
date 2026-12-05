import { Metadata } from 'next';
import { headers } from 'next/headers';
import ChallengesClient from './ChallengesClient';
import { generateSEOMetadata } from '@/components/SEO';
import { SchemaInjector } from '@/components/SchemaInjector';
import { generateBreadcrumbStructuredData, generateWebPageSchema } from '@/lib/structured-data';
import { getDailyChallengeForDate } from '@/utils/dailyChallenge';

export async function generateMetadata(): Promise<Metadata> {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';
    return generateSEOMetadata({
        title: "Daily Cognitive Challenges & Streak Goals | Reflextry",
        description: "Complete today's deterministic daily benchmark across reaction time, sequence memory, typing WPM, and click speed to build your cognitive training streak.",
        keywords: ["daily brain challenge", "cognitive streak", "reaction time daily goal", "daily reflex test", "brain training routine"],
        url: `/challenges`,
        type: "website",
        locale,
    });
}

export default async function ChallengesPage() {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';
    const initialChallenge = getDailyChallengeForDate();

    const breadcrumbSchema = generateBreadcrumbStructuredData([
        { name: "Home", url: "/" },
        { name: "Daily Challenges", url: "/challenges" },
    ], locale);

    const webPageSchema = generateWebPageSchema(
        "Daily Cognitive Challenges & Streak Goals | Reflextry",
        "Complete today's deterministic daily benchmark across reaction time, sequence memory, typing WPM, and click speed to build your cognitive training streak.",
        "/challenges",
        locale
    );

    return (
        <>
            <SchemaInjector schemas={[breadcrumbSchema, webPageSchema]} />
            <ChallengesClient initialChallenge={initialChallenge} />
        </>
    );
}

