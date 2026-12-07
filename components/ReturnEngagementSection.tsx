"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Copy, Shuffle, Sparkles } from "lucide-react";
import {
    computeEngagementSummary,
    getDailyRotation,
    getLocalDateKey,
    readPassportState,
    type PassportFocus,
    type StoredPassportState,
} from "@/lib/engagement/daily-passport";
import { SketchArtFrame, SketchBackdrop } from "@/components/graphics/SketchBackdrop";
import { SpotlightSurface } from "@/components/motion/MotionPrimitives";
import { useTranslation } from "@/lib/i18n/context";

const FOCUS_TABS: { id: PassportFocus; label: string }[] = [
    { id: "all", label: "Daily Mix" },
    { id: "puzzles", label: "Logic" },
    { id: "reflex", label: "Reflex & Speed" },
    { id: "memory", label: "Memory" },
    { id: "classics", label: "Classics" },
    { id: "stem", label: "STEM & Study" },
];

export function ReturnEngagementSection() {
    const { getLocalizedHref } = useTranslation();
    const [focus, setFocus] = useState<PassportFocus>("all");
    const [shuffleOffset, setShuffleOffset] = useState(0);
    const [dateKey, setDateKey] = useState("2026-12-06");
    const [copiedCard, setCopiedCard] = useState(false);
    const [passport, setPassport] = useState<StoredPassportState>({
        visitedHrefs: [],
        activeDateKey: "2026-12-06",
        todayVisitedHrefs: [],
        streakDays: 0,
    });

    useEffect(() => {
        const today = getLocalDateKey();
        setDateKey(today);
        setPassport(readPassportState(today));
    }, []);

    const summary = useMemo(
        () =>
            computeEngagementSummary(
                passport.visitedHrefs,
                passport.todayVisitedHrefs,
                passport.streakDays
            ),
        [passport]
    );

    const picks = useMemo(
        () => getDailyRotation(dateKey, focus, passport.visitedHrefs, shuffleOffset),
        [dateKey, focus, passport.visitedHrefs, shuffleOffset]
    );

    const visitedSet = useMemo(() => new Set(passport.visitedHrefs), [passport.visitedHrefs]);

    const handleCopyDailyCard = async () => {
        const slots = picks
            .map((pick, i) => `${visitedSet.has(pick.href) ? "🟩" : "⬜"} ${i + 1}. ${pick.title}`)
            .join("\n");
        const shareText = [
            `Reflextry Daily Circuit (${dateKey})`,
            `Today: ${summary.todayDoneCount}/${summary.todayTarget} · Explored: ${summary.exploredCount}/${summary.totalTools} · Streak: ${summary.streakDays}d`,
            slots,
            `https://www.reflextry.com/cognitive-profile`,
        ].join("\n");

        try {
            await navigator.clipboard.writeText(shareText);
        } catch {
            const ta = document.createElement("textarea");
            ta.value = shareText;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
        }
        setCopiedCard(true);
        setTimeout(() => setCopiedCard(false), 2200);
    };

    return (
        <section
            aria-labelledby="daily-notebook-heading"
            data-testid="daily-training-passport"
            className="relative rounded-2xl border border-[#E6E3DB] bg-[#FAF9F6] overflow-hidden shadow-[0_1px_3px_rgba(22,22,20,0.04)]"
        >
            {/* Subtle architectural sketch wash across the header band */}
            <SketchBackdrop sketch="stem" variant="banner" />

            <div className="relative z-10 p-5 sm:p-7 lg:p-8 space-y-6">
                {/* Header & Honest Local Return Progress */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 border-b border-[#E6E3DB]">
                    <div className="space-y-1.5 max-w-2xl">
                        <p className="text-xs font-mono font-semibold uppercase tracking-[0.12em] text-[#1E40AF]">
                            Daily Training Notebook · Fresh Rotation Every Day
                        </p>
                        <h2
                            id="daily-notebook-heading"
                            className="font-serif text-2xl sm:text-3xl font-medium text-[#161614] tracking-tight [text-wrap:balance]"
                        >
                            Your 3-Step Circuit &amp; Next Tools to Try
                        </h2>
                        <p className="text-sm text-[#57554E] leading-relaxed">
                            Come back daily for a fresh trio across logic, reflex, memory, and classics. Your exploration progress saves privately in this browser.
                        </p>
                    </div>

                    {/* Clean Unboxed Tabular Progress Readout */}
                    <dl className="grid grid-cols-3 gap-4 sm:gap-6 shrink-0 bg-white/85 backdrop-blur-xs border border-[#E6E3DB] rounded-xl px-4 py-3">
                        <div className="min-w-0">
                            <dt className="text-xs text-[#78756C] whitespace-nowrap">Today</dt>
                            <dd
                                data-testid="passport-today-count"
                                className="text-lg font-mono font-semibold text-[#161614] tabular-nums"
                            >
                                {summary.todayDoneCount}/{summary.todayTarget}
                            </dd>
                        </div>
                        <div className="border-l border-[#E6E3DB] pl-4 min-w-0">
                            <dt className="text-xs text-[#78756C] whitespace-nowrap">Explored</dt>
                            <dd
                                data-testid="passport-explored-count"
                                className="text-lg font-mono font-semibold text-[#161614] tabular-nums"
                            >
                                {summary.exploredCount}/{summary.totalTools}
                            </dd>
                        </div>
                        <div className="border-l border-[#E6E3DB] pl-4 min-w-0">
                            <dt className="text-xs text-[#78756C] whitespace-nowrap">Streak</dt>
                            <dd
                                data-testid="passport-streak-count"
                                className="text-lg font-mono font-semibold text-[#1E40AF] tabular-nums"
                            >
                                {summary.streakDays}d
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* Focus Switcher + Shuffle Rotation & Share Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div
                        role="tablist"
                        aria-label="Choose training focus"
                        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
                    >
                        {FOCUS_TABS.map((tab) => {
                            const selected = focus === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() => {
                                        setFocus(tab.id);
                                        setShuffleOffset(0);
                                    }}
                                    className={`cursor-pointer min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] ${
                                        selected
                                            ? "bg-[#161614] text-[#FAF9F6]"
                                            : "bg-white border border-[#E6E3DB] text-[#57554E] hover:text-[#161614] hover:border-[#161614]"
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={handleCopyDailyCard}
                            data-testid="copy-daily-circuit-card"
                            className="cursor-pointer inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-lg border border-[#D8D4C9] bg-white text-xs font-semibold text-[#161614] hover:bg-[#F3F1EC] hover:border-[#161614] transition-colors whitespace-nowrap touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF]"
                        >
                            {copiedCard ? (
                                <>
                                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                                    <span>Copied Card</span>
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
                                    <span>Copy Today&apos;s Card</span>
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => setShuffleOffset((prev) => prev + 1)}
                            className="cursor-pointer inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-lg border border-[#D8D4C9] bg-white text-xs font-semibold text-[#161614] hover:bg-[#F3F1EC] hover:border-[#161614] transition-colors whitespace-nowrap shrink-0 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF]"
                        >
                            <Shuffle className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
                            <span>Rotate Picks</span>
                        </button>
                    </div>
                </div>

                {/* 3 Illustrated Sketch Pick Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {picks.map((pick, index) => {
                        const tried = visitedSet.has(pick.href);
                        return (
                            <SpotlightSurface
                                key={`${pick.id}-${focus}-${shuffleOffset}`}
                                className="group surface-elevated rounded-2xl overflow-hidden flex flex-col justify-between bg-white"
                            >
                                <Link
                                    href={getLocalizedHref(pick.href)}
                                    className="flex flex-col justify-between h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1E40AF]"
                                >
                                    <div>
                                        <SketchArtFrame
                                            sketch={pick.sketchId}
                                            label={`0${index + 1} · ${pick.categoryLabel}`}
                                            className="h-36 sm:h-40"
                                            sizes="(max-width: 768px) 100vw, 380px"
                                        />
                                        <div className="p-5 space-y-2">
                                            <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#78756C]">
                                                <span>{pick.durationLabel}</span>
                                                {tried ? (
                                                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                                                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                                        <span>Visited</span>
                                                    </span>
                                                ) : (
                                                    <span>Up next</span>
                                                )}
                                            </div>
                                            <h3 className="font-serif text-xl font-medium text-[#161614] group-hover:text-[#1E40AF] transition-colors">
                                                {pick.title}
                                            </h3>
                                            <p className="text-sm text-[#57554E] leading-relaxed">
                                                {pick.hook}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="px-5 py-3.5 border-t border-[#F0EDE6] flex items-center justify-between text-xs font-semibold text-[#161614] group-hover:text-[#1E40AF] transition-colors bg-[#FAF9F6]/50">
                                        <span>{tried ? "Play again" : "Start tool"}</span>
                                        <ArrowUpRight
                                            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </Link>
                            </SpotlightSurface>
                        );
                    })}
                </div>

                {/* Quiet Progress Bar + 3-Min Cognitive Profile CTA + Full Catalog Link */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-3 min-w-0 flex-1 max-w-md">
                        <div className="h-1.5 flex-1 rounded-full bg-[#E6E3DB] overflow-hidden">
                            <div
                                className="h-full rounded-full bg-[#1E40AF] transition-all duration-300"
                                style={{ width: `${Math.max(summary.exploredPct, summary.exploredCount > 0 ? 4 : 0)}%` }}
                            />
                        </div>
                        <span className="text-xs font-mono text-[#57554E] tabular-nums whitespace-nowrap">
                            Next goal: {summary.nextMilestone} tools
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                        <Link
                            href={getLocalizedHref("/cognitive-profile")}
                            data-testid="daily-notebook-profile-cta"
                            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#161614] text-[#FAF9F6] text-xs font-semibold hover:bg-[#1E40AF] transition-colors whitespace-nowrap touch-manipulation"
                        >
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>3-Min Cognitive Profile</span>
                        </Link>

                        <Link
                            href={getLocalizedHref("/tools")}
                            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[32px] py-1 text-xs font-semibold text-[#1E40AF] hover:text-[#161614] transition-colors whitespace-nowrap touch-manipulation"
                        >
                            <span>Explore all {summary.totalTools} browser tools</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
