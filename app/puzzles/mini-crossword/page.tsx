import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import MiniCrosswordClient from "./MiniCrosswordClient";
import { SketchBackdrop } from "@/components/graphics/SketchBackdrop";
import { SchemaInjector } from "@/components/SchemaInjector";
import { QuickHowItWorksBar } from "@/components/QuickHowItWorksBar";
import {
    generateBreadcrumbStructuredData,
    generateToolStructuredData,
    generateWebPageSchema,
} from "@/lib/structured-data";

export const metadata: Metadata = {
    title: { absolute: "Daily Mini Crossword — Free 5×5 Word Puzzle | Reflextry" },
    description:
        "Solve a crisp 5×5 Daily Mini Crossword directly in your browser. Keyboard and tap controls, Across and Down clues, hints, timer, and shareable solve card.",
    alternates: {
        canonical: "https://www.reflextry.com/puzzles/mini-crossword",
    },
    openGraph: {
        title: "5×5 Daily Mini Crossword | Reflextry",
        description:
            "Play a fast, free 5×5 Daily Mini Crossword with numbered clues, mobile keypad support, and shareable solve times.",
        url: "https://www.reflextry.com/puzzles/mini-crossword",
        type: "website",
    },
};

export default function MiniCrosswordPage() {
    const toolSchema = generateToolStructuredData(
        "mini-crossword",
        "5×5 Daily Mini Crossword",
        "Fast 5×5 browser crossword puzzle with Across and Down clues, keyboard navigation, and shareable solve times.",
        "/puzzles/mini-crossword"
    );
    const breadcrumb = generateBreadcrumbStructuredData([
        { name: "Home", url: "/" },
        { name: "Puzzles", url: "/puzzles" },
        { name: "5×5 Daily Mini Crossword", url: "/puzzles/mini-crossword" },
    ]);
    const webPage = generateWebPageSchema(
        "5×5 Daily Mini Crossword",
        "Solve a crisp 5×5 Daily Mini Crossword in under two minutes directly in your browser.",
        "/puzzles/mini-crossword"
    );

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#161614] pb-16">
            <SchemaInjector schemas={[toolSchema, breadcrumb, webPage]} />

            <header className="relative border-b border-[#E6E3DB] bg-[#FAF9F6] overflow-hidden">
                <SketchBackdrop sketch="puzzles" variant="masthead" priority />
                <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-3">
                    <Link
                        href="/puzzles"
                        className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#57554E] hover:text-[#161614] min-h-[36px]"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Back to Puzzles Hub</span>
                    </Link>
                    <p className="text-xs font-mono font-semibold uppercase tracking-[0.12em] text-[#1E40AF]">
                        Daily Word Puzzle · 60-Second Habit
                    </p>
                    <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#161614]">
                        5×5 Daily Mini Crossword
                    </h1>
                    <p className="text-sm sm:text-base text-[#57554E] max-w-2xl leading-relaxed">
                        A compact five-by-five crossword engineered for crisp daily wordplay. Type with your keyboard or tap the on-screen letters, press Space to switch Across and Down, and beat your solve time.
                    </p>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
                <QuickHowItWorksBar href="/puzzles/mini-crossword" />
                <MiniCrosswordClient />

                <section className="rounded-2xl border border-[#E6E3DB] bg-white p-6 sm:p-8 space-y-4">
                    <h2 className="font-serif text-2xl font-medium text-[#161614]">
                        Example Clue &amp; Tips for 5×5 Mini Solves
                    </h2>
                    <p className="text-sm text-[#57554E] leading-relaxed">
                        Select any Across or Down clue or square and type your answer, pressing Space or clicking the direction toggle to switch between Across and Down. Start with short clues you know—for instance (unrelated to today&apos;s board), &ldquo;Young dog&rdquo; fills in as <span className="font-mono font-semibold text-[#161614]">PUP</span>—and let crossing letters confirm unfamiliar entries.
                    </p>
                    <p className="text-sm text-[#57554E] leading-relaxed">
                        Use <span className="font-semibold text-[#161614]">Check</span> or <span className="font-semibold text-[#161614]">Hint</span> whenever stuck; the timer records your session pace without pressuring casual play. Every Reflextry Mini edition uses everyday English vocabulary.
                    </p>
                </section>
            </main>
        </div>
    );
}
