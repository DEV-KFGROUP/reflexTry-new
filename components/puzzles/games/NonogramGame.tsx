"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Eraser, Square, X } from "lucide-react";
import { PuzzleWorkspace } from "@/components/puzzles/PuzzleWorkspace";
import { playPuzzleTone } from "@/lib/puzzles/core";
import {
    findNonogramHint,
    generateNonogramPuzzle,
    isNonogramSolved,
    type NonogramCell,
} from "@/lib/puzzles/generators/nonogram";
import { usePuzzleSession } from "@/lib/puzzles/usePuzzleSession";
import { useTranslation } from "@/lib/i18n/context";

export default function NonogramGame() {
    const { t } = useTranslation();
    const session = usePuzzleSession("nonogram");
    const [boardSize, setBoardSize] = useState<5 | 10>(5);

    const puzzle = useMemo(
        () => generateNonogramPuzzle(session.level, session.isDaily, boardSize),
        [session.level, session.isDaily, boardSize]
    );

    const createEmpty = useCallback(
        (n: number): NonogramCell[][] =>
            Array.from({ length: n }, () => new Array<NonogramCell>(n).fill(0)),
        []
    );

    const [grid, setGrid] = useState<NonogramCell[][]>(() => createEmpty(puzzle.size));
    const [history, setHistory] = useState<NonogramCell[][][]>([]);
    const [toolMode, setToolMode] = useState<1 | -1>(1); // 1 = Fill, -1 = Empty
    const [isDragging, setIsDragging] = useState(false);
    const [statusNote, setStatusNote] = useState<string>("");
    const [errorCells, setErrorCells] = useState<Set<string>>(new Set());

    useEffect(() => {
        setGrid(createEmpty(puzzle.size));
        setHistory([]);
        setStatusNote(
            puzzle.logicOnly
                ? "Verified unique logic puzzle ready."
                : "Verified unique picture grid ready."
        );
        setErrorCells(new Set());
    }, [puzzle, session.resetToken, createEmpty]);

    useEffect(() => {
        const stopDrag = () => setIsDragging(false);
        window.addEventListener("pointerup", stopDrag);
        return () => window.removeEventListener("pointerup", stopDrag);
    }, []);

    useEffect(() => {
        if (!session.solved && isNonogramSolved(puzzle.rowClues, puzzle.colClues, grid)) {
            session.markSolved();
        }
    }, [grid, puzzle.rowClues, puzzle.colClues, session]);

    const applyCellValue = useCallback(
        (r: number, c: number, nextVal: NonogramCell) => {
            if (session.solved) return;
            setGrid((prev) => {
                if (prev[r]?.[c] === nextVal) return prev;
                setHistory((h) => [...h, prev.map((row) => [...row])]);
                const next = prev.map((row) => [...row]);
                next[r][c] = nextVal;
                return next;
            });
            setErrorCells((prev) => {
                if (!prev.has(`${r},${c}`)) return prev;
                const copy = new Set(prev);
                copy.delete(`${r},${c}`);
                return copy;
            });
            session.setMoves((m) => m + 1);
            playPuzzleTone("tap");
        },
        [session]
    );

    const handleCellClick = (r: number, c: number, forceValue?: NonogramCell) => {
        const current = grid[r]?.[c] ?? 0;
        if (forceValue !== undefined) {
            applyCellValue(r, c, current === forceValue ? 0 : forceValue);
            return;
        }
        const targetVal: NonogramCell = current === toolMode ? 0 : toolMode;
        applyCellValue(r, c, targetVal);
    };

    const handleUndo = () => {
        if (history.length === 0 || session.solved) return;
        const prev = history[history.length - 1];
        setHistory((h) => h.slice(0, -1));
        setGrid(prev);
        playPuzzleTone("tap");
    };

    const handleHint = () => {
        if (session.solved) return;
        const hint = findNonogramHint(
            puzzle.rowClues,
            puzzle.colClues,
            grid,
            puzzle.solution
        );
        if (!hint) return;
        session.setHintsUsed((n) => n + 1);
        setStatusNote(hint.explanation);
        applyCellValue(hint.row, hint.col, hint.value);
    };

    const handleCheck = () => {
        const bad = new Set<string>();
        for (let r = 0; r < puzzle.size; r++) {
            for (let c = 0; c < puzzle.size; c++) {
                if (grid[r][c] === 1 && puzzle.solution[r][c] !== 1) {
                    bad.add(`${r},${c}`);
                }
            }
        }
        setErrorCells(bad);
        setStatusNote(
            bad.size === 0
                ? "No incorrect filled squares so far."
                : `${bad.size} filled square${bad.size === 1 ? "" : "s"} do not belong in the solution.`
        );
    };

    const cellSizeClass =
        puzzle.size <= 5
            ? "w-11 h-11 sm:w-12 sm:h-12 text-sm"
            : "w-7 h-7 sm:w-9 sm:h-9 text-xs";

    return (
        <PuzzleWorkspace
            gameId="nonogram"
            level={session.level}
            isDaily={session.isDaily}
            onSelectLevel={session.selectLevel}
            onToggleDaily={session.toggleDaily}
            moves={session.moves}
            elapsedSeconds={session.elapsedSeconds}
            solved={session.solved}
            starsEarned={session.starsEarned}
            statusNote={statusNote}
            canUndo={history.length > 0}
            onUndo={handleUndo}
            onHint={handleHint}
            onReset={session.resetSession}
            extraControls={
                <div className="flex flex-wrap items-center gap-1.5">
                    <div
                        className="inline-flex rounded-lg border border-[#E6E3DB] bg-[#FAF9F6] p-0.5"
                        role="group"
                        aria-label="Grid size"
                    >
                        {([5, 10] as const).map((sz) => (
                            <button
                                key={sz}
                                type="button"
                                onClick={() => setBoardSize(sz)}
                                className={`min-h-[36px] px-2.5 rounded-md text-xs font-mono font-semibold cursor-pointer ${
                                    boardSize === sz
                                        ? "bg-[#161614] text-white"
                                        : "text-[#57554E] hover:text-[#161614]"
                                }`}
                            >
                                {sz}×{sz}
                            </button>
                        ))}
                    </div>

                    <div
                        className="inline-flex rounded-lg border border-[#E6E3DB] bg-[#FAF9F6] p-0.5"
                        role="group"
                        aria-label="Mark mode"
                    >
                        <button
                            type="button"
                            onClick={() => setToolMode(1)}
                            aria-pressed={toolMode === 1}
                            className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-md text-xs font-semibold cursor-pointer ${
                                toolMode === 1
                                    ? "bg-[#1E40AF] text-white"
                                    : "text-[#57554E] hover:text-[#161614]"
                            }`}
                        >
                            <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            <span>Fill</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setToolMode(-1)}
                            aria-pressed={toolMode === -1}
                            className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-md text-xs font-semibold cursor-pointer ${
                                toolMode === -1
                                    ? "bg-[#1E40AF] text-white"
                                    : "text-[#57554E] hover:text-[#161614]"
                            }`}
                        >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Empty</span>
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={handleCheck}
                        className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg border border-[#E6E3DB] bg-white text-xs font-semibold text-[#161614] hover:bg-[#FAF9F6] cursor-pointer"
                    >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Check</span>
                    </button>

                    <button
                        type="button"
                        onClick={session.resetSession}
                        className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg border border-[#E6E3DB] bg-white text-xs font-semibold text-[#57554E] hover:text-[#161614] cursor-pointer"
                    >
                        <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t("ui.reset", "Reset")}</span>
                    </button>
                </div>
            }
        >
            <div className="flex flex-col items-center overflow-x-auto py-2">
                <div
                    role="grid"
                    aria-label={`${puzzle.size} by ${puzzle.size} Nonogram board`}
                    className="inline-block bg-white p-3 sm:p-4 rounded-2xl border border-[#E6E3DB] shadow-xs select-none"
                    onContextMenu={(e) => e.preventDefault()}
                >
                    {/* Column Clues Header */}
                    <div className="flex items-end">
                        <div className="w-20 sm:w-24 shrink-0" />
                        <div
                            className="grid gap-1"
                            style={{
                                gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
                            }}
                        >
                            {puzzle.colClues.map((clueList, c) => (
                                <div
                                    key={c}
                                    className={`${cellSizeClass} !h-auto min-h-[44px] flex flex-col items-center justify-end pb-1 font-mono font-bold text-[#161614] leading-tight`}
                                >
                                    {clueList.map((num, idx) => (
                                        <span key={idx}>{num}</span>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Rows */}
                    <div className="space-y-1">
                        {grid.map((row, r) => (
                            <div key={r} className="flex items-center">
                                {/* Row Clue */}
                                <div className="w-20 sm:w-24 shrink-0 pr-2.5 flex items-center justify-end gap-1.5 font-mono text-xs sm:text-sm font-bold text-[#161614] tabular-nums">
                                    {puzzle.rowClues[r].map((num, idx) => (
                                        <span key={idx}>{num}</span>
                                    ))}
                                </div>

                                <div
                                    className="grid gap-1"
                                    style={{
                                        gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
                                    }}
                                >
                                    {row.map((cell, c) => {
                                        const isErr = errorCells.has(`${r},${c}`);
                                        const labelState =
                                            cell === 1
                                                ? "filled"
                                                : cell === -1
                                                  ? "marked empty"
                                                  : "blank";
                                        return (
                                            <button
                                                key={`${r}-${c}`}
                                                type="button"
                                                aria-label={`Row ${r + 1} Column ${c + 1}, ${labelState}`}
                                                onPointerDown={(e) => {
                                                    if (e.button === 2) {
                                                        handleCellClick(r, c, -1);
                                                        return;
                                                    }
                                                    setIsDragging(true);
                                                    handleCellClick(r, c);
                                                }}
                                                onPointerEnter={() => {
                                                    if (isDragging) {
                                                        applyCellValue(r, c, toolMode);
                                                    }
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === " " || e.key === "Enter") {
                                                        e.preventDefault();
                                                        handleCellClick(r, c, 1);
                                                    } else if (e.key.toLowerCase() === "x") {
                                                        e.preventDefault();
                                                        handleCellClick(r, c, -1);
                                                    }
                                                }}
                                                className={`${cellSizeClass} rounded-md border flex items-center justify-center font-mono transition-colors cursor-pointer touch-manipulation ${
                                                    isErr
                                                        ? "bg-rose-600 border-rose-700 text-white"
                                                        : cell === 1
                                                          ? "bg-[#161614] border-[#161614] text-white"
                                                          : cell === -1
                                                            ? "bg-[#F3F1EB] border-[#D8D4C9] text-[#57554E]"
                                                            : "bg-white border-[#CBD5E1] hover:border-[#1E40AF]"
                                                }`}
                                            >
                                                {cell === -1 && (
                                                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                                                )}
                                                {cell === 1 && isErr && (
                                                    <span aria-hidden="true">!</span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </PuzzleWorkspace>
    );
}
