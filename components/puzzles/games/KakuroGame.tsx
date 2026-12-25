"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Eraser, HelpCircle, Pencil } from "lucide-react";
import { PuzzleWorkspace } from "@/components/puzzles/PuzzleWorkspace";
import { playPuzzleTone } from "@/lib/puzzles/core";
import {
    generateKakuroPuzzle,
    getKakuroRunCombinations,
    isKakuroSolved,
    type KakuroRun,
} from "@/lib/puzzles/generators/kakuro";
import { usePuzzleSession } from "@/lib/puzzles/usePuzzleSession";

interface KakuroHistorySnapshot {
    board: number[][];
    notes: Record<string, number[]>;
}

export default function KakuroGame() {
    const session = usePuzzleSession("kakuro");
    const puzzle = useMemo(
        () => generateKakuroPuzzle(session.level, session.isDaily),
        [session.level, session.isDaily]
    );

    const makeEmptyBoard = useCallback(
        (n: number) =>
            Array.from({ length: n }, () => new Array<number>(n).fill(0)),
        []
    );

    const [board, setBoard] = useState<number[][]>(() => makeEmptyBoard(puzzle.size));
    const [notes, setNotes] = useState<Record<string, number[]>>({});
    const [history, setHistory] = useState<KakuroHistorySnapshot[]>([]);
    const [selected, setSelected] = useState<[number, number] | null>(null);
    const [notesMode, setNotesMode] = useState(false);
    const [assisted, setAssisted] = useState(true);
    const [statusNote, setStatusNote] = useState("");

    useEffect(() => {
        setBoard(makeEmptyBoard(puzzle.size));
        setNotes({});
        setHistory([]);
        setSelected(null);
        setStatusNote("Fill white cells with digits 1–9 so each run sums to its clue.");
    }, [puzzle, session.resetToken, makeEmptyBoard]);

    const conflicts = useMemo(() => {
        const bad = new Set<string>();
        for (const run of puzzle.runs) {
            const seen = new Map<number, [number, number][]>();
            let sum = 0;
            let complete = true;
            for (const [r, c] of run.cells) {
                const v = board[r]?.[c] ?? 0;
                if (v === 0) {
                    complete = false;
                } else {
                    sum += v;
                    const arr = seen.get(v) || [];
                    arr.push([r, c]);
                    seen.set(v, arr);
                }
            }
            for (const coords of seen.values()) {
                if (coords.length > 1) {
                    for (const [r, c] of coords) bad.add(`${r},${c}`);
                }
            }
            if ((complete && sum !== run.sum) || sum > run.sum) {
                for (const [r, c] of run.cells) {
                    if ((board[r]?.[c] ?? 0) !== 0) bad.add(`${r},${c}`);
                }
            }
        }
        return bad;
    }, [board, puzzle.runs]);

    useEffect(() => {
        if (!session.solved && isKakuroSolved(puzzle, board)) {
            session.markSolved();
        }
    }, [board, puzzle, session]);

    const selectedRuns = useMemo<{ across?: KakuroRun; down?: KakuroRun }>(() => {
        if (!selected) return {};
        const [sr, sc] = selected;
        return {
            across: puzzle.runs.find(
                (r) =>
                    r.direction === "across" &&
                    r.cells.some(([rr, cc]) => rr === sr && cc === sc)
            ),
            down: puzzle.runs.find(
                (r) =>
                    r.direction === "down" &&
                    r.cells.some(([rr, cc]) => rr === sr && cc === sc)
            ),
        };
    }, [selected, puzzle.runs]);

    const highlightedRunKeys = useMemo(() => {
        const keys = new Set<string>();
        for (const [r, c] of selectedRuns.across?.cells || []) keys.add(`${r},${c}`);
        for (const [r, c] of selectedRuns.down?.cells || []) keys.add(`${r},${c}`);
        return keys;
    }, [selectedRuns]);

    const enterDigit = useCallback(
        (digit: number) => {
            if (!selected || session.solved) return;
            const [r, c] = selected;
            if (puzzle.grid[r]?.[c]?.type !== "white") return;

            const snap: KakuroHistorySnapshot = {
                board: board.map((row) => [...row]),
                notes: Object.fromEntries(
                    Object.entries(notes).map(([k, v]) => [k, [...v]])
                ),
            };
            const key = `${r},${c}`;

            if (notesMode && digit !== 0) {
                setHistory((h) => [...h, snap]);
                setNotes((prev) => {
                    const curr = prev[key] || [];
                    const next = curr.includes(digit)
                        ? curr.filter((x) => x !== digit)
                        : [...curr, digit].sort((a, b) => a - b);
                    return { ...prev, [key]: next };
                });
                session.setMoves((m) => m + 1);
                playPuzzleTone("tap");
                return;
            }

            setHistory((h) => [...h, snap]);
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
        [board, notes, notesMode, puzzle.grid, selected, session]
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
        for (let r = 0; r < puzzle.size; r++) {
            for (let c = 0; c < puzzle.size; c++) {
                const cell = puzzle.grid[r][c];
                if (cell.type === "white" && board[r][c] !== cell.solution) {
                    session.setHintsUsed((n) => n + 1);
                    setSelected([r, c]);
                    setBoard((prev) => {
                        const next = prev.map((row) => [...row]);
                        next[r][c] = cell.solution;
                        return next;
                    });
                    setStatusNote(
                        `Placed ${cell.solution} at Row ${r + 1}, Column ${c + 1} via crossing sum combinations.`
                    );
                    playPuzzleTone("tap");
                    return;
                }
            }
        }
    };

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (!selected || session.solved) return;
            if (e.key >= "1" && e.key <= "9") enterDigit(Number(e.key));
            else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
                enterDigit(0);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [selected, session.solved, enterDigit]);

    const acrossCombos = selectedRuns.across
        ? getKakuroRunCombinations(
              selectedRuns.across.cells.length,
              selectedRuns.across.sum
          )
        : [];
    const downCombos = selectedRuns.down
        ? getKakuroRunCombinations(
              selectedRuns.down.cells.length,
              selectedRuns.down.sum
          )
        : [];

    return (
        <PuzzleWorkspace
            gameId="kakuro"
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
                    <button
                        type="button"
                        aria-pressed={notesMode}
                        onClick={() => setNotesMode((v) => !v)}
                        className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                            notesMode
                                ? "bg-[#1E40AF] text-white border-[#1E40AF]"
                                : "bg-white text-[#161614] border-[#E6E3DB]"
                        }`}
                    >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Notes {notesMode ? "ON" : "OFF"}</span>
                    </button>
                    <button
                        type="button"
                        aria-pressed={assisted}
                        onClick={() => setAssisted((v) => !v)}
                        className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                            assisted
                                ? "bg-[#161614] text-white border-[#161614]"
                                : "bg-white text-[#57554E] border-[#E6E3DB]"
                        }`}
                    >
                        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Combos</span>
                    </button>
                </div>
            }
        >
            <div className="flex flex-col items-center gap-5">
                <div
                    role="grid"
                    aria-label="Kakuro cross-sums grid"
                    className="grid border-2 border-[#161614] rounded-xl overflow-hidden bg-white shadow-xs select-none"
                    style={{
                        gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
                    }}
                >
                    {puzzle.grid.map((row, r) =>
                        row.map((cell, c) => {
                            if (cell.type === "block") {
                                const hasClues =
                                    cell.acrossSum !== undefined ||
                                    cell.downSum !== undefined;
                                const clueLabel = [
                                    cell.acrossSum !== undefined
                                        ? `Across ${cell.acrossSum}`
                                        : "",
                                    cell.downSum !== undefined
                                        ? `Down ${cell.downSum}`
                                        : "",
                                ]
                                    .filter(Boolean)
                                    .join(", ");

                                return (
                                    <div
                                        key={`${r}-${c}`}
                                        role="gridcell"
                                        aria-label={clueLabel || "Solid block"}
                                        className="w-12 h-12 sm:w-14 sm:h-14 bg-[#161614] text-[#F4F7FB] border border-[#34435D] relative overflow-hidden"
                                    >
                                        {hasClues && (
                                            <>
                                                <svg
                                                    viewBox="0 0 100 100"
                                                    className="absolute inset-0 w-full h-full pointer-events-none"
                                                    aria-hidden="true"
                                                >
                                                    <line
                                                        x1="0"
                                                        y1="0"
                                                        x2="100"
                                                        y2="100"
                                                        stroke="#475569"
                                                        strokeWidth="2"
                                                    />
                                                </svg>
                                                {cell.acrossSum !== undefined && (
                                                    <span className="absolute top-1 right-1.5 text-[11px] font-mono font-bold text-[#C5F536]">
                                                        {cell.acrossSum}
                                                    </span>
                                                )}
                                                {cell.downSum !== undefined && (
                                                    <span className="absolute bottom-1 left-1.5 text-[11px] font-mono font-bold text-[#F4F7FB]">
                                                        {cell.downSum}
                                                    </span>
                                                )}
                                            </>
                                        )}
                                    </div>
                                );
                            }

                            const key = `${r},${c}`;
                            const val = board[r]?.[c] ?? 0;
                            const isSel = selected?.[0] === r && selected?.[1] === c;
                            const isHighlight = highlightedRunKeys.has(key);
                            const isBad = conflicts.has(key);
                            const cellNotes = notes[key] || [];

                            return (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setSelected([r, c])}
                                    aria-label={`Row ${r + 1} Column ${c + 1}${
                                        val !== 0 ? `, value ${val}` : ", empty"
                                    }`}
                                    className={`w-12 h-12 sm:w-14 sm:h-14 border border-[#CBD5E1] flex items-center justify-center font-mono text-xl font-bold cursor-pointer transition-colors touch-manipulation ${
                                        isSel
                                            ? "bg-[#DBEAFE] ring-2 ring-inset ring-[#1E40AF]"
                                            : isBad
                                              ? "bg-rose-50 text-[#B42318]"
                                              : isHighlight
                                                ? "bg-[#FAF9F6]"
                                                : "bg-white text-[#161614]"
                                    }`}
                                >
                                    {val !== 0 ? (
                                        <span>{val}</span>
                                    ) : cellNotes.length > 0 ? (
                                        <span className="grid grid-cols-3 gap-0 text-[9px] text-[#57554E] p-0.5 w-full leading-none">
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

                {/* Assisted Combination Helper */}
                {assisted && (selectedRuns.across || selectedRuns.down) && (
                    <div className="w-full max-w-md bg-white border border-[#E6E3DB] rounded-xl p-3 text-xs space-y-1">
                        <div className="font-mono font-bold uppercase text-[#57554E] text-[11px]">
                            Run Combinations Helper
                        </div>
                        {selectedRuns.across && (
                            <div className="text-[#161614]">
                                <span className="font-semibold">
                                    Across ({selectedRuns.across.cells.length} cells ={" "}
                                    {selectedRuns.across.sum}):
                                </span>{" "}
                                <span className="font-mono">
                                    {acrossCombos
                                        .slice(0, 6)
                                        .map((c) => `[${c.join("+")}]`)
                                        .join(" ")}
                                </span>
                            </div>
                        )}
                        {selectedRuns.down && (
                            <div className="text-[#161614]">
                                <span className="font-semibold">
                                    Down ({selectedRuns.down.cells.length} cells ={" "}
                                    {selectedRuns.down.sum}):
                                </span>{" "}
                                <span className="font-mono">
                                    {downCombos
                                        .slice(0, 6)
                                        .map((c) => `[${c.join("+")}]`)
                                        .join(" ")}
                                </span>
                            </div>
                        )}
                    </div>
                )}

                {/* Digit Keypad */}
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 w-full max-w-md">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                        <button
                            key={d}
                            type="button"
                            onClick={() => enterDigit(d)}
                            className="min-h-[44px] rounded-xl border border-[#D8D4C9] bg-white hover:bg-[#FAF9F6] font-mono font-bold text-base text-[#161614] cursor-pointer touch-manipulation"
                        >
                            {d}
                        </button>
                    ))}
                    <button
                        type="button"
                        aria-label="Clear cell"
                        onClick={() => enterDigit(0)}
                        className="min-h-[44px] rounded-xl border border-[#D8D4C9] bg-[#FAF9F6] flex items-center justify-center text-[#57554E] cursor-pointer touch-manipulation"
                    >
                        <Eraser className="w-4 h-4" aria-hidden="true" />
                    </button>
                </div>
            </div>
        </PuzzleWorkspace>
    );
}
