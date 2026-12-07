"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, RotateCcw, Shuffle, X } from "lucide-react";
import {
    CONNECTION_PUZZLES,
    evaluateConnectionGuess,
    formatConnectionsShareCard,
    getDailyConnectionIndex,
    shuffleWordsDeterministically,
    type ConnectionGroup,
    type ConnectionTier,
} from "@/lib/tools-suite/connections";
import { getLocalDateKey } from "@/lib/engagement/daily-passport";

const TIER_STYLES: Record<ConnectionTier, string> = {
    0: "bg-[#F5E6B3] border-[#DFC97B] text-[#161614]",
    1: "bg-[#D9EAD3] border-[#AED0A4] text-[#161614]",
    2: "bg-[#D9E4F5] border-[#A7C0E8] text-[#161614]",
    3: "bg-[#E6D9F2] border-[#C4A8DE] text-[#161614]",
};

const MAX_MISTAKES = 4;

export default function ConnectionsClient() {
    const [puzzleIdx, setPuzzleIdx] = useState<number>(0);
    const [remainingWords, setRemainingWords] = useState<string[]>([]);
    const [selectedWords, setSelectedWords] = useState<string[]>([]);
    const [solvedGroups, setSolvedGroups] = useState<ConnectionGroup[]>([]);
    const [mistakesLeft, setMistakesLeft] = useState<number>(MAX_MISTAKES);
    const [guessHistory, setGuessHistory] = useState<ConnectionTier[][]>([]);
    const [triedSignatures, setTriedSignatures] = useState<Set<string>>(new Set());
    const [feedback, setFeedback] = useState<string>("");
    const [copied, setCopied] = useState<boolean>(false);

    const puzzle = CONNECTION_PUZZLES[puzzleIdx];

    const loadPuzzle = useCallback((index: number) => {
        const next = CONNECTION_PUZZLES[index];
        const allWords = next.groups.flatMap((g) => g.words);
        setPuzzleIdx(index);
        setRemainingWords(shuffleWordsDeterministically(allWords, next.id));
        setSelectedWords([]);
        setSolvedGroups([]);
        setMistakesLeft(MAX_MISTAKES);
        setGuessHistory([]);
        setTriedSignatures(new Set());
        setFeedback("");
        setCopied(false);
    }, []);

    useEffect(() => {
        loadPuzzle(getDailyConnectionIndex(getLocalDateKey()));
    }, [loadPuzzle]);

    const gameStatus: "playing" | "won" | "lost" = useMemo(() => {
        if (solvedGroups.length === 4) return "won";
        if (mistakesLeft <= 0) return "lost";
        return "playing";
    }, [mistakesLeft, solvedGroups.length]);

    const toggleWord = (word: string) => {
        if (gameStatus !== "playing") return;
        setFeedback("");
        setSelectedWords((prev) => {
            if (prev.includes(word)) return prev.filter((w) => w !== word);
            if (prev.length >= 4) return prev;
            return [...prev, word];
        });
    };

    const handleShuffle = () => {
        setRemainingWords((prev) => {
            const copy = [...prev];
            for (let i = copy.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [copy[i], copy[j]] = [copy[j], copy[i]];
            }
            return copy;
        });
    };

    const handleSubmit = () => {
        if (gameStatus !== "playing" || selectedWords.length !== 4) return;
        const signature = [...selectedWords].sort().join("|");
        if (triedSignatures.has(signature)) {
            setFeedback("Already guessed that combination.");
            return;
        }

        const nextTried = new Set(triedSignatures);
        nextTried.add(signature);
        setTriedSignatures(nextTried);

        const result = evaluateConnectionGuess(puzzle, selectedWords);
        setGuessHistory((prev) => [...prev, result.guessTiers]);

        if (result.status === "solved" && result.matchedGroup) {
            const matched = result.matchedGroup;
            setSolvedGroups((prev) => [...prev, matched]);
            const matchedSet = new Set(matched.words);
            setRemainingWords((prev) => prev.filter((w) => !matchedSet.has(w)));
            setSelectedWords([]);
            setFeedback(`Solved: ${matched.category}`);
            return;
        }

        const nextMistakes = mistakesLeft - 1;
        setMistakesLeft(nextMistakes);
        if (nextMistakes <= 0) {
            // Reveal all unsolved groups cleanly
            const solvedTiers = new Set(solvedGroups.map((g) => g.tier));
            const remainingGroups = puzzle.groups.filter((g) => !solvedTiers.has(g.tier));
            setSolvedGroups((prev) => [...prev, ...remainingGroups]);
            setRemainingWords([]);
            setSelectedWords([]);
            setFeedback("Out of tries — all four categories revealed.");
        } else if (result.status === "one-away") {
            setFeedback("One away! Three of your four words belong together.");
        } else {
            setFeedback("Not quite a match. Try another grouping.");
        }
    };

    const handleCopyShare = async () => {
        const text = formatConnectionsShareCard(puzzle.title, guessHistory, gameStatus === "won");
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            const ta = document.createElement("textarea");
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
    };

    return (
        <div className="w-full max-w-3xl mx-auto space-y-5">
            {/* Edition Selector */}
            <div className="surface-elevated rounded-2xl p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {CONNECTION_PUZZLES.map((item, idx) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => loadPuzzle(idx)}
                            className={`cursor-pointer min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors touch-manipulation ${
                                idx === puzzleIdx
                                    ? "bg-[#161614] text-[#FAF9F6]"
                                    : "bg-[#FAF9F6] border border-[#E6E3DB] text-[#57554E] hover:text-[#161614]"
                            }`}
                        >
                            Edition #{idx + 1}
                        </button>
                    ))}
                </div>
                <button
                    type="button"
                    onClick={() => loadPuzzle(puzzleIdx)}
                    className="cursor-pointer inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-lg border border-[#D8D4C9] bg-white text-xs font-semibold text-[#57554E] hover:text-[#161614] touch-manipulation"
                >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset Board</span>
                </button>
            </div>

            {/* Main Board Card */}
            <div className="surface-elevated rounded-2xl p-5 sm:p-6 bg-white space-y-4">
                <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-[#57554E]">
                        Create four groups of four connected words.
                    </p>
                    <div className="flex items-center gap-1.5 shrink-0" aria-label={`${mistakesLeft} mistakes remaining`}>
                        <span className="text-xs font-mono text-[#78756C] mr-1">Tries:</span>
                        {Array.from({ length: MAX_MISTAKES }).map((_, i) => (
                            <span
                                key={i}
                                className={`w-3 h-3 rounded-full transition-colors ${
                                    i < mistakesLeft ? "bg-[#161614]" : "bg-[#E6E3DB]"
                                }`}
                            />
                        ))}
                    </div>
                </div>

                {/* Inline Status Toast */}
                {feedback && (
                    <div
                        role="status"
                        data-testid="connections-feedback"
                        className="rounded-xl border border-[#1E40AF]/25 bg-[#1E40AF]/5 px-4 py-2.5 text-sm font-medium text-[#161614] text-center"
                    >
                        {feedback}
                    </div>
                )}

                {/* Solved Category Banners */}
                {solvedGroups.length > 0 && (
                    <div className="space-y-2.5" data-testid="connections-solved-groups">
                        {solvedGroups.map((group) => (
                            <div
                                key={group.category}
                                className={`rounded-xl border px-4 py-3.5 text-center ${TIER_STYLES[group.tier]}`}
                            >
                                <div className="text-xs font-mono font-bold uppercase tracking-wider">
                                    {group.category}
                                </div>
                                <div className="text-sm font-semibold mt-0.5 tracking-wide">
                                    {group.words.join(", ")}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Remaining 4x4 Word Grid */}
                {remainingWords.length > 0 && (
                    <div
                        data-testid="connections-grid"
                        className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
                    >
                        {remainingWords.map((word) => {
                            const isSelected = selectedWords.includes(word);
                            return (
                                <button
                                    key={word}
                                    type="button"
                                    onClick={() => toggleWord(word)}
                                    data-word={word}
                                    aria-pressed={isSelected}
                                    className={`cursor-pointer min-h-[64px] px-2.5 py-3 rounded-xl border font-mono text-xs sm:text-sm font-bold tracking-wide text-center transition-all touch-manipulation ${
                                        isSelected
                                            ? "bg-[#161614] border-[#161614] text-[#FAF9F6] scale-[0.98]"
                                            : "bg-[#FAF9F6] border-[#D8D4C9] text-[#161614] hover:border-[#161614] hover:bg-[#F3F1EC]"
                                    }`}
                                >
                                    {word}
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Action Bar */}
                {gameStatus === "playing" ? (
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                        <button
                            type="button"
                            onClick={handleShuffle}
                            className="cursor-pointer inline-flex items-center gap-1.5 min-h-[46px] px-4 py-2 rounded-xl border border-[#D8D4C9] bg-white text-xs font-semibold text-[#161614] hover:border-[#161614] touch-manipulation"
                        >
                            <Shuffle className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
                            <span>Shuffle</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setSelectedWords([])}
                            disabled={selectedWords.length === 0}
                            className="cursor-pointer inline-flex items-center gap-1.5 min-h-[46px] px-4 py-2 rounded-xl border border-[#D8D4C9] bg-white text-xs font-semibold text-[#161614] hover:border-[#161614] disabled:opacity-45 touch-manipulation"
                        >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Deselect All</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={selectedWords.length !== 4}
                            data-testid="connections-submit"
                            className="cursor-pointer min-h-[46px] px-6 py-2 rounded-xl bg-[#161614] text-[#FAF9F6] text-xs font-semibold hover:bg-[#1E40AF] disabled:opacity-40 transition-colors touch-manipulation"
                        >
                            Submit ({selectedWords.length}/4)
                        </button>
                    </div>
                ) : (
                    <div className="rounded-xl border border-[#E6E3DB] bg-[#FAF9F6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <div className="font-serif text-xl font-medium text-[#161614]">
                                {gameStatus === "won" ? "All 4 Groups Cleared!" : "Board Complete"}
                            </div>
                            <p className="text-xs font-mono text-[#57554E] mt-0.5">
                                {guessHistory.length} total submissions · {puzzle.title}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleCopyShare}
                            data-testid="connections-copy-share"
                            className="cursor-pointer inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#161614] text-[#FAF9F6] text-xs font-semibold hover:bg-[#1E40AF] transition-colors touch-manipulation"
                        >
                            {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                            <span>{copied ? "Copied Emoji Grid" : "Copy Share Grid"}</span>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
