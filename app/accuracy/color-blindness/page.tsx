import { headers } from 'next/headers';
import { Metadata } from 'next';
import ColorBlindnessGame from './ColorBlindnessGame';
import { getToolMetadata, getToolSEOConfig } from '@/lib/seo-utils';
import { SchemaInjector } from '@/components/SchemaInjector';
import { generateToolStructuredData, generateBreadcrumbStructuredData, generateWebPageSchema } from '@/lib/structured-data';
import { ToolContent } from '@/components/ToolContent';
import { getToolContent } from '@/lib/tool-content';

export async function generateMetadata(): Promise<Metadata> {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';
    return getToolMetadata('color-blindness', '/accuracy/color-blindness', locale);
}

export default async function Page() {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';
    const config = getToolSEOConfig('color-blindness', locale);
    const content = getToolContent('color-blindness', config.title, locale);
    const structuredData = generateToolStructuredData(
        'color-blindness',
        config.title,
        config.description,
        `/accuracy/color-blindness`,
        locale
    );

    const breadcrumbSchema = generateBreadcrumbStructuredData([
        { name: "Home", url: "/" },
        { name: "Accuracy Tools", url: "/accuracy" },
        { name: config.title, url: `/accuracy/color-blindness` },
    ], locale);
    
    const webPageSchema = generateWebPageSchema(
        config.title,
        config.description,
        `/accuracy/color-blindness`,
        locale
    );

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#161614] pt-6 pb-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto space-y-8 flex flex-col items-center">
                <SchemaInjector schemas={[structuredData, breadcrumbSchema, webPageSchema]} />
                <ColorBlindnessGame />
                
                <div className="w-full max-w-5xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-2xl p-4 md:p-5 flex items-start gap-3 text-amber-900 dark:text-amber-200 text-xs md:text-sm leading-relaxed">
                    <span className="font-bold text-base flex-shrink-0">⚠️</span>
                    <div>
                        <strong>Educational &amp; Hardware Notice:</strong> This online color vision game is designed strictly for educational exploration and recreational practice. Digital monitors vary widely in color calibration, gamma curves, brightness, and night-shift filters. This tool does <em>not</em> diagnose or screen for medical conditions. If you have questions about color vision, consult a licensed optometrist or ophthalmologist for clinical Ishihara plate testing.
                    </div>
                </div>

                <div className="w-full max-w-5xl bg-white dark:bg-slate-800 border border-[#E6E3DB] dark:border-slate-700 shadow-sm rounded-3xl p-6 md:p-8 relative z-10 mt-2">
                    <ToolContent
                        locale={locale}
                        title="Color Blindness Practice Test"
                        description="An interactive color-plate practice game inspired by pseudoisochromatic Ishihara charts. Explore how well you spot hidden numbers across red-green dot contrasts."
                        howToUse={content.howToUse}
                        howToImprove={content.howToImprove}
                        faqs={content.faqs}
                        relatedTools={content.relatedTools}
                        benefits={[
                            "Explore classic dot-plate number recognition interactively in the browser.",
                            "Adjust contrast tiers from subtle practice plates to clearer beginner shapes.",
                            "Notice how display brightness, calibration, and viewing distance affect color perception.",
                            "Compare repeat runs on the same calibrated screen."
                        ]}
                        howToPlay={[
                            "Select your difficulty to begin.",
                            "A large circle composed of smaller colored dots will appear.",
                            "Look for a hidden number formed by differently colored dots.",
                            "Use the on-screen keypad to enter the number you see.",
                            "If you see nothing, click 'Skip'."
                        ]}
                    />
                </div>
            </div>
        </div>
    );
}
