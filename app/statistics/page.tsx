import { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import StatisticsClient from './StatisticsClient';
import { generateSEOMetadata } from '@/components/SEO';
import { SchemaInjector } from '@/components/SchemaInjector';
import { generateBreadcrumbStructuredData, generateWebPageSchema } from '@/lib/structured-data';

export async function generateMetadata(): Promise<Metadata> {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';
    return generateSEOMetadata({
        title: "Performance Statistics & Deep Work Analytics | Reflextry",
        description: "Track your local reaction time trends, memory span progression, typing WPM history, and Pomodoro Deep Work focus sessions with instant JSON export.",
        keywords: ["cognitive statistics", "reaction time progress chart", "pomodoro deep work log", "score history analytics", "brain training tracker"],
        url: `/statistics`,
        type: "website",
        locale,
    });
}

export default async function StatisticsPage() {
    const headersList = await headers();
    const locale = headersList.get('x-locale') || 'en';

    const breadcrumbSchema = generateBreadcrumbStructuredData([
        { name: "Home", url: "/" },
        { name: "Statistics", url: "/statistics" },
    ], locale);

    const webPageSchema = generateWebPageSchema(
        "Performance Statistics & Deep Work Analytics | Reflextry",
        "Track your local reaction time trends, memory span progression, typing WPM history, and Pomodoro Deep Work focus sessions with instant JSON export.",
        "/statistics",
        locale
    );

    return (
        <>
            <SchemaInjector schemas={[breadcrumbSchema, webPageSchema]} />
            <StatisticsClient />
            <section className="bg-[#FAF9F6] text-[#161614] pb-16 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="bg-white border border-[#E6E3DB] rounded-2xl p-6 sm:p-8 space-y-6">
                        <div className="space-y-1.5 border-b border-[#E6E3DB] pb-4">
                            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#1E40AF]">
                                Measurement &amp; Privacy
                            </p>
                            <h2 className="font-serif text-2xl font-semibold text-[#161614] tracking-tight">
                                How Performance Analytics &amp; Deep Work Tracking Work
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[#4A4842] leading-relaxed">
                            <div className="space-y-2">
                                <h3 className="text-base font-semibold text-[#161614]">Comparable Session Grouping</h3>
                                <p>
                                    Trend charts automatically group attempts by matching difficulty, input method, and unit so your millisecond reaction curves, WPM typing runs, and memory spans reflect true session-to-session progress rather than mixed settings.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-base font-semibold text-[#161614]">Integrated Deep Work Pomodoro Log</h3>
                                <p>
                                    Whenever you run the built-in Pomodoro timer from the top navigation bar, Reflextry logs your focus duration, completed intervals, and 7-day study volume alongside your cognitive warm-up runs.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-base font-semibold text-[#161614]">Local-First Storage &amp; JSON Export</h3>
                                <p>
                                    All statistics stay private inside your browser&apos;s local storage with zero account required. Export a full timestamped JSON backup at any time or review our{" "}
                                    <Link href="/methodology" className="text-[#1E40AF] hover:underline font-medium">
                                        measurement methodology
                                    </Link>
                                    .
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}

