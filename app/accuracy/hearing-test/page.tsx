import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import HearingTestClient from "./HearingTestClient";
import { SketchBackdrop } from "@/components/graphics/SketchBackdrop";
import { SchemaInjector } from "@/components/SchemaInjector";
import { QuickHowItWorksBar } from "@/components/QuickHowItWorksBar";
import {
    generateBreadcrumbStructuredData,
    generateToolStructuredData,
    generateWebPageSchema,
} from "@/lib/structured-data";

export const metadata: Metadata = {
    title: "Hearing Frequency Test & Pitch Ear Trainer — Pure Web Audio Lab | Reflextry",
    description:
        "Test your high-frequency hearing range from 8 kHz to 19 kHz and train musical pitch discrimination down to 2 cents directly in your browser using pure Web Audio.",
    alternates: {
        canonical: "https://www.reflextry.com/accuracy/hearing-test",
    },
    openGraph: {
        title: "Hearing Frequency Test & Pitch Ear Trainer | Reflextry",
        description:
            "Safe high-frequency hearing sweep (8–19 kHz) and adaptive pitch discrimination test powered by browser Web Audio.",
        url: "https://www.reflextry.com/accuracy/hearing-test",
        type: "website",
    },
};

export default function HearingTestPage() {
    const toolSchema = generateToolStructuredData(
        "hearing-test",
        "Hearing Frequency & Pitch Ear Test",
        "Browser Web Audio lab featuring a volume-limited 8 kHz–19 kHz high-frequency hearing sweep and adaptive pitch discrimination trainer.",
        "/accuracy/hearing-test"
    );
    const breadcrumb = generateBreadcrumbStructuredData([
        { name: "Home", url: "/" },
        { name: "Accuracy Tools", url: "/accuracy" },
        { name: "Hearing & Pitch Test", url: "/accuracy/hearing-test" },
    ]);
    const webPage = generateWebPageSchema(
        "Hearing Frequency & Pitch Ear Test",
        "Check upper-band frequency audibility and test micro-interval pitch perception right in your browser.",
        "/accuracy/hearing-test"
    );

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#161614] pb-16">
            <SchemaInjector schemas={[toolSchema, breadcrumb, webPage]} />

            <header className="relative border-b border-[#E6E3DB] bg-[#FAF9F6] overflow-hidden">
                <SketchBackdrop sketch="accuracy" variant="masthead" priority />
                <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-3">
                    <Link
                        href="/accuracy"
                        className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#57554E] hover:text-[#161614] min-h-[36px]"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Back to Accuracy Tools</span>
                    </Link>
                    <p className="text-xs font-mono font-semibold uppercase tracking-[0.12em] text-[#1E40AF]">
                        Auditory Calibration · Pure Web Audio
                    </p>
                    <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#161614]">
                        Hearing Frequency &amp; Pitch Ear Test
                    </h1>
                    <p className="text-sm sm:text-base text-[#57554E] max-w-2xl leading-relaxed">
                        Check your upper-register hearing range from 8 kHz to 19 kHz with built-in volume limiting, or switch to the adaptive Pitch Ear Test to see how small a cent shift your ears can distinguish.
                    </p>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
                <QuickHowItWorksBar href="/accuracy/hearing-test" />
                <HearingTestClient />

                <section className="max-w-4xl mx-auto rounded-2xl border border-[#E6E3DB] bg-white p-6 sm:p-8 space-y-3">
                    <h2 className="font-serif text-2xl font-medium text-[#161614]">
                        Calibration Note &amp; Disclaimer
                    </h2>
                    <p className="text-sm text-[#57554E] leading-relaxed">
                        Built-in phone and laptop speakers naturally roll off high frequencies above 12–15 kHz, so over-ear or in-ear headphones provide the clearest frequency sweep. This interactive lab is designed for educational calibration and ear training rather than medical audiometry.
                    </p>
                </section>
            </main>
        </div>
    );
}
