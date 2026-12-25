"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Eraser, Pencil } from "lucide-react";
import { PuzzleWorkspace } from "@/components/puzzles/PuzzleWorkspace";
import { playPuzzleTone } from "@/lib/puzzles/core";
import {
    findNextLogicSudokuStep,
    generateSudoku9x9Puzzle,
    isSudoku9x9Solved,
} from "@/lib/puzzles/generators/sudoku9x9";
import { usePuzzleSession } from "@/lib/puzzles/usePuzzleSession";

interface SudokuSnapshot {
    board: number[][];
    notes: Record<string, number[]>;
}

export default function SudokuGame() {
    const session = usePuzzleSession("sudoku");
    const puzzle = useMemo(
        () => generateSudoku9x9Puzzle(session.level, session.isDaily),
        [session.level, session.isDaily]
    );

    const [board, setBoard] = useState<number[][]>(() => puzzle.givens.map((r) => [...r]));
    const [notes, setNotes] = useState<Record<string, number[]>>({});
    const [history, setHistory] = useState<SudokuSnapshot[]>([]);
    const [selected, setSelected] = useState<[number, number] | null>(null);
    const [notesMode, setNotesMode] = useState<boolean>(false);
    const [statusNote, setStatusNote] = useState<string>("");

    useEffect(() => {
        setBoard(puzzle.givens.map((r) => [...r]));
        setNotes({});
        setHistory([]);
        setSelected(null);
        setStatusNote(
            `${puzzle.clueCount} givens · ${puzzle.logicVerified ? "Naked/Hidden single solvable" : "Unique solution verified"}`
        );
    }, [puzzle, session.resetToken]);

    const conflicts = useMemo(() => {
        const bad = new Set<string>();
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const v = board[r]?.[c] ?? 0;
                if (v === 0) continue;
                for (let i = 0; i < 9; i++) {
                    if (i !== c && board[r][i] === v) {
                        bad.add(`${r},${c}`);
                        bad.add(`${r},${i}`);
                    }
                    if (i !== r && board[i][c] === v) {
                        bad.add(`${r},${c}`);
                        bad.add(`${i},${c}`);
                    }
                }
                const br = Math.floor(r / 3) * 3;
                const bc = Math.floor(c / 3) * 3;
                for (let dr = 0; dr < 3; dr++) {
                    for (let dc = 0; dc < 3; dc++) {
                        const nr = br + dr;
                        const nc = bc + dc;
                        if ((nr !== r || nc !== c) && board[nr][nc] === v) {
                            bad.add(`${r},${c}`);
                            bad.add(`${nr},${nc}`);
                        }
                    }
                }
            }
        }
        return bad;
    }, [board]);

    useEffect(() => {
        if (!session.solved && isSudoku9x9Solved(board)) {
            session.markSolved();
        }
    }, [board, session]);

    const enterDigit = useCallback(
        (digit: number) => {
            if (!selected || session.solved) return;
            const [r, c] = selected;
            if (puzzle.givens[r][c] !== 0) return;

            const snapshot: SudokuSnapshot = {
                board: board.map((row) => [...row]),
                notes: Object.fromEntries(
                    Object.entries(notes).map(([k, v]) => [k, [...v]])
                ),
            };
            const key = `${r},${c}`;

            if (notesMode && digit !== 0) {
                setHistory((h) => [...h, snapshot]);
                setNotes((prev) => {
                    const curr = prev[key] || [];
                    const exists = curr.includes(digit);
                    const nextNotes = exists
                        ? curr.filter((n) => n !== digit)
                        : [...curr, digit].sort((a, b) => a - b);
                    return { ...prev, [key]: nextNotes };
                });
                session.setMoves((m) => m + 1);
                playPuzzleTone("tap");
                return;
            }

            setHistory((h) => [...h, snapshot]);
            setBoard((prev) => {
                const next = prev.map((row) => [...row]);
                next[r][c] = digit;
                return next;
            });
            setNotes((prev) => {
                const next = { ...prev };
                delete next[key];
                return next;
            });
            session.setMoves((m) => m + 1);
            playPuzzleTone("tap");
        },
        [board, notes, notesMode, puzzle.givens, selected, session]
    );

    const handleUndo = () => {
        if (history.length === 0 || session.solved) return;
        const last = history[history.length - 1];
        setHistory((h) => h.slice(0, -1));
        setBoard(last.board);
        setNotes(last.notes);
        playPuzzleTone("tap");
    };

    const handleHint = () => {
        if (session.solved) return;
        const nextStep = findNextLogicSudokuStep(board);
        if (nextStep) {
            session.setHintsUsed((n) => n + 1);
            setSelected([nextStep.row, nextStep.col]);
            setStatusNote(nextStep.explanation);
            setBoard((prev) => {
                const next = prev.map((r) => [...r]);
                next[nextStep.row][nextStep.col] = nextStep.value;
                return next;
            });
            playPuzzleTone("tap");
            return;
        }

        // Fallback to verified solution cell if board has user mistakes
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (board[r][c] !== puzzle.solution[r][c]) {
                    session.setHintsUsed((n) => n + 1);
                    setSelected([r, c]);
                    setStatusNote(`Corrected Row ${r + 1}, Column ${c + 1}.`);
                    setBoard((prev) => {
                        const next = prev.map((row) => [...row]);
                        next[r][c] = puzzle.solution[r][c];
                        return next;
                    });
                    playPuzzleTone("tap");
                    return;
                }
            }
        }
    };

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (!selected || session.solved) return;
            if (e.key >= "1" && e.key <= "9") {
                enterDigit(Number(e.key));
            } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
                enterDigit(0);
            } else if (e.key.toLowerCase() === "n") {
                setNotesMode((v) => !v);
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSelected((prev) => (prev ? [Math.max(0, prev[0] - 1), prev[1]] : [0, 0]));
            } else if (e.key === "ArrowDown") {
                e.preventDefault();
                setSelected((prev) => (prev ? [Math.min(8, prev[0] + 1), prev[1]] : [0, 0]));
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                setSelected((prev) => (prev ? [prev[0], Math.max(0, prev[1] - 1)] : [0, 0]));
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                setSelected((prev) => (prev ? [prev[0], Math.min(8, prev[1] + 1)] : [0, 0]));
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [selected, session.solved, enterDigit]);

    const activeDigit = selected ? board[selected[0]][selected[1]] : 0;

    return (
        <PuzzleWorkspace
            gameId="sudoku"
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
                <button
                    type="button"
                    aria-pressed={notesMode}
                    onClick={() => setNotesMode((v) => !v)}
                    className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                        notesMode
                            ? "bg-[#1E40AF] text-white border-[#1E40AF]"
                            : "bg-white text-[#161614] border-[#E6E3DB] hover:bg-[#FAF9F6]"
                    }`}
                >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Notes {notesMode ? "ON" : "OFF"}</span>
                </button>
            }
        >
            <div className="flex flex-col items-center gap-5">
                {conflicts.size > 0 && (
                    <div
                        role="status"
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#B42318] bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5"
                    >
                        <AlertCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Duplicate digit in highlighted row, column, or 3×3 box.</span>
                    </div>
                )}

                <div
                    role="grid"
                    aria-label="9 by 9 Sudoku grid"
                    className="grid grid-cols-9 border-2 border-[#161614] rounded-xl overflow-hidden bg-white shadow-xs select-none"
                >
                    {board.map((row, r) =>
                        row.map((val, c) => {
                            const isGiven = puzzle.givens[r][c] !== 0;
                            const isSel = selected?.[0] === r && selected?.[1] === c;
                            const inSameBand =
                                selected &&
                                (selected[0] === r ||
                                    selected[1] === c ||
                                    (Math.floor(selected[0] / 3) === Math.floor(r / 3) &&
                                        Math.floor(selected[1] / 3) === Math.floor(c / 3)));
                            const sameDigit = activeDigit !== 0 && val === activeDigit;
                            const isConflict = conflicts.has(`${r},${c}`);
                            const cellNotes = notes[`${r},${c}`] || [];

                            return (
                                <button
                                    key={`${r}-${c}`}
                                    type="button"
                                    onClick={() => setSelected([r, c])}
                                    aria-label={`Row ${r + 1} Column ${c + 1}${
                                        isGiven
                                            ? `, Given ${val}`
                                            : val !== 0
                                              ? `, Value ${val}`
                                              : ", empty"
                                    }`}
                                    className={`w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center font-mono text-base sm:text-lg relative cursor-pointer transition-colors touch-manipulation border-b border-r border-[#CBD5E1] ${
                                        (c + 1) % 3 === 0 && c < 8 ? "border-r-2 border-r-[#161614]" : ""
                                    } ${
                                        (r + 1) % 3 === 0 && r < 8 ? "border-b-2 border-b-[#161614]" : ""
                                    } ${
                                        isSel
                                            ? "bg-[#DBEAFE] ring-2 ring-inset ring-[#1E40AF] z-10"
                                            : isConflict
                                              ? "bg-rose-50 text-[#B42318]"
                                              : sameDigit
                                                ? "bg-[#E0E7FF]"
                                                : inSameBand
                                                  ? "bg-[#FAF9F6]"
                                                  : "bg-white"
                                    } ${isGiven ? "font-bold text-[#161614]" : "font-semibold text-[#1E40AF]"}`}
                                >
                                    {val !== 0 ? (
                                        <span>{val}</span>
                                    ) : cellNotes.length > 0 ? (
                                        <span className="grid grid-cols-3 gap-0 text-[8px] leading-none text-[#57554E] w-full p-0.5">
                                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                                                <span key={d} className="text-center">
                                                    {cellNotes.includes(d) ? d : ""}
                                                </span>
                                            ))}
                                        </span>
                                    ) : null}
                                </button>
                            );
                        })
                    )}
                </div>

                {/* Accessible 1-9 Touch Keypad */}
                <div
                    className="grid grid-cols-5 sm:grid-cols-10 gap-2 w-full max-w-md"
                    role="group"
                    aria-label="Sudoku number pad"
                >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                        <button
                            key={digit}
                            type="button"
                            onClick={() => enterDigit(digit)}
                            className="min-h-[44px] rounded-xl border border-[#D8D4C9] bg-white hover:bg-[#FAF9F6] font-mono font-bold text-base text-[#161614] cursor-pointer touch-manipulation"
                        >
                            {digit}
                        </button>
                    ))}
                    <button
                        type="button"
                        aria-label="Erase cell"
                        onClick={() => enterDigit(0)}
                        className="min-h-[44px] rounded-xl border border-[#D8D4C9] bg-[#FAF9F6] hover:bg-[#F3F1EB] flex items-center justify-center text-[#57554E] cursor-pointer touch-manipulation"
                    >
                        <Eraser className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>
            </div>
        </PuzzleWorkspace>
    );
}
