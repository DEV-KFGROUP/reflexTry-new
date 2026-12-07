"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, CheckCircle2, Copy, Lightbulb, RotateCcw, Timer } from "lucide-react";
import {
    MINI_CROSSWORD_PUZZLES,
    deriveMiniCrossword,
    formatMiniCrosswordShareCard,
    getDailyMiniIndex,
    isMiniCrosswordSolved,
    type MiniCrosswordClue,
} from "@/lib/tools-suite/mini-crossword";
import { getLocalDateKey } from "@/lib/engagement/daily-passport";

const KEYBOARD_ROWS = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M", "⌫"],
];

function findFirstWhiteCell(grid: [string, string, string, string, string]): { row: number; col: number } {
    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
            if (grid[r][c] !== "#") return { row: r, col: c };
        }
    }
    return { row: 0, col: 0 };
}

export default function MiniCrosswordClient() {
    const [puzzleIdx, setPuzzleIdx] = useState<number>(0);
    const [entries, setEntries] = useState<Record<string, string>>({});
    const [direction, setDirection] = useState<"across" | "down">("across");
    const [selected, setSelected] = useState<{ row: number; col: number }>(() =>
        findFirstWhiteCell(MINI_CROSSWORD_PUZZLES[0].grid)
    );
    const [elapsedSec, setElapsedSec] = useState<number>(0);
    const [hintsUsed, setHintsUsed] = useState<number>(0);
    const [checkedIncorrect, setCheckedIncorrect] = useState<Set<string>>(new Set());
    const [solved, setSolved] = useState<boolean>(false);
    const [copied, setCopied] = useState<boolean>(false);
    const boardRef = useRef<HTMLDivElement | null>(null);

    const puzzle = MINI_CROSSWORD_PUZZLES[puzzleIdx];
    const derived = useMemo(() => deriveMiniCrossword(puzzle), [puzzle]);

    const loadPuzzle = useCallback((index: number) => {
        const next = MINI_CROSSWORD_PUZZLES[index];
        setPuzzleIdx(index);
        setEntries({});
        setDirection("across");
        setSelected(findFirstWhiteCell(next.grid));
        setElapsedSec(0);
        setHintsUsed(0);
        setCheckedIncorrect(new Set());
        setSolved(false);
        setCopied(false);
    }, []);

    useEffect(() => {
        const daily = getDailyMiniIndex(getLocalDateKey());
        loadPuzzle(daily);
    }, [loadPuzzle]);

    useEffect(() => {
        if (solved) return;
        const t = setInterval(() => setElapsedSec((prev) => prev + 1), 1000);
        return () => clearInterval(t);
    }, [solved, puzzleIdx]);

    const activeClue: MiniCrosswordClue | null = useMemo(() => {
        const list = direction === "across" ? derived.across : derived.down;
        return (
            list.find((clue) => {
                if (direction === "across") {
                    return (
                        clue.row === selected.row &&
                        selected.col >= clue.col &&
                        selected.col < clue.col + clue.answer.length
                    );
                }
                return (
                    clue.col === selected.col &&
                    selected.row >= clue.row &&
                    selected.row < clue.row + clue.answer.length
                );
            }) ?? list[0] ?? null
        );
    }, [derived, direction, selected]);

    const activeWordKeys = useMemo(() => {
        const set = new Set<string>();
        if (!activeClue) return set;
        for (let i = 0; i < activeClue.answer.length; i++) {
            const r = activeClue.direction === "across" ? activeClue.row : activeClue.row + i;
            const c = activeClue.direction === "across" ? activeClue.col + i : activeClue.col;
            set.add(`${r},${c}`);
        }
        return set;
    }, [activeClue]);

    const moveStep = useCallback(
        (row: number, col: number, dir: "across" | "down", delta: 1 | -1) => {
            let r = row;
            let c = col;
            for (let steps = 0; steps < 5; steps++) {
                if (dir === "across") c += delta;
                else r += delta;
                if (r < 0 || r >= 5 || c < 0 || c >= 5) return { row, col };
                if (puzzle.grid[r][c] !== "#") return { row: r, col: c };
            }
            return { row, col };
        },
        [puzzle]
    );

    const inputLetter = useCallback(
        (letter: string) => {
            if (solved) return;
            const key = `${selected.row},${selected.col}`;
            if (puzzle.grid[selected.row][selected.col] === "#") return;

            const nextEntries = { ...entries, [key]: letter.toUpperCase() };
            setEntries(nextEntries);
            setCheckedIncorrect((prev) => {
                if (!prev.has(key)) return prev;
                const copy = new Set(prev);
                copy.delete(key);
                return copy;
            });

            if (isMiniCrosswordSolved(puzzle, nextEntries)) {
                setSolved(true);
                return;
            }

            const nextCell = moveStep(selected.row, selected.col, direction, 1);
            setSelected(nextCell);
        },
        [direction, entries, moveStep, puzzle, selected, solved]
    );

    const handleBackspace = useCallback(() => {
        if (solved) return;
        const key = `${selected.row},${selected.col}`;
        if (entries[key]) {
            const nextEntries = { ...entries };
            delete nextEntries[key];
            setEntries(nextEntries);
        } else {
            const prevCell = moveStep(selected.row, selected.col, direction, -1);
            const prevKey = `${prevCell.row},${prevCell.col}`;
            const nextEntries = { ...entries };
            delete nextEntries[prevKey];
            setEntries(nextEntries);
            setSelected(prevCell);
        }
    }, [direction, entries, moveStep, selected, solved]);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            const target = e.target as HTMLElement | null;
            if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

            if (/^[a-zA-Z]$/.test(e.key)) {
                e.preventDefault();
                inputLetter(e.key.toUpperCase());
            } else if (e.key === "Backspace") {
                e.preventDefault();
                handleBackspace();
            } else if (e.key === " ") {
                e.preventDefault();
                setDirection((d) => (d === "across" ? "down" : "across"));
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                setDirection("across");
                setSelected(moveStep(selected.row, selected.col, "across", 1));
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                setDirection("across");
                setSelected(moveStep(selected.row, selected.col, "across", -1));
            } else if (e.key === "ArrowDown") {
                e.preventDefault();
                setDirection("down");
                setSelected(moveStep(selected.row, selected.col, "down", 1));
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setDirection("down");
                setSelected(moveStep(selected.row, selected.col, "down", -1));
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [handleBackspace, inputLetter, moveStep, selected]);

    const handleCellClick = (row: number, col: number) => {
        if (puzzle.grid[row][col] === "#") return;
        if (selected.row === row && selected.col === col) {
            setDirection((d) => (d === "across" ? "down" : "across"));
        } else {
            setSelected({ row, col });
        }
        boardRef.current?.focus();
    };

    const handleCheckBoard = () => {
        const wrong = new Set<string>();
        for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
                const sol = puzzle.grid[r][c];
                if (sol === "#") continue;
                const key = `${r},${c}`;
                if (entries[key] && entries[key].toUpperCase() !== sol) {
                    wrong.add(key);
                }
            }
        }
        setCheckedIncorrect(wrong);
    };

    const handleRevealHint = () => {
        if (solved) return;
        const key = `${selected.row},${selected.col}`;
        const sol = puzzle.grid[selected.row][selected.col];
        if (sol === "#") return;
        const nextEntries = { ...entries, [key]: sol };
        setEntries(nextEntries);
        setHintsUsed((h) => h + 1);
        setCheckedIncorrect((prev) => {
            const copy = new Set(prev);
            copy.delete(key);
            return copy;
        });
        if (isMiniCrosswordSolved(puzzle, nextEntries)) {
            setSolved(true);
        }
    };

    const handleCopyShare = async () => {
        const text = formatMiniCrosswordShareCard(puzzle.title, elapsedSec, hintsUsed);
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

    const mins = Math.floor(elapsedSec / 60);
    const secs = String(elapsedSec % 60).padStart(2, "0");

    return (
        <div className="w-full max-w-5xl mx-auto space-y-6">
            {/* Top Edition & Utility Bar */}
            <div className="surface-elevated rounded-2xl p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {MINI_CROSSWORD_PUZZLES.map((item, idx) => (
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
                            #{idx + 1} · {item.theme}
                        </button>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FAF9F6] border border-[#E6E3DB] font-mono text-xs font-semibold text-[#161614] tabular-nums">
                        <Timer className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
                        <span>{mins}:{secs}</span>
                    </span>
                    <button
                        type="button"
                        onClick={handleCheckBoard}
                        className="cursor-pointer min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg border border-[#D8D4C9] bg-white text-xs font-semibold text-[#161614] hover:border-[#161614] touch-manipulation"
                    >
                        Check
                    </button>
                    <button
                        type="button"
                        onClick={handleRevealHint}
                        className="cursor-pointer inline-flex items-center gap-1 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg border border-[#D8D4C9] bg-white text-xs font-semibold text-[#161614] hover:border-[#161614] touch-manipulation"
                    >
                        <Lightbulb className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
                        <span>Hint</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => loadPuzzle(puzzleIdx)}
                        className="cursor-pointer inline-flex items-center gap-1 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg border border-[#D8D4C9] bg-white text-xs font-semibold text-[#57554E] hover:text-[#161614] touch-manipulation"
                    >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reset</span>
                    </button>
                </div>
            </div>

            {/* Solved Celebration Banner */}
            {solved && (
                <div
                    data-testid="mini-crossword-solved"
                    className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                    <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                            <h2 className="font-serif text-xl font-medium text-emerald-950">
                                {puzzle.title} Solved in {mins}:{secs}!
                            </h2>
                            <p className="text-sm text-emerald-900">
                                Hints used: {hintsUsed}. Copy your solve card or switch to another Mini edition above.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleCopyShare}
                        className="cursor-pointer inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#161614] text-[#FAF9F6] text-xs font-semibold hover:bg-[#1E40AF] transition-colors whitespace-nowrap touch-manipulation"
                    >
                        {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                        <span>{copied ? "Copied Solve Card" : "Copy Share Card"}</span>
                    </button>
                </div>
            )}

            {/* Main Grid + Clues Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Active Clue Banner + 5x5 Grid + Touch Keyboard */}
                <div className="lg:col-span-6 surface-elevated rounded-2xl p-5 sm:p-6 bg-white space-y-4">
                    {/* Active Clue Banner */}
                    {activeClue && (
                        <button
                            type="button"
                            onClick={() => setDirection((d) => (d === "across" ? "down" : "across"))}
                            className="cursor-pointer w-full text-left rounded-xl border border-[#1E40AF]/25 bg-[#1E40AF]/5 px-4 py-3 flex items-center justify-between gap-3 touch-manipulation"
                        >
                            <div>
                                <span className="text-xs font-mono font-bold uppercase text-[#1E40AF]">
                                    {activeClue.number} {activeClue.direction}
                                </span>
                                <p className="text-sm font-medium text-[#161614] mt-0.5">{activeClue.clue}</p>
                            </div>
                            <span className="text-[11px] font-mono text-[#57554E] shrink-0">
                                Tap to flip
                            </span>
                        </button>
                    )}

                    {/* 5x5 Crossword Grid */}
                    <div
                        ref={boardRef}
                        tabIndex={0}
                        aria-label="5 by 5 mini crossword grid"
                        data-testid="mini-crossword-grid"
                        className="grid grid-cols-5 gap-0 border-2 border-[#161614] rounded-lg overflow-hidden max-w-[340px] mx-auto focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                    >
                        {derived.cells.map((row) =>
                            row.map((cell) => {
                                const key = `${cell.row},${cell.col}`;
                                if (cell.isBlack) {
                                    return (
                                        <div
                                            key={key}
                                            aria-hidden="true"
                                            className="aspect-square bg-[#161614] border border-[#161614]"
                                        />
                                    );
                                }
                                const isSel = selected.row === cell.row && selected.col === cell.col;
                                const isWord = activeWordKeys.has(key);
                                const isWrong = checkedIncorrect.has(key);
                                const val = entries[key] ?? "";

                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => handleCellClick(cell.row, cell.col)}
                                        data-cell={key}
                                        aria-label={`Row ${cell.row + 1} Column ${cell.col + 1}${cell.number ? `, clue ${cell.number}` : ""}, ${val ? `letter ${val}` : "empty"}`}
                                        className={`cursor-pointer relative aspect-square border border-[#D8D4C9] flex items-center justify-center font-mono text-2xl font-bold select-none transition-colors touch-manipulation ${
                                            isSel
                                                ? "bg-[#1E40AF]/20 text-[#161614] ring-2 ring-inset ring-[#1E40AF]"
                                                : isWord
                                                ? "bg-[#1E40AF]/7 text-[#161614]"
                                                : "bg-white text-[#161614]"
                                        } ${isWrong ? "text-rose-600 bg-rose-50" : ""}`}
                                    >
                                        {cell.number !== null && (
                                            <span className="absolute top-0.5 left-1 text-[10px] font-mono font-semibold text-[#57554E] leading-none">
                                                {cell.number}
                                            </span>
                                        )}
                                        <span>{val}</span>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    {/* Touch-friendly On-Screen Keyboard */}
                    <div className="space-y-1.5 pt-2">
                        {KEYBOARD_ROWS.map((row, rIdx) => (
                            <div key={rIdx} className="flex justify-center gap-1">
                                {row.map((keyChar) => (
                                    <button
                                        key={keyChar}
                                        type="button"
                                        onClick={() =>
                                            keyChar === "⌫" ? handleBackspace() : inputLetter(keyChar)
                                        }
                                        className={`cursor-pointer min-h-[44px] ${
                                            keyChar === "⌫" ? "px-3" : "flex-1 max-w-[36px]"
                                        } rounded-lg border border-[#D8D4C9] bg-[#FAF9F6] font-mono text-sm font-semibold text-[#161614] active:bg-[#161614] active:text-white touch-manipulation`}
                                    >
                                        {keyChar}
                                    </button>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Across & Down Clues */}
                <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(["across", "down"] as const).map((dir) => {
                        const clues = dir === "across" ? derived.across : derived.down;
                        return (
                            <div
                                key={dir}
                                className="surface-elevated rounded-2xl p-5 bg-white space-y-3"
                            >
                                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#1E40AF] border-b border-[#E6E3DB] pb-2">
                                    {dir === "across" ? "Across" : "Down"}
                                </h2>
                                <ul className="space-y-1.5">
                                    {clues.map((clue) => {
                                        const isActive =
                                            activeClue?.direction === clue.direction &&
                                            activeClue?.number === clue.number;
                                        return (
                                            <li key={`${dir}-${clue.number}`}>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setDirection(dir);
                                                        setSelected({ row: clue.row, col: clue.col });
                                                    }}
                                                    className={`cursor-pointer w-full text-left px-3 py-2 rounded-lg text-sm transition-colors min-h-[44px] touch-manipulation ${
                                                        isActive
                                                            ? "bg-[#1E40AF]/10 text-[#161614] font-medium"
                                                            : "text-[#57554E] hover:bg-[#FAF9F6] hover:text-[#161614]"
                                                    }`}
                                                >
                                                    <span className="font-mono font-bold text-[#161614] mr-2">
                                                        {clue.number}.
                                                    </span>
                                                    <span>{clue.clue}</span>
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
