"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    ChevronDown,
    ChevronUp,
    Clock,
    Compass,
    HelpCircle,
    Keyboard,
    Search,
    Volume2,
    Users,
    MousePointerClick,
    X,
} from "lucide-react";
import { useTranslation } from "@/lib/i18n/context";
import { ToolIcon } from "@/components/ToolIcon";
import {
    USER_GOALS,
    getGoalMeta,
    searchToolsPlainEnglish,
    type ToolControlType,
    type UserGoalId,
} from "@/lib/tool-clarity";

type FinderTabId = "popular" | UserGoalId;

function ControlIcon({ controls }: { controls: ToolControlType }) {
    if (controls === "Keyboard") {
        return <Keyboard className="w-3.5 h-3.5 text-[#78756C] shrink-0" aria-hidden="true" />;
    }
    if (controls === "Audio + Tap") {
        return <Volume2 className="w-3.5 h-3.5 text-[#78756C] shrink-0" aria-hidden="true" />;
    }
    if (controls === "2 Players") {
        return <Users className="w-3.5 h-3.5 text-[#78756C] shrink-0" aria-hidden="true" />;
    }
    return <MousePointerClick className="w-3.5 h-3.5 text-[#78756C] shrink-0" aria-hidden="true" />;
}

interface ToolFinderSectionProps {
    initialLimit?: number;
    sectionId?: string;
}

export function ToolFinderSection({
    initialLimit = 6,
    sectionId = "tool-finder",
}: ToolFinderSectionProps) {
    const { getLocalizedHref } = useTranslation();
    const [activeGoal, setActiveGoal] = useState<FinderTabId>("popular");
    const [query, setQuery] = useState("");
    const [expandedHref, setExpandedHref] = useState<string | null>(null);
    const [showAllInGoal, setShowAllInGoal] = useState(false);

    const matchedTools = useMemo(() => {
        return searchToolsPlainEnglish(query, {
            goalId: activeGoal,
        });
    }, [activeGoal, query]);

    const visibleTools = useMemo(() => {
        if (query.trim().length > 0 || showAllInGoal) {
            return matchedTools;
        }
        return matchedTools.slice(0, initialLimit);
    }, [matchedTools, query, showAllInGoal, initialLimit]);

    const activeGoalInfo = activeGoal === "popular" ? null : getGoalMeta(activeGoal);
    const hasMore =
        query.trim().length === 0 && !showAllInGoal && matchedTools.length > initialLimit;

    const handleSelectGoal = (goalId: FinderTabId) => {
        setActiveGoal(goalId);
        setShowAllInGoal(false);
        setExpandedHref(null);
    };

    return (
        <section
            id={sectionId}
            aria-labelledby="tool-finder-heading"
            className="scroll-mt-24 space-y-6"
            data-testid="goal-tool-finder"
        >
            {/* Plain-English Section Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#E6E3DB]">
                <div className="space-y-1.5 max-w-2xl">
                    <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-[0.12em] text-[#57554E]">
                        <span className="h-[1px] w-5 bg-[#1E40AF]" aria-hidden="true" />
                        <span>Start Here · Guided Tool Finder</span>
                    </div>
                    <h2
                        id="tool-finder-heading"
                        className="font-serif text-2xl sm:text-3xl font-medium text-[#161614] tracking-tight [text-wrap:balance]"
                    >
                        What do you want to do right now?
                    </h2>
                    <p className="text-sm sm:text-[15px] text-[#57554E] leading-relaxed">
                        Pick a goal below or search in plain words. Tap{" "}
                        <strong className="font-semibold text-[#161614]">How to play</strong> on any
                        card to see the 3 quick steps before you open it.
                    </p>
                </div>

                {/* Plain-Language Instant Search */}
                <div className="relative w-full lg:w-80 shrink-0">
                    <Search
                        className="w-4 h-4 text-[#78756C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                    />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search: typing, crossword, ears, GPA..."
                        aria-label="Search tools by plain-English keyword"
                        data-testid="tool-finder-search"
                        className="w-full min-h-[44px] pl-10 pr-10 py-2.5 text-sm bg-white border border-[#D8D4C9] rounded-xl text-[#161614] placeholder:text-[#78756C] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20 focus:border-[#1E40AF] transition-colors"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery("")}
                            aria-label="Clear search query"
                            className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-[#78756C] hover:text-[#161614] transition-colors cursor-pointer touch-manipulation"
                        >
                            <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                    )}
                </div>
            </div>

            {/* Goal-First Interactive Selector Tabs */}
            <div className="space-y-3">
                <div
                    role="tablist"
                    aria-label="Choose what you want to do"
                    className="flex flex-wrap gap-2"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeGoal === "popular"}
                        onClick={() => handleSelectGoal("popular")}
                        data-testid="goal-tab-popular"
                        className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer touch-manipulation ${
                            activeGoal === "popular"
                                ? "bg-[#161614] text-[#FAF9F6]"
                                : "bg-white border border-[#E6E3DB] text-[#3F3E39] hover:border-[#161614] hover:text-[#161614]"
                        }`}
                    >
                        Best Starters
                    </button>

                    {USER_GOALS.map((goal) => {
                        const isSelected = activeGoal === goal.id;
                        return (
                            <button
                                key={goal.id}
                                type="button"
                                role="tab"
                                aria-selected={isSelected}
                                onClick={() => handleSelectGoal(goal.id)}
                                data-testid={`goal-tab-${goal.id}`}
                                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer touch-manipulation ${
                                    isSelected
                                        ? "bg-[#161614] text-[#FAF9F6]"
                                        : "bg-white border border-[#E6E3DB] text-[#3F3E39] hover:border-[#161614] hover:text-[#161614]"
                                }`}
                            >
                                {goal.shortLabel}
                            </button>
                        );
                    })}
                </div>

                {/* Active Goal Context Strip (Unboxed Editorial Line) */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#57554E]">
                    <p className="flex items-center gap-2">
                        <Compass className="w-4 h-4 text-[#1E40AF] shrink-0" aria-hidden="true" />
                        <span>
                            {query.trim()
                                ? `Showing tools matching "${query.trim()}"`
                                : activeGoalInfo
                                ? `${activeGoalInfo.prompt} · ${activeGoalInfo.helper}`
                                : "Our easiest, most popular tools to try first — each takes 1 to 3 minutes."}
                        </span>
                    </p>
                    <span className="font-mono text-xs text-[#78756C] tabular-nums">
                        {matchedTools.length} {matchedTools.length === 1 ? "tool" : "tools"}
                    </span>
                </div>
            </div>

            {/* Crystal-Clear Tool Cards Grid */}
            {visibleTools.length === 0 ? (
                <div className="surface-elevated rounded-2xl p-10 text-center space-y-3">
                    <p className="font-serif text-xl font-medium text-[#161614]">
                        No tools matched &ldquo;{query}&rdquo;
                    </p>
                    <p className="text-sm text-[#57554E] max-w-md mx-auto">
                        Try everyday words like &ldquo;typing&rdquo;, &ldquo;crossword&rdquo;,
                        &ldquo;hearing&rdquo;, &ldquo;memory&rdquo;, or &ldquo;calculator&rdquo;.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            setQuery("");
                            setActiveGoal("popular");
                        }}
                        className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#161614] text-[#FAF9F6] text-sm font-semibold hover:bg-[#2C2B27] transition-colors cursor-pointer touch-manipulation"
                    >
                        Show popular starter tools
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#E6E3DB] bg-white rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(22,22,20,0.03)]">
                    {visibleTools.map((tool) => {
                        const isExpanded = expandedHref === tool.href;
                        return (
                            <article
                                key={tool.href}
                                className="border-r border-b border-[#E6E3DB] p-5 sm:p-6 flex flex-col justify-between gap-4 hover:bg-[#FAF9F6]/70 transition-colors"
                            >
                                <div className="space-y-3.5">
                                    {/* Icon + Title + Unboxed Duration/Controls Meta */}
                                    <div className="flex items-start gap-3.5">
                                        <ToolIcon
                                            toolId={tool.href}
                                            variant="3d"
                                            size="md"
                                            title={tool.title}
                                            className="shrink-0 mt-0.5"
                                        />
                                        <div className="min-w-0 flex-1 space-y-1">
                                            <Link
                                                href={getLocalizedHref(tool.href)}
                                                className="block text-base font-semibold text-[#161614] hover:text-[#1E40AF] transition-colors leading-snug focus-visible:outline-none focus-visible:underline"
                                            >
                                                {tool.title}
                                            </Link>
                                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono text-[#78756C]">
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock
                                                        className="w-3 h-3 shrink-0"
                                                        aria-hidden="true"
                                                    />
                                                    {tool.duration}
                                                </span>
                                                <span aria-hidden="true">·</span>
                                                <span className="inline-flex items-center gap-1">
                                                    <ControlIcon controls={tool.controls} />
                                                    {tool.controls}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Plain-English "What You Do" Sentence */}
                                    <p className="text-sm text-[#3F3E39] leading-relaxed">
                                        {tool.plainSummary}
                                    </p>

                                    {/* Optional Expandable 3-Step Preview */}
                                    {isExpanded && (
                                        <ol
                                            className="pt-3 border-t border-[#EFECE4] space-y-2 text-xs text-[#57554E]"
                                            data-testid="tool-steps-preview"
                                        >
                                            {tool.steps.map((step, idx) => (
                                                <li
                                                    key={step}
                                                    className="flex items-baseline gap-2.5 leading-snug"
                                                >
                                                    <span className="font-mono font-semibold text-[#1E40AF] tabular-nums shrink-0">
                                                        0{idx + 1}
                                                    </span>
                                                    <span className="text-[#161614]">{step}</span>
                                                </li>
                                            ))}
                                        </ol>
                                    )}
                                </div>

                                {/* Card Footer: How to Play Toggle + Direct Launch */}
                                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#F0EDE6]">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setExpandedHref(isExpanded ? null : tool.href)
                                        }
                                        aria-expanded={isExpanded}
                                        data-testid="toggle-how-to-play"
                                        className="inline-flex items-center gap-1.5 min-h-[44px] pr-2 text-xs font-medium text-[#57554E] hover:text-[#161614] transition-colors cursor-pointer touch-manipulation"
                                    >
                                        <HelpCircle className="w-3.5 h-3.5 text-[#78756C]" aria-hidden="true" />
                                        <span>{isExpanded ? "Hide steps" : "How to play"}</span>
                                        {isExpanded ? (
                                            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                                        ) : (
                                            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                                        )}
                                    </button>

                                    <Link
                                        href={getLocalizedHref(tool.href)}
                                        className="inline-flex items-center gap-1 min-h-[44px] pl-3 pr-1 text-xs font-semibold text-[#1E40AF] hover:text-[#161614] transition-colors whitespace-nowrap touch-manipulation"
                                    >
                                        <span>Open tool</span>
                                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {/* Bottom Controls: Expand Goal or Browse Full Directory */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {hasMore ? (
                    <button
                        type="button"
                        onClick={() => setShowAllInGoal(true)}
                        className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#D8D4C9] bg-white text-sm font-semibold text-[#161614] hover:border-[#161614] hover:bg-[#F3F1EC] transition-colors cursor-pointer touch-manipulation"
                    >
                        <span>
                            Show all {matchedTools.length}{" "}
                            {activeGoalInfo ? activeGoalInfo.shortLabel.toLowerCase() : "starter"}{" "}
                            tools
                        </span>
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    </button>
                ) : (
                    <span className="text-xs font-mono text-[#78756C]">
                        Free in your browser · No account required · Scores stay private
                    </span>
                )}

                <Link
                    href={getLocalizedHref("/tools")}
                    className="inline-flex items-center gap-1.5 min-h-[44px] py-1 text-sm font-semibold text-[#1E40AF] hover:text-[#161614] transition-colors touch-manipulation"
                >
                    <span>Browse full 80-tool directory</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
            </div>
        </section>
    );
}
