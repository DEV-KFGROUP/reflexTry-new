import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ConnectionsClient from "./ConnectionsClient";
import { SketchBackdrop } from "@/components/graphics/SketchBackdrop";
import { SchemaInjector } from "@/components/SchemaInjector";
import { QuickHowItWorksBar } from "@/components/QuickHowItWorksBar";
import {
    generateBreadcrumbStructuredData,
    generateToolStructuredData,
    generateWebPageSchema,
} from "@/lib/structured-data";

export const metadata: Metadata = {
    title: { absolute: "Connections — Free Word Grouping Puzzle | Reflextry" },
    description:
        "Group 16 words into four hidden categories of four in Reflextry Connections. Instant One Away hints, six handcrafted editions, and shareable colored emoji results.",
    alternates: {
        canonical: "https://www.reflextry.com/puzzles/connections",
    },
    openGraph: {
        title: "Connections 4×4 Word Grouping Puzzle | Reflextry",
        description:
            "Find four hidden word categories of four in this free browser Connections game with daily rotations and shareable emoji grids.",
        url: "https://www.reflextry.com/puzzles/connections",
        type: "website",
    },
};

export default function ConnectionsPage() {
    const toolSchema = generateToolStructuredData(
        "connections",
        "Connections 4×4 Word Grouping Puzzle",
        "Group 16 words into four hidden categories across Straightforward, Moderate, Tricky, and Expert tiers.",
        "/puzzles/connections"
    );
    const breadcrumb = generateBreadcrumbStructuredData([
        { name: "Home", url: "/" },
        { name: "Puzzles", url: "/puzzles" },
        { name: "Connections 4×4", url: "/puzzles/connections" },
    ]);
    const webPage = generateWebPageSchema(
        "Connections 4×4 Word Grouping Puzzle",
        "Sort 16 words into four hidden categories before running out of tries.",
        "/puzzles/connections"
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
                        Lateral Thinking · 4×4 Word Grouping
                    </p>
                    <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#161614]">
                        Connections 4×4
                    </h1>
                    <p className="text-sm sm:text-base text-[#57554E] max-w-2xl leading-relaxed">
                        Spot the hidden threads connecting 16 words into four exact groups of four. Watch out for wordplay and compound-word red herrings—you have four mistakes to clear the board.
                    </p>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
                <QuickHowItWorksBar href="/puzzles/connections" />
                <ConnectionsClient />

                <section className="max-w-3xl mx-auto rounded-2xl border border-[#E6E3DB] bg-white p-6 sm:p-8 space-y-4">
                    <h2 className="font-serif text-2xl font-medium text-[#161614]">
                        Worked Example &amp; Difficulty Tiers
                    </h2>
                    <p className="text-sm text-[#57554E] leading-relaxed">
                        Select four related words—for example, <span className="font-semibold text-[#161614]">oak, birch, maple, and elm</span> form a tree species group—then press <span className="font-semibold text-[#161614]">Submit</span>. Use <span className="font-semibold text-[#161614]">Shuffle</span> whenever misleading pairings overlap, <span className="font-semibold text-[#161614]">Deselect All</span> to clear picks, and <span className="font-semibold text-[#161614]">Reset Board</span> to start over cleanly.
                    </p>
                    <p className="text-sm text-[#57554E] leading-relaxed">
                        Every Connections board contains four hidden categories ranked from Straightforward (ochre) to Moderate (sage), Tricky (sky cobalt), and Expert (plum). Pay close attention to &ldquo;One away!&rdquo; hints before spending your four allowed mistakes. Note: puzzles currently use English word sets.
                    </p>
                </section>
            </main>
        </div>
    );
}
