import { headers } from 'next/headers';
import { Metadata } from 'next';
import TypingGame from './TypingGame';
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
    return getToolMetadata('typing-speed', '/speed/typing', locale);
}

export default async function Page() {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';
    const config = getToolSEOConfig('typing-speed', locale);
    const content = getToolContent('typing-speed', config.title, locale);
    const typingDef = AEO_DEFINITIONS['typing-wpm'];

    const structuredData = generateToolStructuredData(
        'typing-speed',
        config.title,
        config.description,
        `/speed/typing`,
        locale
    );

    const breadcrumbSchema = generateBreadcrumbStructuredData([
        { name: "Home", url: "/" },
        { name: "Speed Tools", url: "/speed" },
        { name: config.title, url: `/speed/typing` },
    ], locale);
    
    const webPageSchema = generateWebPageSchema(
        config.title,
        config.description,
        `/speed/typing`,
        locale
    );

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#161614] pt-6 pb-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto space-y-6 flex flex-col items-center">
                <SchemaInjector schemas={[structuredData, breadcrumbSchema, webPageSchema]} />
                <div className="w-full max-w-5xl">
                    <QuickHowItWorksBar href="/speed/typing" />
                </div>
                <TypingGame />

                <div className="w-full max-w-5xl">
                    <AEOAnswerBlock 
                        question="What is a good typing speed in Words Per Minute (WPM)?"
                        answer={typingDef.quickAnswer}
                        keyPoints={["Read speed together with accuracy", "Compare passages of similar difficulty", "Keep the test duration and keyboard consistent"]}
                    />
                </div>
                
                <div className="w-full max-w-5xl relative z-10">
                    <ToolContent
                        locale={locale}
                                title="Typing Speed Test"
                                description={content.description}
                                howToUse={content.howToUse}
                                howToImprove={content.howToImprove}
                                faqs={content.faqs}
                                relatedTools={content.relatedTools}
                                benefits={[
                                  "Reports words per minute (WPM) alongside accuracy so careful, low-error runs are easy to distinguish from rushed typing.",
                                  "Supports five difficulty presets from short lowercase phrases up to code snippets and symbol-heavy text.",
                                  "Highlights mistyped characters in real time and enforces strike caps on Normal, Hard, and Professional.",
                                  "Saves per-difficulty best records locally so you can compare repeat runs on the same keyboard.",
                                ]}
                                howToPlay={[
                                  "Select a difficulty — Beginner (lowercase words, no strike limit) up to Hard (code snippets) or Professional.",
                                  "Select Play and start typing the shown passage into the input field.",
                                  "Correct characters mark cleanly while typos highlight immediately and reduce remaining strikes on stricter modes.",
                                  "Finish the passage or play until the timer ends, then review your WPM and accuracy together.",
                                ]}
                              />
                </div>
            </div>
        </div>
    );
}
