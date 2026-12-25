"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Check, Globe2 } from "lucide-react";
import { PuzzleWorkspace } from "@/components/puzzles/PuzzleWorkspace";
import { playPuzzleTone } from "@/lib/puzzles/core";
import {
    evaluateWordSearchSelection,
    generateWordSearchPuzzle,
    getStraightPathCells,
} from "@/lib/puzzles/generators/word-search";
import { usePuzzleSession } from "@/lib/puzzles/usePuzzleSession";
import { LOCALES_METADATA, SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/config";
import { useTranslation } from "@/lib/i18n/context";

export default function WordSearchGame() {
    const { locale } = useTranslation();
    const session = usePuzzleSession("word-search");
    const [searchLocale, setSearchLocale] = useState<Locale>(locale || "en");

    useEffect(() => {
        setSearchLocale(locale || "en");
    }, [locale]);

    const puzzle = useMemo(
        () => generateWordSearchPuzzle(searchLocale, session.level, session.isDaily),
        [searchLocale, session.level, session.isDaily]
    );

    const [foundWords, setFoundWords] = useState<string[]>([]);
    const [foundCellKeys, setFoundCellKeys] = useState<Set<string>>(new Set());
    const [startCell, setStartCell] = useState<[number, number] | null>(null);
    const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [statusNote, setStatusNote] = useState<string>("");

    useEffect(() => {
        setFoundWords([]);
        setFoundCellKeys(new Set());
        setStartCell(null);
        setHoverCell(null);
        setStatusNote(`Theme: ${puzzle.themeName} · Tap start then end letter, or drag.`);
    }, [puzzle, session.resetToken]);

    useEffect(() => {
        const endDrag = () => setIsDragging(false);
        window.addEventListener("pointerup", endDrag);
        return () => window.removeEventListener("pointerup", endDrag);
    }, []);

    useEffect(() => {
        if (
            !session.solved &&
            puzzle.words.length > 0 &&
            foundWords.length === puzzle.words.length
        ) {
            session.markSolved();
        }
    }, [foundWords.length, puzzle.words.length, session]);

    const previewPathKeys = useMemo(() => {
        if (!startCell || !hoverCell) return new Set<string>();
        const path = getStraightPathCells(startCell, hoverCell);
        if (!path) return new Set<string>();
        return new Set(path.map(([r, c]) => `${r},${c}`));
    }, [startCell, hoverCell]);

    const tryCompleteSelection = (start: [number, number], end: [number, number]) => {
        session.setMoves((m) => m + 1);
        const matched = evaluateWordSearchSelection(puzzle, start, end);
        if (matched && !foundWords.includes(matched.word)) {
            setFoundWords((prev) => [...prev, matched.word]);
            setFoundCellKeys((prev) => {
                const next = new Set(prev);
                for (const [r, c] of matched.cells) next.add(`${r},${c}`);
                return next;
            });
            setStatusNote(`Found "${matched.word}"!`);
            playPuzzleTone("tap");
        } else if (!matched) {
            setStatusNote("Selection did not match a remaining listed word.");
        }
        setStartCell(null);
        setHoverCell(null);
    };

    const handleCellAction = (r: number, c: number) => {
        if (session.solved) return;
        if (!startCell) {
            setStartCell([r, c]);
            setHoverCell([r, c]);
            setStatusNote(`Start selected at (${r + 1}, ${c + 1}). Choose the ending letter.`);
            return;
        }
        if (startCell[0] === r && startCell[1] === c) {
            setStartCell(null);
            setHoverCell(null);
            return;
        }
        tryCompleteSelection(startCell, [r, c]);
    };

    const handleHint = () => {
        if (session.solved) return;
        const remaining = puzzle.placements.find((p) => !foundWords.includes(p.word));
        if (!remaining) return;
        session.setHintsUsed((n) => n + 1);
        const [r, c] = remaining.cells[0];
        setStartCell([r, c]);
        setHoverCell([r, c]);
        setStatusNote(
            `"${remaining.word}" starts at Row ${r + 1}, Column ${c + 1} (${remaining.directionLabel}).`
        );
        playPuzzleTone("tap");
    };

    return (
        <PuzzleWorkspace
            gameId="word-search"
            level={session.level}
            isDaily={session.isDaily}
            onSelectLevel={session.selectLevel}
            onToggleDaily={session.toggleDaily}
            moves={session.moves}
            elapsedSeconds={session.elapsedSeconds}
            solved={session.solved}
            starsEarned={session.starsEarned}
            statusNote={statusNote}
            onHint={handleHint}
            onReset={session.resetSession}
            extraControls={
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#161614]">
                    <Globe2 className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
                    <select
                        aria-label="Word search language"
                        value={searchLocale}
                        onChange={(e) => setSearchLocale(e.target.value as Locale)}
                        className="min-h-[38px] px-2.5 rounded-lg border border-[#E6E3DB] bg-white text-xs font-semibold text-[#161614]"
                    >
                        {SUPPORTED_LOCALES.map((loc) => (
                            <option key={loc} value={loc}>
                                {LOCALES_METADATA[loc].nativeName} ({loc})
                            </option>
                        ))}
                    </select>
                </label>
            }
        >
            <div className="flex flex-col md:flex-row items-center md:items-start justify-center gap-6">
                {/* Grid */}
                <div
                    role="grid"
                    aria-label={`${puzzle.themeName} word search grid`}
                    lang={searchLocale}
                    className="grid gap-1.5 bg-white p-3 sm:p-4 rounded-2xl border border-[#E6E3DB] shadow-xs select-none"
                    style={{
                        gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
                    }}
                >
                    {puzzle.grid.map((row, r) =>
                        row.map((letter, c) => {
                            const key = `${r},${c}`;
                            const isFound = foundCellKeys.has(key);
                            const isStart = startCell?.[0] === r && startCell?.[1] === c;
                            const isPreview = previewPathKeys.has(key);

                            return (
                                <button
                                    key={key}
                                    type="button"
                                    aria-label={`Row ${r + 1} Column ${c + 1}: ${letter}${
                                        isFound ? ", part of found word" : ""
                                    }`}
                                    onPointerDown={() => {
                                        if (!startCell) {
                                            setStartCell([r, c]);
                                            setHoverCell([r, c]);
                                            setIsDragging(true);
                                        } else {
                                            handleCellAction(r, c);
                                        }
                                    }}
                                    onPointerEnter={() => {
                                        if (isDragging || startCell) {
                                            setHoverCell([r, c]);
                                        }
                                    }}
                                    onPointerUp={() => {
                                        if (isDragging && startCell && hoverCell) {
                                            if (
                                                startCell[0] !== hoverCell[0] ||
                                                startCell[1] !== hoverCell[1]
                                            ) {
                                                tryCompleteSelection(startCell, hoverCell);
                                            }
                                            setIsDragging(false);
                                        }
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === " " || e.key === "Enter") {
                                            e.preventDefault();
                                            handleCellAction(r, c);
                                        }
                                    }}
                                    className={`w-9 h-9 sm:w-11 sm:h-11 rounded-lg border font-mono text-base sm:text-lg font-bold flex items-center justify-center transition-colors cursor-pointer touch-manipulation ${
                                        isStart
                                            ? "bg-[#1E40AF] border-[#1E40AF] text-white"
                                            : isPreview
                                              ? "bg-blue-100 border-[#1E40AF] text-[#161614]"
                                              : isFound
                                                ? "bg-emerald-100 border-emerald-400 text-emerald-950"
                                                : "bg-[#FAF9F6] border-[#CBD5E1] text-[#161614] hover:border-[#1E40AF]"
                                    }`}
                                >
                                    {letter}
                                </button>
                            );
                        })
                    )}
                </div>

                {/* Word List */}
                <div className="w-full max-w-xs bg-white border border-[#E6E3DB] rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#57554E]">
                        <span>{puzzle.themeName}</span>
                        <span>
                            {foundWords.length} / {puzzle.words.length}
                        </span>
                    </div>
                    <ul lang={searchLocale} className="grid grid-cols-2 md:grid-cols-1 gap-2">
                        {puzzle.words.map((word) => {
                            const found = foundWords.includes(word);
                            return (
                                <li
                                    key={word}
                                    className={`flex items-center justify-between px-3 py-2 rounded-xl border text-sm font-mono font-semibold ${
                                        found
                                            ? "bg-emerald-50 border-emerald-200 text-emerald-900 line-through"
                                            : "bg-[#FAF9F6] border-[#E6E3DB] text-[#161614]"
                                    }`}
                                >
                                    <span>{word}</span>
                                    {found && (
                                        <Check className="w-4 h-4 text-emerald-700" aria-label="Found" />
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </PuzzleWorkspace>
    );
}
