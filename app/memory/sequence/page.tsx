import { headers } from 'next/headers';
import { Metadata } from 'next';
import SequenceGame from './SequenceGame';
import { getToolMetadata, getToolSEOConfig } from '@/lib/seo-utils';
import { SchemaInjector } from '@/components/SchemaInjector';
import { generateToolStructuredData, generateBreadcrumbStructuredData, generateWebPageSchema } from '@/lib/structured-data';
import { ToolContent } from '@/components/ToolContent';
import { getToolContent } from '@/lib/tool-content';

export async function generateMetadata(): Promise<Metadata> {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';
    return getToolMetadata('sequence-memory', '/memory/sequence', locale);
}

export default async function Page() {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';
    const config = getToolSEOConfig('sequence-memory', locale);
    const content = getToolContent('sequence-memory', config.title, locale);
    const structuredData = generateToolStructuredData(
        'sequence-memory',
        config.title,
        config.description,
        `/memory/sequence`,
        locale
    );

    const breadcrumbSchema = generateBreadcrumbStructuredData([
        { name: "Home", url: "/" },
        { name: "Memory Tools", url: "/memory" },
        { name: config.title, url: `/memory/sequence` },
    ], locale);
    
    const webPageSchema = generateWebPageSchema(
        config.title,
        config.description,
        `/memory/sequence`,
        locale
    );

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#161614] pt-6 pb-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto space-y-8 flex flex-col items-center">
                <SchemaInjector schemas={[structuredData, breadcrumbSchema, webPageSchema]} />
                <SequenceGame />
                
                <div className="w-full max-w-5xl relative z-10">
                    <ToolContent
                        locale={locale}
                                title="Sequence Memory Test"
                                description={content.description}
                                howToUse={content.howToUse}
                                howToImprove={content.howToImprove}
                                faqs={content.faqs}
                                relatedTools={content.relatedTools}
                                benefits={[
                                  "Tests ordered recall across 5 presets—from a 4-button Beginner layout up to a 16-button Professional grid.",
                                  "Beginner and Easy include lives so you can learn the sequence rules comfortably; Normal removes mistakes margin.",
                                  "Hard and Professional add an input timer so speed and order accuracy are tracked together.",
                                  "Stores your longest cleared sequence per difficulty locally for like-for-like comparison.",
                                ]}
                                howToPlay={[
                                  "Pick a difficulty — Beginner (4 buttons, 3 lives) up to Normal (4 buttons, fast flash, 1 life) or Professional (16 buttons, timed).",
                                  "Select Play and watch which squares light up in order.",
                                  "Tap or click the squares in the exact same order after the sequence finishes.",
                                  "For comparison across rounds, stick to the same grid layout and display speed.",
                                ]}
                              />
                </div>
            </div>
        </div>
    );
}
