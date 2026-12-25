import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import MentalMathSprintClient from "./MentalMathSprintClient";
import { SketchBackdrop } from "@/components/graphics/SketchBackdrop";
import { SchemaInjector } from "@/components/SchemaInjector";
import { QuickHowItWorksBar } from "@/components/QuickHowItWorksBar";
import {
    generateBreadcrumbStructuredData,
    generateToolStructuredData,
    generateWebPageSchema,
} from "@/lib/structured-data";

export const metadata: Metadata = {
    title: { absolute: "Mental Math Sprint — 120-Second Speed Test | Reflextry" },
    description:
        "Train lightning-fast mental arithmetic with zero-latency auto-advancing questions. Customize 60s, 120s, or 180s sprints, Standard or Quant ranges, and + − × ÷ operations.",
    alternates: {
        canonical: "https://www.reflextry.com/speed/mental-math-sprint",
    },
    openGraph: {
        title: "120-Second Mental Math Sprint | Reflextry",
        description:
            "Zetamac-style rapid mental arithmetic drill with instant auto-advance, Quant mode, and live problems-per-minute tracking.",
        url: "https://www.reflextry.com/speed/mental-math-sprint",
        type: "website",
    },
};

export default function MentalMathSprintPage() {
    const toolSchema = generateToolStructuredData(
        "mental-math-sprint",
        "120-Second Mental Math Sprint",
        "Zero-latency Zetamac-style mental arithmetic speed test with configurable operations, Quant mode, and problems-per-minute tracking.",
        "/speed/mental-math-sprint"
    );
    const breadcrumb = generateBreadcrumbStructuredData([
        { name: "Home", url: "/" },
        { name: "Speed Tools", url: "/speed" },
        { name: "120s Mental Math Sprint", url: "/speed/mental-math-sprint" },
    ]);
    const webPage = generateWebPageSchema(
        "120-Second Mental Math Sprint",
        "Solve as many addition, subtraction, multiplication, and clean division problems as possible with zero-latency auto-advance.",
        "/speed/mental-math-sprint"
    );

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#161614] pb-16">
            <SchemaInjector schemas={[toolSchema, breadcrumb, webPage]} />

            <header className="relative border-b border-[#E6E3DB] bg-[#FAF9F6] overflow-hidden">
                <SketchBackdrop sketch="speed" variant="masthead" priority />
                <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-3">
                    <Link
                        href="/speed"
                        className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#57554E] hover:text-[#161614] min-h-[36px]"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Back to Speed Tools</span>
                    </Link>
                    <p className="text-xs font-mono font-semibold uppercase tracking-[0.12em] text-[#1E40AF]">
                        Quant &amp; Processing Velocity · Zero-Latency Advance
                    </p>
                    <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#161614]">
                        120-Second Mental Math Sprint
                    </h1>
                    <p className="text-sm sm:text-base text-[#57554E] max-w-2xl leading-relaxed">
                        Inspired by classic quant trading arithmetic drills: every exact answer advances immediately without hitting Enter. Toggle individual operations, switch between Standard and Quant ranges, and track your problems-per-minute pace.
                    </p>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
                <QuickHowItWorksBar href="/speed/mental-math-sprint" />
                <MentalMathSprintClient />

                <section className="max-w-3xl mx-auto rounded-2xl border border-[#E6E3DB] bg-white p-6 sm:p-8 space-y-4">
                    <h2 className="font-serif text-2xl font-medium text-[#161614]">
                        How to Run the Sprint &amp; Personal Baselines
                    </h2>
                    <p className="text-sm text-[#57554E] leading-relaxed">
                        Choose Standard or Quant ranges, toggle the operations (+, −, ×, ÷) you want to practice, pick 60s, 120s, or 180s, and start. Type your answer directly—for example, typing <span className="font-mono font-semibold text-[#161614]">14</span> for <span className="font-mono font-semibold text-[#161614]">8 + 6</span> advances automatically to the next problem without pressing Enter.
                    </p>
                    <p className="text-sm text-[#57554E] leading-relaxed">
                        Treat your first completed run as your baseline and compare only runs with identical duration, tier, and enabled operations. A 60-second sprint and a 180-second sprint are separate sessions rather than interchangeable totals.
                    </p>
                </section>
            </main>
        </div>
    );
}
