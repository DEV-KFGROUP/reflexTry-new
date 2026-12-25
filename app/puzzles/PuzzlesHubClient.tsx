"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowUpRight,
    Calendar,
    Check,
    Trophy,
} from "lucide-react";
import {
    getTodayKey,
    loadPuzzleProgress,
    TOTAL_LEVELS,
} from "@/lib/puzzles/core";
import {
    PUZZLE_LIST,
    type PuzzleGroup,
} from "@/lib/puzzles/meta";
import { ToolIcon } from "@/components/ToolIcon";
import { ToolThumbnail } from "@/components/ToolThumbnail";
import { SpotlightSurface } from "@/components/motion/MotionPrimitives";
import { SketchBackdrop } from "@/components/graphics/SketchBackdrop";
import { getToolClarity } from "@/lib/tool-clarity";

interface GameStatSnapshot {
    solvedCount: number;
    dailyDone: boolean;
    lastLevel: number;
}

export function PuzzlesHubClient() {
    const [activeGroup, setActiveGroup] = useState<"all" | PuzzleGroup>("all");
    const [stats, setStats] = useState<Record<string, GameStatSnapshot>>({});

    useEffect(() => {
        const today = getTodayKey();
        const next: Record<string, GameStatSnapshot> = {};
        for (const p of PUZZLE_LIST) {
            const data = loadPuzzleProgress(p.id);
            next[p.id] = {
                solvedCount: data.solvedLevels.length,
                dailyDone: data.dailySolvedDates.includes(today),
                lastLevel: data.lastLevel,
            };
        }
        setStats(next);
    }, []);

    const totalSolved = Object.values(stats).reduce(
        (acc, s) => acc + s.solvedCount,
        0
    );
    const dailySolvedCount = Object.values(stats).filter((s) => s.dailyDone).length;
    const totalAvailable = PUZZLE_LIST.length * TOTAL_LEVELS;

    const filtered =
        activeGroup === "all"
            ? PUZZLE_LIST
            : PUZZLE_LIST.filter((p) => p.group === activeGroup);

    const logicCount = PUZZLE_LIST.filter((p) => p.group === "logic").length;
    const spatialCount = PUZZLE_LIST.filter((p) => p.group === "spatial").length;
    const wordCount = PUZZLE_LIST.filter((p) => p.group === "word").length;

    const filterTabs: { id: "all" | PuzzleGroup; label: string }[] = [
        { id: "all", label: `All ${PUZZLE_LIST.length} Puzzles` },
        { id: "logic", label: `Logic Grids (${logicCount})` },
        { id: "spatial", label: `Spatial & Number (${spatialCount})` },
        { id: "word", label: `Word & Trivia (${wordCount})` },
    ];

    return (
        <div className="space-y-10">
            {/* Full-Bleed Editorial Header + Live Suite Metrics */}
            <div className="relative overflow-hidden bg-[#FAF9F6] border-b border-[#E6E3DB] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
                <SketchBackdrop sketch="puzzles" variant="masthead" priority />
                <header className="relative z-10 max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                    <div className="flex items-start gap-4 sm:gap-5 max-w-2xl">
                        <ToolIcon
                            toolId="puzzles"
                            variant="3d-pedestal"
                            size="xl"
                            interactive
                            title="Daily Logic & Word Puzzles"
                            className="hidden sm:inline-flex mt-1"
                        />
                        <div className="space-y-3">
                            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-[#57554E]">
                                <span className="h-[1px] w-5 bg-[#1E40AF]" aria-hidden="true" />
                                <span>{PUZZLE_LIST.length} games · {(PUZZLE_LIST.length * TOTAL_LEVELS).toLocaleString()}+ levels</span>
                            </div>
                            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-[-0.02em] text-[#161614] leading-[1.08] [text-wrap:balance]">
                                Daily Logic &amp; Word Puzzles
                            </h1>
                            <p className="text-base text-[#57554E] leading-relaxed">
                                Logic, number, and native word games engineered with verified generators,
                                daily challenges, printable packs, and zero paywalls.
                            </p>
                        </div>
                    </div>

                    {/* Live Suite Progress Metrics */}
                    <div className="grid grid-cols-2 gap-3 shrink-0">
                        <div className="surface-elevated rounded-xl px-4 py-3.5">
                            <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.08em] text-[#78756C]">
                                <Trophy className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
                                <span>Levels Cleared</span>
                            </div>
                            <div className="text-xl font-bold text-[#161614] font-mono tabular-nums mt-1">
                                {totalSolved.toLocaleString()}{" "}
                                <span className="text-xs font-medium text-[#78756C]">
                                    / {totalAvailable.toLocaleString()}
                                </span>
                            </div>
                        </div>

                        <div className="surface-elevated rounded-xl px-4 py-3.5">
                            <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.08em] text-[#78756C]">
                                <Calendar className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
                                <span>Daily Suite</span>
                            </div>
                            <div className="text-xl font-bold text-[#161614] font-mono tabular-nums mt-1">
                                {dailySolvedCount}{" "}
                                <span className="text-xs font-medium text-[#78756C]">/ {PUZZLE_LIST.length} today</span>
                            </div>
                        </div>
                    </div>
                </header>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            {/* Daily Word & Printable Editions */}
            <section aria-label="Daily word and printable editions" className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                    {
                        href: "/puzzles/mini-crossword",
                        kicker: "Daily Edition · 5×5 Grid",
                        title: "5×5 Daily Mini Crossword",
                        desc: "Crisp five-by-five daily wordplay with Across & Down clues, keyboard/tap input, timer, and shareable solve card.",
                        cta: "Solve Today's Mini",
                    },
                    {
                        href: "/puzzles/connections",
                        kicker: "Daily Edition · 16-Tile Grouping",
                        title: "Connections 4×4",
                        desc: "Group 16 words into four hidden categories across 4 tiers with One Away detection and colored emoji result cards.",
                        cta: "Play Connections",
                    },
                    {
                        href: "/puzzles/print",
                        kicker: "Paper Pack · A4 & US Letter",
                        title: "Printable Puzzle Packs",
                        desc: "Print grayscale Sudoku, Nonogram, Kakuro, and Word Search sheets with verified checksums and separate answer keys.",
                        cta: "Build Printable Pack",
                    },
                ].map((edition) => (
                    <SpotlightSurface
                        key={edition.href}
                        className="surface-elevated card-lift rounded-2xl overflow-hidden bg-white"
                    >
                        <Link
                            href={edition.href}
                            className="group flex flex-col justify-between h-full p-5 sm:p-6 gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1E40AF]"
                        >
                            <div className="space-y-1.5">
                                <span className="text-xs font-mono font-semibold uppercase tracking-[0.1em] text-[#1E40AF]">
                                    {edition.kicker}
                                </span>
                                <h2 className="font-serif text-2xl font-medium text-[#161614] group-hover:text-[#1E40AF] transition-colors">
                                    {edition.title}
                                </h2>
                                <p className="text-sm text-[#57554E] leading-relaxed">
                                    {edition.desc}
                                </p>
                            </div>
                            <div className="flex items-center justify-between text-xs font-semibold text-[#161614] group-hover:text-[#1E40AF] pt-3 border-t border-[#F0EDE6]">
                                <span>{edition.cta}</span>
                                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                            </div>
                        </Link>
                    </SpotlightSurface>
                ))}
            </section>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                    className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl"
                    role="tablist"
                    aria-label="Filter puzzle categories"
                >
                    {filterTabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={activeGroup === tab.id}
                            onClick={() => setActiveGroup(tab.id)}
                            className={`min-h-[38px] px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer touch-manipulation ${
                                activeGroup === tab.id
                                    ? "bg-[#161614] text-[#FAF9F6]"
                                    : "text-[#57554E] hover:text-[#161614]"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <p className="text-xs font-mono text-[#78756C] tabular-nums">
                    5 Tiers per game · Warmup · Club · Scholar · Master · Grandmaster
                </p>
            </div>

            {/* Framer-Inspired Visual Vector Gallery Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((puzzle) => {
                    const stat = stats[puzzle.id];
                    const solvedCount = stat?.solvedCount ?? 0;
                    const clarity = getToolClarity(puzzle.path);
                    const pct = Math.min(
                        100,
                        Math.round((solvedCount / TOTAL_LEVELS) * 100)
                    );

                    return (
                        <SpotlightSurface
                            key={puzzle.id}
                            className="surface-elevated card-lift rounded-2xl overflow-hidden flex flex-col"
                        >
                            <Link
                                href={puzzle.path}
                                className="group flex flex-col justify-between h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1E40AF]"
                            >
                                <div>
                                    {/* H5 3D WebP Game Thumbnail */}
                                    <ToolThumbnail
                                        href={puzzle.path}
                                        title={puzzle.shortTitle}
                                        badge={`${puzzle.groupLabel} · 1,200 LVL`}
                                    />

                                    <div className="p-5 sm:p-6 space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <ToolIcon
                                                    toolId={puzzle.id}
                                                    variant="3d"
                                                    size="sm"
                                                    title={puzzle.shortTitle}
                                                />
                                                <h2 className="font-serif text-xl font-medium text-[#161614] group-hover:text-[#1E40AF] transition-colors truncate">
                                                    {puzzle.shortTitle}
                                                </h2>
                                            </div>
                                            {stat?.dailyDone && (
                                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 shrink-0">
                                                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                                    <span>Daily</span>
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[11px] font-mono text-[#78756C]">
                                            {clarity.duration} · {clarity.controls}
                                        </p>
                                        <p className="text-sm text-[#3F3E39] leading-relaxed">
                                            {clarity.plainSummary}
                                        </p>
                                    </div>
                                </div>

                                <div className="px-5 sm:px-6 pb-5 pt-3.5 border-t border-[#F0EDE6] space-y-3 bg-white">
                                    <div className="flex items-center justify-between text-[11px] font-mono text-[#78756C] tabular-nums">
                                        <span>
                                            {solvedCount.toLocaleString()} / {TOTAL_LEVELS.toLocaleString()} solved
                                        </span>
                                        <span>
                                            {stat && stat.lastLevel > 1
                                                ? `Resume Lvl ${stat.lastLevel}`
                                                : "Level 1"}
                                        </span>
                                    </div>
                                    <div className="h-1 w-full rounded-full bg-[#F0EDE6] overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-[#161614] transition-all"
                                            style={{
                                                width: `${Math.max(pct, solvedCount > 0 ? 3 : 0)}%`,
                                            }}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between text-xs font-semibold text-[#57554E] group-hover:text-[#1E40AF] pt-0.5 transition-colors">
                                        <span>Play {puzzle.shortTitle}</span>
                                        <ArrowUpRight
                                            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </div>
                            </Link>
                        </SpotlightSurface>
                    );
                })}
            </section>
            </div>
        </div>
    );
}
