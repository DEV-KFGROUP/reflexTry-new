"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronUp, HelpCircle } from "lucide-react";
import { useTranslation } from "@/lib/i18n/context";
import { CategoryGuideSection } from "@/components/CategoryGuideSection";
import { ToolIcon } from "@/components/ToolIcon";
import { ToolPreviewArt } from "@/components/graphics/ToolPreviewArt";
import { SpotlightSurface } from "@/components/motion/MotionPrimitives";
import { SketchBackdrop } from "@/components/graphics/SketchBackdrop";
import { getToolClarity } from "@/lib/tool-clarity";

export interface ArenaToolItem {
    title: string;
    desc: string;
    icon: React.ElementType;
    href: string;
}

export interface ArenaBenefitItem {
    icon: React.ElementType;
    titleKey: string;
    titleFallback: string;
    descKey: string;
    descFallback: string;
}

export interface ArenaHubConfig {
    category: "reflex" | "memory" | "speed" | "gaming" | "accuracy" | "stem" | "lab-3d" | "multiplayer" | "productivity";
    icon: React.ElementType;
    kicker: string;
    heroTitleFallback: string;
    heroSubtitleFallback: string;
    heroDescFallback: string;
    whatItCoversFallback: string;
    benefits: [ArenaBenefitItem, ArenaBenefitItem, ArenaBenefitItem];
    tools: ArenaToolItem[];
}

export function ArenaHubLayout({ config }: { config: ArenaHubConfig }) {
    const { t, getLocalizedHref } = useTranslation();
    const [expandedHref, setExpandedHref] = useState<string | null>(null);

    return (
        <div className="bg-[#FAF9F6] min-h-screen text-[#161614]">
            {/* Precision Architectural Masthead with Bespoke Ink-Sketch Backdrop */}
            <div className="relative overflow-hidden bg-[#FAF9F6] border-b border-[#E6E3DB] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
                <SketchBackdrop sketch={config.category} variant="masthead" priority />
                <div className="relative z-10 max-w-7xl mx-auto">
                    <header className="space-y-8">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                            <div className="lg:col-span-7 flex items-start gap-4 sm:gap-5">
                                <ToolIcon
                                    toolId={config.category}
                                    variant="3d-pedestal"
                                    size="xl"
                                    interactive
                                    title={t(`categoryHub.${config.category}.heroTitle`, config.heroTitleFallback)}
                                    className="hidden sm:inline-flex mt-1"
                                />
                                <div className="space-y-3">
                                    <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-[0.12em] text-[#57554E]">
                                        <span className="h-[1px] w-5 bg-[#1E40AF]" aria-hidden="true" />
                                        <span>{`${config.kicker} · ${config.tools.length} Interactive Tools`}</span>
                                    </div>
                                    <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-[-0.02em] text-[#161614] leading-[1.08] [text-wrap:balance]">
                                        {t(`categoryHub.${config.category}.heroTitle`, config.heroTitleFallback)}
                                    </h1>
                                    <p className="text-base sm:text-lg text-[#3F3E39] leading-relaxed">
                                        {t(`categoryHub.${config.category}.heroSubtitle`, config.heroSubtitleFallback)}
                                    </p>
                                    <p className="text-sm sm:text-[15px] text-[#57554E] leading-relaxed max-w-2xl">
                                        {t(`categoryHub.${config.category}.heroDesc`, config.heroDescFallback)}
                                    </p>
                                    <div className="pt-2">
                                        <Link
                                            href={getLocalizedHref(config.tools[0]?.href ?? "/tools")}
                                            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#161614] hover:bg-[#2C2B27] text-[#FAF9F6] text-sm font-semibold shadow-xs transition-colors shrink-0 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] focus-visible:ring-offset-2"
                                        >
                                            <span>Start Featured Test</span>
                                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            {/* Bespoke Animated Vector Plate for this Arena */}
                            <div className="lg:col-span-5">
                                <SpotlightSurface className="group surface-elevated rounded-2xl overflow-hidden">
                                    <ToolPreviewArt
                                        artId={config.category}
                                        className="h-44 sm:h-48"
                                        badge={`${config.kicker} · LIVE MODULE`}
                                    />
                                    <div className="px-4 py-3 bg-white flex items-center justify-between text-xs font-mono text-[#78756C]">
                                        <span>Client-side precision timing</span>
                                        <span className="text-[#161614] font-semibold tabular-nums">
                                            {config.tools.length} drills
                                        </span>
                                    </div>
                                </SpotlightSurface>
                            </div>
                        </div>

                        {/* Hairline-Divided 3-Column Focus Strip */}
                        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-[#DCD8CE] pt-6 gap-6">
                            {config.benefits.map((benefit, index) => {
                                const BenefitIcon = benefit.icon;
                                return (
                                    <div
                                        key={benefit.titleKey}
                                        className={`flex items-start gap-3 ${
                                            index > 0 ? "md:border-l md:border-[#DCD8CE] md:pl-6" : ""
                                        }`}
                                    >
                                        <BenefitIcon
                                            className="w-4 h-4 text-[#1E40AF] shrink-0 mt-1"
                                            aria-hidden="true"
                                        />
                                        <div>
                                            <h2 className="text-sm font-semibold text-[#161614]">
                                                {t(benefit.titleKey, benefit.titleFallback)}
                                            </h2>
                                            <p className="text-xs sm:text-sm text-[#57554E] mt-0.5 leading-relaxed">
                                                {t(benefit.descKey, benefit.descFallback)}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Concise Scope Note */}
                        <p className="text-sm text-[#57554E] leading-relaxed max-w-3xl">
                            <strong className="font-semibold text-[#161614]">
                                {t(`categoryHub.${config.category}.whatItCovers`, "What this arena covers")}:{" "}
                            </strong>
                            {t(`categoryHub.${config.category}.whatItCoversDesc`, config.whatItCoversFallback)}
                        </p>
                    </header>
                </div>
            </div>

            <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 space-y-14">
                {/* Ruled Architectural Tool Catalog Grid with Plain-English Guides */}
                <section aria-label={`${config.category} tools`} className="space-y-5">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="font-serif text-2xl font-medium text-[#161614] tracking-tight">
                                Pick a Tool to Start
                            </h2>
                            <p className="text-xs sm:text-sm text-[#57554E] mt-1">
                                Every card shows how long it takes, what controls you need, and 3 quick steps.
                            </p>
                        </div>
                        <span className="text-xs font-mono text-[#78756C] tabular-nums">
                            {config.tools.length} interactive tools
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#E6E3DB] bg-white rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(22,22,20,0.03)]">
                        {config.tools.map((tool) => {
                            const clarity = getToolClarity(tool.href);
                            const isExpanded = expandedHref === tool.href;

                            return (
                                <article
                                    key={tool.href}
                                    className="min-h-[60px] p-6 border-r border-b border-[#E6E3DB] hover:bg-[#FAF9F6]/70 transition-colors flex flex-col justify-between gap-4"
                                >
                                    <div className="space-y-3.5">
                                        <div className="flex items-start gap-3.5">
                                            <ToolIcon
                                                toolId={tool.href}
                                                variant="3d"
                                                size="md"
                                                title={clarity.title}
                                                className="shrink-0 mt-0.5"
                                            />
                                            <div className="min-w-0 flex-1 space-y-0.5">
                                                <Link
                                                    href={getLocalizedHref(tool.href)}
                                                    className="block text-base font-semibold text-[#161614] hover:text-[#1E40AF] transition-colors leading-snug"
                                                >
                                                    {clarity.title}
                                                </Link>
                                                <p className="text-xs font-mono text-[#78756C]">
                                                    {clarity.duration} · {clarity.controls}
                                                </p>
                                            </div>
                                        </div>

                                        <p className="text-sm text-[#3F3E39] leading-relaxed">
                                            {clarity.plainSummary}
                                        </p>

                                        {isExpanded && (
                                            <ol className="pt-3 border-t border-[#EFECE4] space-y-2 text-xs text-[#57554E]">
                                                {clarity.steps.map((step, idx) => (
                                                    <li key={step} className="flex items-baseline gap-2.5 leading-snug">
                                                        <span className="font-mono font-semibold text-[#1E40AF] tabular-nums shrink-0">
                                                            0{idx + 1}
                                                        </span>
                                                        <span className="text-[#161614]">{step}</span>
                                                    </li>
                                                ))}
                                            </ol>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t border-[#F0EDE6] gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setExpandedHref(isExpanded ? null : tool.href)}
                                            aria-expanded={isExpanded}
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
                                            className="inline-flex items-center gap-1 min-h-[44px] pl-2 text-xs font-semibold text-[#1E40AF] hover:text-[#161614] transition-colors whitespace-nowrap touch-manipulation"
                                        >
                                            <span>Open tool</span>
                                            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>

                {/* Category Guide & Related Arenas */}
                <CategoryGuideSection category={config.category} />
            </div>
        </div>
    );
}
