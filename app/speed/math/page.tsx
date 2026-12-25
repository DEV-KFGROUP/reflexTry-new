import { headers } from 'next/headers';
import { Metadata } from 'next';
import MathGame from './MathGame';
import { getToolMetadata, getToolSEOConfig } from '@/lib/seo-utils';
import { SchemaInjector } from '@/components/SchemaInjector';
import { generateToolStructuredData, generateBreadcrumbStructuredData, generateWebPageSchema } from '@/lib/structured-data';
import { ToolContent } from '@/components/ToolContent';
import { getToolContent } from '@/lib/tool-content';

export async function generateMetadata(): Promise<Metadata> {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';
    return getToolMetadata('speed-math', '/speed/math', locale);
}

export default async function Page() {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';
    const config = getToolSEOConfig('speed-math', locale);
    const content = getToolContent('speed-math', config.title, locale);
    const structuredData = generateToolStructuredData(
        'speed-math',
        config.title,
        config.description,
        `/speed/math`,
        locale
    );

    const breadcrumbSchema = generateBreadcrumbStructuredData([
        { name: "Home", url: "/" },
        { name: "Speed Tools", url: "/speed" },
        { name: config.title, url: `/speed/math` },
    ], locale);
    
    const webPageSchema = generateWebPageSchema(
        config.title,
        config.description,
        `/speed/math`,
        locale
    );

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#161614] pt-6 pb-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto space-y-8 flex flex-col items-center">
                <SchemaInjector schemas={[structuredData, breadcrumbSchema, webPageSchema]} />
                <MathGame />
                
                <div className="w-full max-w-5xl relative z-10">
                    <ToolContent
                        locale={locale}
                                title="Mental Math Speed Test"
                                description={content.description}
                                howToUse={content.howToUse}
                                howToImprove={content.howToImprove}
                                faqs={content.faqs}
                                relatedTools={content.relatedTools}
                                benefits={[
                                  "Combines timed addition, subtraction, multiplication, and division in a live lives-based format.",
                                  "Includes 5 distinct modes from 45s Beginner arithmetic up to 60s Professional one-variable equations.",
                                  "Tracks points, accuracy percentage, and remaining lives side by side so blind guessing costs chances.",
                                  "Stores your highest score per difficulty locally so you can compare repeat runs under the same settings.",
                                ]}
                                howToPlay={[
                                  "Choose a difficulty — Beginner (45s, 5 lives, +/−) through Normal (60s, 3 lives, +/−/×/÷) to Professional (algebra).",
                                  "Select Play to start the countdown timer.",
                                  "Solve the expression shown on screen—for example, compute 19 × 21 as (20 − 1)(20 + 1) = 400 − 1 = 399.",
                                  "Type your answer and press Enter (or select Submit Calculation) before time or lives run out.",
                                  "Compare your score and accuracy across rounds using the same difficulty mode; want an auto-advancing drill without Enter? Try Mental Math Sprint.",
                                ]}
                              />
                </div>
            </div>
        </div>
    );
}
