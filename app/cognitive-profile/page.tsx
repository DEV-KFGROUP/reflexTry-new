import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CognitiveProfileClient from "./CognitiveProfileClient";
import { SketchBackdrop } from "@/components/graphics/SketchBackdrop";
import { SchemaInjector } from "@/components/SchemaInjector";
import { QuickHowItWorksBar } from "@/components/QuickHowItWorksBar";
import { generateBreadcrumbStructuredData, generateWebPageSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
    title: { absolute: "3-Minute Cognitive Profile Test | Reflextry" },
    description:
        "Take a fast 3-minute cognitive benchmark across visual reflex, working memory span, mental math speed, and pattern logic. Instant 4-axis radar chart and shareable score card.",
    alternates: {
        canonical: "https://www.reflextry.com/cognitive-profile",
    },
    openGraph: {
        title: "3-Minute Cognitive Profile Test | Reflextry",
        description:
            "Benchmark visual reflex, working memory, mental speed, and pattern logic in one 3-minute browser assessment with an instant radar chart.",
        url: "https://www.reflextry.com/cognitive-profile",
        type: "website",
    },
};

export default function CognitiveProfilePage() {
    const breadcrumb = generateBreadcrumbStructuredData([
        { name: "Home", url: "/" },
        { name: "3-Minute Cognitive Profile", url: "/cognitive-profile" },
    ]);
    const webPage = generateWebPageSchema(
        "3-Minute Cognitive Profile Test",
        "Guided four-stage browser benchmark measuring visual reflex, working memory span, mental arithmetic velocity, and deductive pattern logic.",
        "/cognitive-profile"
    );

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#161614] pb-16">
            <SchemaInjector schemas={[breadcrumb, webPage]} />

            {/* Illustrated Editorial Masthead */}
            <header className="relative border-b border-[#E6E3DB] bg-[#FAF9F6] overflow-hidden">
                <SketchBackdrop sketch="memory" variant="masthead" priority />
                <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11 space-y-3">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#57554E] hover:text-[#161614] min-h-[36px]"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Back to Reflextry</span>
                    </Link>
                    <p className="text-xs font-mono font-semibold uppercase tracking-[0.12em] text-[#1E40AF]">
                        Unified 4-Axis Benchmark · Free Browser Assessment
                    </p>
                    <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#161614] [text-wrap:balance]">
                        Daily 3-Minute Cognitive Profile
                    </h1>
                    <p className="text-sm sm:text-base text-[#57554E] max-w-2xl leading-relaxed">
                        Measure four independent cognitive dimensions in one focused run — Visual Reflex, Working Memory, Mental Speed, and Pattern Logic — then save your personal radar baseline locally.
                    </p>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
                <QuickHowItWorksBar href="/cognitive-profile" />
                <CognitiveProfileClient />

                <section className="max-w-4xl mx-auto rounded-2xl border border-[#E6E3DB] bg-white p-6 sm:p-8 space-y-4">
                    <h2 className="font-serif text-2xl font-medium text-[#161614]">
                        How the 4-Axis Cognitive Score Works
                    </h2>
                    <p className="text-sm text-[#57554E] leading-relaxed">
                        Each stage isolates a distinct everyday cognitive skill rather than collapsing everything into one narrow test. Visual Reflex records millisecond stimulus response across three randomized intervals; Working Memory expands a 3×3 spatial sequence to find your short-term span; Mental Speed runs a 30-second auto-advancing arithmetic sprint; and Pattern Logic tests four non-trivial sequence rules.
                    </p>
                    <p className="text-sm text-[#57554E] leading-relaxed">
                        Because every score is stored privately in your browser&apos;s local storage, you can retest at different times of day—after sleep, caffeine, or a focus sprint—to track your own week-over-week baseline delta. Results are normalized across the four in-browser tasks for personal baseline tracking rather than a clinical evaluation or IQ score.
                    </p>
                </section>
            </main>
        </div>
    );
}
