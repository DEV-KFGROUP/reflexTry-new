"use client";

import React from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { extractLocaleFromPath } from "@/lib/i18n/config";

export const TOOL_THUMBNAIL_FILES: Record<string, string> = {
    "/accuracy/angle-estimation": "/images/tools/accuracy-angle-estimation.webp",
    "/accuracy/color-blindness": "/images/tools/accuracy-color-blindness.webp",
    "/accuracy/color-match": "/images/tools/accuracy-color-match.webp",
    "/accuracy/data": "/images/tools/accuracy-data.webp",
    "/accuracy/hearing-test": "/images/tools/accuracy-hearing-test.webp",
    "/accuracy/image-recognition": "/images/tools/accuracy-image-recognition.webp",
    "/accuracy/mental-rotation": "/images/tools/accuracy-mental-rotation.webp",
    "/accuracy/pattern-matching": "/images/tools/accuracy-pattern-matching.webp",
    "/accuracy/precision-click": "/images/tools/accuracy-precision-click.webp",
    "/classics/chess": "/images/tools/classics-chess.webp",
    "/classics/tetris": "/images/tools/classics-tetris.webp",
    "/classics/wordle": "/images/tools/classics-wordle.webp",
    "/gaming/aim": "/images/tools/gaming-aim.webp",
    "/gaming/endless-dodge": "/images/tools/gaming-endless-dodge.webp",
    "/gaming/flick-shot": "/images/tools/gaming-flick-shot.webp",
    "/gaming/reaction": "/images/tools/gaming-reaction.webp",
    "/gaming/rhythm-tap": "/images/tools/gaming-rhythm-tap.webp",
    "/gaming/stroop-drop": "/images/tools/gaming-stroop-drop.webp",
    "/gaming/target-tracking": "/images/tools/gaming-target-tracking.webp",
    "/lab-3d/solar-gravity": "/images/tools/lab-3d-solar-gravity.webp",
    "/lab-3d/spatial-aim": "/images/tools/lab-3d-spatial-aim.webp",
    "/memory/card-match": "/images/tools/memory-card-match.webp",
    "/memory/chimp-test": "/images/tools/memory-chimp-test.webp",
    "/memory/color": "/images/tools/memory-color.webp",
    "/memory/n-back": "/images/tools/memory-n-back.webp",
    "/memory/number": "/images/tools/memory-number.webp",
    "/memory/object-tracking": "/images/tools/memory-object-tracking.webp",
    "/memory/sequence": "/images/tools/memory-sequence.webp",
    "/memory/shape": "/images/tools/memory-shape.webp",
    "/memory/symbol": "/images/tools/memory-symbol.webp",
    "/memory/verbal-memory": "/images/tools/memory-verbal-memory.webp",
    "/memory/visual": "/images/tools/memory-visual.webp",
    "/memory/word-recall": "/images/tools/memory-word-recall.webp",
    "/multiplayer/cannon-battle": "/images/tools/multiplayer-cannon-battle.webp",
    "/multiplayer/math-tug-of-war": "/images/tools/multiplayer-math-tug-of-war.webp",
    "/multiplayer/reaction-duel": "/images/tools/multiplayer-reaction-duel.webp",
    "/productivity/flashcards": "/images/tools/productivity-flashcards.webp",
    "/productivity/focus-sprint": "/images/tools/productivity-focus-sprint.webp",
    "/productivity/gpa-calculator": "/images/tools/productivity-gpa-calculator.webp",
    "/productivity/graphing-calculator": "/images/tools/productivity-graphing-calculator.webp",
    "/productivity/speed-reading": "/images/tools/productivity-speed-reading.webp",
    "/productivity/ten-key": "/images/tools/productivity-ten-key.webp",
    "/productivity/unit-converter": "/images/tools/productivity-unit-converter.webp",
    "/puzzles/anagram": "/images/tools/puzzles-anagram.webp",
    "/puzzles/connections": "/images/tools/puzzles-connections.webp",
    "/puzzles/crossclimb": "/images/tools/puzzles-crossclimb.webp",
    "/puzzles/hashi": "/images/tools/puzzles-hashi.webp",
    "/puzzles/kakuro": "/images/tools/puzzles-kakuro.webp",
    "/puzzles/minesweeper": "/images/tools/puzzles-minesweeper.webp",
    "/puzzles/mini-crossword": "/images/tools/puzzles-mini-crossword.webp",
    "/puzzles/mini-sudoku": "/images/tools/puzzles-mini-sudoku.webp",
    "/puzzles/nonogram": "/images/tools/puzzles-nonogram.webp",
    "/puzzles/patches": "/images/tools/puzzles-patches.webp",
    "/puzzles/pinpoint": "/images/tools/puzzles-pinpoint.webp",
    "/puzzles/print": "/images/tools/puzzles-print.webp",
    "/puzzles/queens": "/images/tools/puzzles-queens.webp",
    "/puzzles/sudoku": "/images/tools/puzzles-sudoku.webp",
    "/puzzles/sumbreak": "/images/tools/puzzles-sumbreak.webp",
    "/puzzles/tango": "/images/tools/puzzles-tango.webp",
    "/puzzles/wend": "/images/tools/puzzles-wend.webp",
    "/puzzles/word-search": "/images/tools/puzzles-word-search.webp",
    "/puzzles/zip": "/images/tools/puzzles-zip.webp",
    "/reflex/choice-reaction": "/images/tools/reflex-choice-reaction.webp",
    "/reflex/color-switch": "/images/tools/reflex-color-switch.webp",
    "/reflex/direction": "/images/tools/reflex-direction.webp",
    "/reflex/flanker": "/images/tools/reflex-flanker.webp",
    "/reflex/go-no-go": "/images/tools/reflex-go-no-go.webp",
    "/reflex/grid": "/images/tools/reflex-grid.webp",
    "/reflex/multi-stimulus": "/images/tools/reflex-multi-stimulus.webp",
    "/reflex/peripheral": "/images/tools/reflex-peripheral.webp",
    "/reflex/reaction": "/images/tools/reflex-reaction.webp",
    "/reflex/sequence-reaction": "/images/tools/reflex-sequence-reaction.webp",
    "/reflex/sound": "/images/tools/reflex-sound.webp",
    "/reflex/time-perception": "/images/tools/reflex-time-perception.webp",
    "/reflex/whack-a-mole": "/images/tools/reflex-whack-a-mole.webp",
    "/speed/click": "/images/tools/speed-click.webp",
    "/speed/grid": "/images/tools/speed-grid.webp",
    "/speed/math": "/images/tools/speed-math.webp",
    "/speed/mental-math-sprint": "/images/tools/speed-mental-math-sprint.webp",
    "/speed/number-rush": "/images/tools/speed-number-rush.webp",
    "/speed/quick-sort": "/images/tools/speed-quick-sort.webp",
    "/speed/schulte-table": "/images/tools/speed-schulte-table.webp",
    "/speed/typing": "/images/tools/speed-typing.webp",
    "/speed/words": "/images/tools/speed-words.webp",
    "/stem/gravity-lab": "/images/tools/stem-gravity-lab.webp",
    "/stem/laser-reflection": "/images/tools/stem-laser-reflection.webp",
    "/stem/projectile-cannon": "/images/tools/stem-projectile-cannon.webp",
    "/stem/torque-balance": "/images/tools/stem-torque-balance.webp",
};

export function resolveToolThumbnail(href: string): string {
    const cleanHref = href.trim().split("?")[0].replace(/\/+$/, "") || "/";
    const { cleanPath } = extractLocaleFromPath(cleanHref);
    return (
        TOOL_THUMBNAIL_FILES[cleanPath] ||
        TOOL_THUMBNAIL_FILES[cleanHref] ||
        "/images/tools/reflex-reaction.webp"
    );
}

interface ToolThumbnailProps {
    href: string;
    title: string;
    badge?: string;
    priority?: boolean;
    className?: string;
}

export function ToolThumbnail({
    href,
    title,
    badge,
    priority = false,
    className = "",
}: ToolThumbnailProps) {
    const src = resolveToolThumbnail(href);

    return (
        <div
            className={`relative aspect-[16/10] w-full overflow-hidden bg-[#0F172A] border-b border-[#E6E3DB] select-none ${className}`}
        >
            <Image
                src={src}
                alt={`${title} 3D game thumbnail`}
                width={640}
                height={400}
                priority={priority}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
            />

            {badge && (
                <span className="pointer-events-none absolute top-2.5 right-2.5 rounded-full bg-[#0F172A]/82 border border-white/20 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-[#F8FAFC] backdrop-blur-xs">
                    {badge}
                </span>
            )}

            <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#C5F536] text-[#1C2610] px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider shadow-md opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all"
            >
                <Play className="w-2.5 h-2.5 fill-current" />
                <span>Play</span>
            </span>
        </div>
    );
}
