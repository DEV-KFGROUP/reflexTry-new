"use client";

import { Clock, Keyboard, MousePointerClick, Users, Volume2 } from "lucide-react";
import { getToolClarity, type ToolControlType } from "@/lib/tool-clarity";

function ControlMiniIcon({ controls }: { controls: ToolControlType }) {
    if (controls === "Keyboard") {
        return <Keyboard className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" aria-hidden="true" />;
    }
    if (controls === "Audio + Tap") {
        return <Volume2 className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" aria-hidden="true" />;
    }
    if (controls === "2 Players") {
        return <Users className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" aria-hidden="true" />;
    }
    return <MousePointerClick className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" aria-hidden="true" />;
}

interface QuickHowItWorksBarProps {
    href: string;
    className?: string;
}

/**
 * Compact, unboxed 3-step guide placed directly above an interactive tool workspace
 * so first-time visitors immediately understand time, controls, and exact steps.
 */
export function QuickHowItWorksBar({ href, className = "" }: QuickHowItWorksBarProps) {
    const guide = getToolClarity(href);

    return (
        <section
            aria-label={`How ${guide.title} works`}
            data-testid="quick-how-it-works"
            className={`surface-elevated rounded-2xl p-4 sm:p-5 space-y-3.5 ${className}`}
        >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFECE4]">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                    <span className="font-mono font-semibold uppercase tracking-[0.12em] text-[#1E40AF]">
                        How it works
                    </span>
                    <span className="text-[#D8D4C9]" aria-hidden="true">·</span>
                    <span className="text-[#3F3E39] font-medium">{guide.plainSummary}</span>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-[#57554E] shrink-0">
                    <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
                        <span>{guide.duration}</span>
                    </span>
                    <span className="text-[#D8D4C9]" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5">
                        <ControlMiniIcon controls={guide.controls} />
                        <span>{guide.controls}</span>
                    </span>
                </div>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5">
                {guide.steps.map((step, idx) => (
                    <li
                        key={step}
                        className={`flex items-baseline gap-2.5 text-xs sm:text-[13px] leading-snug ${
                            idx > 0 ? "sm:border-l sm:border-[#EFECE4] sm:pl-5" : ""
                        }`}
                    >
                        <span className="font-mono font-semibold text-[#1E40AF] tabular-nums shrink-0">
                            0{idx + 1}
                        </span>
                        <span className="text-[#161614]">{step}</span>
                    </li>
                ))}
            </ol>
        </section>
    );
}
