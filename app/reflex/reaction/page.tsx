import { Metadata } from 'next';
import ReactionGame from './ReactionGame';
import { getToolMetadata, getToolSEOConfig } from '@/lib/seo-utils';
import { SchemaInjector } from '@/components/SchemaInjector';
import { generateToolStructuredData, generateBreadcrumbStructuredData, generateWebPageSchema } from '@/lib/structured-data';
import { ToolContent } from '@/components/ToolContent';
import { getToolContent } from '@/lib/tool-content';
import { QuickHowItWorksBar } from '@/components/QuickHowItWorksBar';

import { AEOAnswerBlock } from '@/components/AEOAnswerBlock';
import { AEO_DEFINITIONS } from '@/lib/aeo-definitions';

export async function generateMetadata(): Promise<Metadata> {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';
    return getToolMetadata('reaction-time', '/reflex/reaction', locale);
}

import { headers } from 'next/headers';

export default async function Page() {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';
    const config = getToolSEOConfig('reaction-time', locale);
    const content = getToolContent('reaction-time', config.title, locale);
    const reactionDef = AEO_DEFINITIONS['reaction-time'];

    const structuredData = generateToolStructuredData(
        'reaction-time',
        config.title,
        config.description,
        `/reflex/reaction`,
        locale
    );

    const breadcrumbSchema = generateBreadcrumbStructuredData([
        { name: "Home", url: "/" },
        { name: "Reflex Tools", url: "/reflex" },
        { name: config.title, url: `/reflex/reaction` },
    ], locale);
    
    const webPageSchema = generateWebPageSchema(
        config.title,
        config.description,
        `/reflex/reaction`,
        locale
    );

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#161614] pt-6 pb-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto space-y-6 flex flex-col items-center">
                <SchemaInjector schemas={[structuredData, breadcrumbSchema, webPageSchema]} />
                <div className="w-full max-w-5xl">
                    <QuickHowItWorksBar href="/reflex/reaction" />
                </div>
                <ReactionGame />

                <div className="w-full max-w-5xl">
                    <AEOAnswerBlock 
                        question="What is a good reaction time in milliseconds?"
                        answer={reactionDef.quickAnswer}
                        keyPoints={["Compare the same device and difficulty", "Repeat trials rather than judging one result", "Browser timing includes screen and input delays"]}
                    />
                </div>
                
                <div className="w-full max-w-5xl relative z-10">
                    <ToolContent
                        locale={locale}
                                title="Reaction Time Test"
                                description={content.description}
                                howToUse={content.howToUse}
                                howToImprove={content.howToImprove}
                                faqs={content.faqs}
                                relatedTools={content.relatedTools}
                                benefits={[
                                  "Records browser click/tap response latency in milliseconds across 5 difficulty levels.",
                                  "Runs multiple trials per session so you can evaluate your average and best valid time together.",
                                  "Adds misfire detection and distractor flashes on stricter modes to separate guessing from real responses.",
                                  "Clarifies device and screen latency factors so you know to compare sessions on the same setup.",
                                ]}
                                howToPlay={[
                                  "Choose a difficulty level — Beginner (no misfire penalty) through Normal (5 rounds) to Professional (moved targets and distractor flashes).",
                                  "Select Start Benchmark and wait while the pad is red.",
                                  "On Hard/Professional, ignore decoy yellow or blue warning flashes before the real green signal.",
                                  "Click, tap, or press Space as soon as the signal turns green (or click the green dot in Professional mode).",
                                  "Avoid clicking early—premature taps trigger a misfire rather than a valid millisecond reading.",
                                ]}
                              />
                </div>
            </div>
        </div>
    );
}
