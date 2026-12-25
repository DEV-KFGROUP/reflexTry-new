"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Globe2, RotateCcw, Shuffle } from "lucide-react";
import { PuzzleWorkspace } from "@/components/puzzles/PuzzleWorkspace";
import { playPuzzleTone } from "@/lib/puzzles/core";
import {
    generateAnagramPuzzle,
    isValidAnagramAnswer,
} from "@/lib/puzzles/generators/anagram";
import { usePuzzleSession } from "@/lib/puzzles/usePuzzleSession";
import { LOCALES_METADATA, SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/config";
import { useTranslation } from "@/lib/i18n/context";
import { segmentGraphemes } from "@/lib/typing/native-passages";

export default function AnagramGame() {
    const { locale } = useTranslation();
    const session = usePuzzleSession("anagram");
    const [wordLocale, setWordLocale] = useState<Locale>(locale || "en");

    useEffect(() => {
        setWordLocale(locale || "en");
    }, [locale]);

    const puzzle = useMemo(
        () => generateAnagramPuzzle(wordLocale, session.level, session.isDaily),
        [wordLocale, session.level, session.isDaily]
    );

    const [tilePool, setTilePool] = useState<string[]>(puzzle.scrambledTokens);
    const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
    const [typedText, setTypedText] = useState<string>("");
    const [statusNote, setStatusNote] = useState<string>("");

    useEffect(() => {
        setTilePool(puzzle.scrambledTokens);
        setSelectedIndices([]);
        setTypedText("");
        setStatusNote(`Clue: ${puzzle.clue}`);
    }, [puzzle, session.resetToken]);

    const currentAnswer =
        selectedIndices.length > 0
            ? selectedIndices.map((i) => tilePool[i]).join("")
            : typedText;

    useEffect(() => {
        if (!session.solved && isValidAnagramAnswer(currentAnswer, puzzle)) {
            session.markSolved();
        }
    }, [currentAnswer, puzzle, session]);

    const toggleTile = (idx: number) => {
        if (session.solved) return;
        session.setMoves((m) => m + 1);
        setTypedText("");
        setSelectedIndices((prev) =>
            prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
        );
        playPuzzleTone("tap");
    };

    const handleShufflePool = () => {
        setTilePool((prev) => [...prev].reverse());
        setSelectedIndices([]);
        playPuzzleTone("tap");
    };

    const handleHint = () => {
        if (session.solved) return;
        const tokens = segmentGraphemes(puzzle.word, wordLocale);
        const revealCount = Math.min(tokens.length, Math.max(1, selectedIndices.length + 1));
        session.setHintsUsed((n) => n + 1);
        const used = new Set<number>();
        const picked: number[] = [];
        for (let k = 0; k < revealCount; k++) {
            const targetTok = tokens[k].toLocaleUpperCase(wordLocale);
            const foundIdx = tilePool.findIndex(
                (t, i) => !used.has(i) && t.toLocaleUpperCase(wordLocale) === targetTok
            );
            if (foundIdx !== -1) {
                used.add(foundIdx);
                picked.push(foundIdx);
            }
        }
        setSelectedIndices(picked);
        setStatusNote(`Placed first ${revealCount} letter${revealCount === 1 ? "" : "s"}.`);
        playPuzzleTone("tap");
    };

    return (
        <PuzzleWorkspace
            gameId="anagram"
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
                        aria-label="Anagram language"
                        value={wordLocale}
                        onChange={(e) => setWordLocale(e.target.value as Locale)}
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
            <div lang={wordLocale} className="max-w-md mx-auto flex flex-col items-center gap-5">
                <div className="w-full rounded-2xl border border-[#E6E3DB] bg-[#FAF9F6] p-4 text-center">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#57554E]">
                        Clue
                    </div>
                    <p className="mt-1 text-base font-medium text-[#161614]">
                        {puzzle.clue}
                    </p>
                </div>

                {/* Answer Slots */}
                <div
                    className="flex flex-wrap justify-center gap-2 min-h-[56px]"
                    aria-label="Current answer"
                >
                    {puzzle.scrambledTokens.map((_, slotIdx) => {
                        const chosenTileIdx = selectedIndices[slotIdx];
                        const letter =
                            chosenTileIdx !== undefined ? tilePool[chosenTileIdx] : "";
                        return (
                            <button
                                key={slotIdx}
                                type="button"
                                disabled={chosenTileIdx === undefined}
                                onClick={() =>
                                    chosenTileIdx !== undefined && toggleTile(chosenTileIdx)
                                }
                                className={`w-12 h-12 rounded-xl border-2 font-mono text-xl font-bold flex items-center justify-center ${
                                    letter
                                        ? "bg-[#1E40AF] border-[#1E40AF] text-white cursor-pointer"
                                        : "bg-white border-dashed border-[#CBD5E1] text-[#78756C]"
                                }`}
                            >
                                {letter}
                            </button>
                        );
                    })}
                </div>

                {/* Scrambled Tile Pool */}
                <div className="flex flex-wrap justify-center gap-2">
                    {tilePool.map((tok, idx) => {
                        const used = selectedIndices.includes(idx);
                        return (
                            <button
                                key={`${tok}-${idx}`}
                                type="button"
                                disabled={used}
                                onClick={() => toggleTile(idx)}
                                className={`w-12 h-12 rounded-xl border font-mono text-xl font-bold flex items-center justify-center transition-all cursor-pointer touch-manipulation ${
                                    used
                                        ? "bg-[#F3F1EB] border-[#E6E3DB] text-[#A8A29E] opacity-50 cursor-not-allowed"
                                        : "bg-white border-[#161614] text-[#161614] hover:bg-[#FAF9F6] shadow-xs"
                                }`}
                            >
                                {tok}
                            </button>
                        );
                    })}
                </div>

                {/* Direct Keyboard / IME Input Alternative */}
                <div className="w-full space-y-2">
                    <input
                        type="text"
                        aria-label="Or type answer directly"
                        value={typedText}
                        onChange={(e) => {
                            setSelectedIndices([]);
                            setTypedText(e.target.value);
                        }}
                        placeholder="Or type your word here..."
                        className="w-full min-h-[44px] px-4 rounded-xl border border-[#CBD5E1] bg-white text-center font-mono text-base font-semibold text-[#161614] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                    />
                    <div className="flex justify-center gap-2">
                        <button
                            type="button"
                            onClick={handleShufflePool}
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[#E6E3DB] bg-white text-xs font-semibold text-[#161614] cursor-pointer"
                        >
                            <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Shuffle Tiles</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedIndices([]);
                                setTypedText("");
                            }}
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[#E6E3DB] bg-white text-xs font-semibold text-[#57554E] cursor-pointer"
                        >
                            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Clear</span>
                        </button>
                    </div>
                </div>
            </div>
        </PuzzleWorkspace>
    );
}
