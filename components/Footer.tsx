"use client";

import Link from "next/link";
import { Twitter, Instagram, ChevronDown, ArrowUpRight } from "lucide-react";
import Image from "next/image";

import { useTranslation } from "@/lib/i18n/context";
import { PREFERENCES_EVENT } from "@/lib/cookie-consent";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { TOOL_COUNT } from "@/config/tool-mapping";
import {
    FEATURED_FLAGSHIP_LINKS,
    PROGRESS_LINKS,
    RESEARCH_LINKS,
    COMPANY_LEGAL_LINKS,
    SITE_CATEGORIES,
} from "@/lib/site-navigation";

const CATEGORY_COUNTS = Object.fromEntries(SITE_CATEGORIES.map((c) => [c.href, c.toolCount]));

const FOOTER_BENCHMARKS = [
    { label: "Reflex Arena", href: "/reflex", count: CATEGORY_COUNTS["/reflex"] ?? 13 },
    { label: "Memory Arena", href: "/memory", count: CATEGORY_COUNTS["/memory"] ?? 12 },
    { label: "Speed Arena", href: "/speed", count: CATEGORY_COUNTS["/speed"] ?? 9 },
    { label: "Accuracy Arena", href: "/accuracy", count: CATEGORY_COUNTS["/accuracy"] ?? 9 },
    { label: "Gaming Arena", href: "/gaming", count: CATEGORY_COUNTS["/gaming"] ?? 7 },
    { label: `All ${TOOL_COUNT} Tools`, href: "/tools" },
];

const FOOTER_PUZZLES_AND_LABS = [
    { label: "Logic & Word Puzzles", href: "/puzzles", count: CATEGORY_COUNTS["/puzzles"] ?? 16 },
    { label: "Flagship Classics", href: "/classics", count: CATEGORY_COUNTS["/classics"] ?? 3 },
    { label: "Student & Work Suite", href: "/productivity", count: CATEGORY_COUNTS["/productivity"] ?? 7 },
    { label: "STEM & Physics Lab", href: "/stem", count: CATEGORY_COUNTS["/stem"] ?? 4 },
    { label: "3D Interactive Lab", href: "/lab-3d", count: CATEGORY_COUNTS["/lab-3d"] ?? 2 },
    { label: "2-Player Battle Arena", href: "/multiplayer", count: CATEGORY_COUNTS["/multiplayer"] ?? 3 },
];

export function Footer() {
    const { t, getLocalizedHref } = useTranslation();

    return (
        <footer className="mt-20 bg-white border-t border-[#E6E3DB] text-[#161614] font-sans pb-24 sm:pb-8">
            {/* Quick-Access Popular Tools Strip */}
            <div className="border-b border-[#E6E3DB] bg-lab-dots bg-[#FAF9F6]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center gap-x-6 gap-y-2">
                    <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-[0.12em] text-[#66635B] shrink-0">
                        <span className="h-[1px] w-3.5 bg-[#1E40AF]" aria-hidden="true" />
                        <span>Popular Tools</span>
                    </span>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                        {FEATURED_FLAGSHIP_LINKS.map((item) => (
                            <Link
                                key={item.href}
                                href={getLocalizedHref(item.href)}
                                prefetch={false}
                                className="inline-flex items-center gap-1 min-w-[44px] min-h-[44px] sm:min-h-[32px] py-1 text-xs font-medium text-[#3F3E39] hover:text-[#1E40AF] transition-colors touch-manipulation"
                            >
                                <span>{item.label}</span>
                                <ArrowUpRight className="w-3 h-3 opacity-45" aria-hidden="true" />
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 mb-12">
                    {/* Col 1: Brand & Editorial Colophon */}
                    <div className="lg:col-span-4 space-y-4 pr-0 lg:pr-6">
                        <Link
                            href={getLocalizedHref("/")}
                            className="inline-flex items-center gap-2.5 group w-fit min-h-[44px] touch-manipulation"
                        >
                            <div className="relative w-9 h-9 flex items-center justify-center overflow-hidden rounded-lg border border-[#161614] bg-[#161614] shadow-[0_2px_6px_rgba(22,22,20,0.12)] group-hover:scale-[1.03] transition-transform shrink-0">
                                <Image
                                    src="/logo-80x80.png"
                                    alt=""
                                    width={28}
                                    height={28}
                                    referrerPolicy="no-referrer"
                                    className="object-contain"
                                />
                            </div>
                            <div className="flex flex-col">
                                <span className="font-serif text-xl font-semibold text-[#161614] tracking-tight leading-none">
                                    Reflextry
                                </span>
                                <span className="text-xs text-[#66635B] mt-0.5">
                                    Independent Cognitive &amp; Puzzle Lab
                                </span>
                            </div>
                        </Link>
                        <p className="text-[#57554E] text-sm leading-relaxed max-w-sm">
                            {t(
                                "footer.tagline",
                                "Free browser benchmarks, daily logic puzzles, and practical study tools. Straightforward scoring in milliseconds, spans, and accuracy—with zero sign-up required."
                            )}
                        </p>
                        <div className="flex gap-2.5 pt-1">
                            {[
                                {
                                    icon: Twitter,
                                    href: "https://twitter.com/reflextry_",
                                    label: "Twitter",
                                },
                                {
                                    icon: Instagram,
                                    href: "https://instagram.com/reflextry_",
                                    label: "Instagram",
                                },
                            ].map((social) => (
                                <Link
                                    key={social.label}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-2.5 bg-[#FAF9F6] border border-[#E6E3DB] rounded-lg text-[#57554E] hover:text-[#161614] hover:border-[#161614] transition-colors touch-manipulation"
                                    aria-label={social.label}
                                >
                                    <social.icon className="w-4 h-4" aria-hidden="true" />
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Col 2: Cognitive Benchmarks */}
                    <div className="lg:col-span-2">
                        <p className="text-xs font-semibold text-[#66635B] uppercase tracking-[0.12em] mb-4">
                            Benchmarks
                        </p>
                        <ul className="space-y-1 sm:space-y-1.5">
                            {FOOTER_BENCHMARKS.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={getLocalizedHref(link.href)}
                                        prefetch={false}
                                        className="inline-flex items-center justify-between gap-2 w-full min-w-[44px] min-h-[44px] sm:min-h-[30px] py-1 sm:py-0.5 text-sm text-[#3F3E39] hover:text-[#1E40AF] transition-colors touch-manipulation"
                                    >
                                        <span>{link.label}</span>
                                        {link.count !== undefined && (
                                            <span className="text-xs font-mono text-[#66635B] tabular-nums">
                                                {link.count}
                                            </span>
                                        )}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Col 3: Puzzles, Classics & Labs */}
                    <div className="lg:col-span-2">
                        <p className="text-xs font-semibold text-[#66635B] uppercase tracking-[0.12em] mb-4">
                            Puzzles &amp; Labs
                        </p>
                        <ul className="space-y-1 sm:space-y-1.5">
                            {FOOTER_PUZZLES_AND_LABS.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={getLocalizedHref(link.href)}
                                        prefetch={false}
                                        className="inline-flex items-center justify-between gap-2 w-full min-w-[44px] min-h-[44px] sm:min-h-[30px] py-1 sm:py-0.5 text-sm text-[#3F3E39] hover:text-[#1E40AF] transition-colors touch-manipulation"
                                    >
                                        <span>{link.label}</span>
                                        <span className="text-xs font-mono text-[#66635B] tabular-nums">
                                            {link.count}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Col 4: Progress & Research */}
                    <div className="lg:col-span-2">
                        <p className="text-xs font-semibold text-[#66635B] uppercase tracking-[0.12em] mb-4">
                            Progress &amp; Research
                        </p>
                        <ul className="space-y-1 sm:space-y-1.5">
                            {[...PROGRESS_LINKS, ...RESEARCH_LINKS].map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={getLocalizedHref(link.href)}
                                        prefetch={false}
                                        className="inline-flex items-center w-full min-w-[44px] min-h-[44px] sm:min-h-[30px] py-1 sm:py-0.5 text-sm text-[#3F3E39] hover:text-[#1E40AF] transition-colors touch-manipulation"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Col 5: About & Policies */}
                    <div className="lg:col-span-2">
                        <p className="text-xs font-semibold text-[#66635B] uppercase tracking-[0.12em] mb-4">
                            About &amp; Policies
                        </p>
                        <ul className="space-y-1 sm:space-y-1.5">
                            {COMPANY_LEGAL_LINKS.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={getLocalizedHref(link.href)}
                                        prefetch={false}
                                        className="inline-flex items-center w-full min-w-[44px] min-h-[44px] sm:min-h-[30px] py-1 sm:py-0.5 text-sm text-[#3F3E39] hover:text-[#1E40AF] transition-colors touch-manipulation"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <p className="pb-5 text-sm"><Link href="/site-map" prefetch={false} className="text-[#1E40AF] underline underline-offset-4 inline-flex min-h-11 items-center">All pages &amp; languages</Link></p>

                {/* Preferences & Language Bar */}
                <div className="py-5 border-t border-[#E6E3DB] flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4">
                        <LanguageSwitcher variant="footer" />
                        <button
                            type="button"
                            className="inline-flex items-center min-h-[44px] px-2 text-xs font-medium text-[#57554E] hover:text-[#161614] underline underline-offset-4 transition-colors cursor-pointer touch-manipulation"
                            onClick={() => window.dispatchEvent(new Event(PREFERENCES_EVENT))}
                        >
                            {t("footer.cookiePreferences", "Cookie preferences")}
                        </button>
                    </div>
                    <p className="text-xs text-[#66635B]">
                        Local-first browser storage · No account required
                    </p>
                </div>

                {/* Platform Methodology Collapsible */}
                <div className="py-4 border-t border-[#E6E3DB] text-xs text-[#57554E]">
                    <details className="group">
                        <summary className="min-h-[44px] py-2 font-medium text-[#3F3E39] list-none flex items-center justify-between cursor-pointer hover:text-[#161614] transition-colors select-none touch-manipulation">
                            <span>{t("footer.platformMethodology", "Notes on Scoring & Measurement")}</span>
                            <ChevronDown
                                className="w-4 h-4 text-[#66635B] transition-transform duration-200 group-open:rotate-180"
                                aria-hidden="true"
                            />
                        </summary>
                        <div className="mt-4 pt-4 border-t border-[#F0EDE6] text-sm text-[#57554E] leading-relaxed space-y-4 max-w-3xl">
                            <p>
                                <strong className="text-[#161614] font-semibold">
                                    {t("footer.brainTrainingTitle", "Task-specific practice:")}{" "}
                                </strong>
                                {t(
                                    "footer.brainTrainingText",
                                    "Reflextry isolates individual skills—such as visual reaction time, working memory span, and spatial pattern recognition—so you can track your own sessions honestly over time."
                                )}
                            </p>
                            <p>
                                <strong className="text-[#161614] font-semibold">
                                    {t("footer.esportsTitle", "Hardware & browser context:")}{" "}
                                </strong>
                                {t(
                                    "footer.esportsText",
                                    "Browser reaction and aim scores include display refresh rate, mouse or touch input latency, and browser scheduling. Compare sessions on the same device for meaningful trends."
                                )}
                            </p>
                            <p>
                                <span className="font-semibold text-[#161614]">
                                    {t("footer.clinicalRef", "Further reading:")}{" "}
                                </span>
                                <span>Review peer-reviewed </span>
                                <a
                                    href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6128435/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[#1E40AF] hover:underline font-medium underline-offset-2"
                                >
                                    {t("footer.brainTrainingResearch", "cognitive training literature")}
                                </a>
                                .
                            </p>
                        </div>
                    </details>
                </div>

                {/* Quiet Copyright Line */}
                <div className="pt-5 border-t border-[#E6E3DB] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#66635B]">
                    <p>
                        &copy; 2026 Reflextry. All rights reserved.
                    </p>
                    <p>
                        {TOOL_COUNT} interactive tools across 11 arenas
                    </p>
                </div>
            </div>
        </footer>
    );
}
