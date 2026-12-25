"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Bomb, Flag, ShieldCheck } from "lucide-react";
import { PuzzleWorkspace } from "@/components/puzzles/PuzzleWorkspace";
import { playPuzzleTone } from "@/lib/puzzles/core";
import {
    MINESWEEPER_PRESETS,
    floodRevealCells,
    generateMinesweeperBoard,
    isMinesweeperWon,
    type MinesweeperDifficulty,
} from "@/lib/puzzles/generators/minesweeper";
import { usePuzzleSession } from "@/lib/puzzles/usePuzzleSession";

export default function MinesweeperGame() {
    const session = usePuzzleSession("minesweeper");
    const [difficulty, setDifficulty] = useState<MinesweeperDifficulty>("easy");
    const [noGuess, setNoGuess] = useState<boolean>(true);
    const [actionMode, setActionMode] = useState<"reveal" | "flag">("reveal");

    const board = useMemo(
        () =>
            generateMinesweeperBoard({
                level: session.level,
                isDaily: session.isDaily,
                difficulty,
                noGuess,
            }),
        [session.level, session.isDaily, difficulty, noGuess]
    );

    const makeFalseGrid = useCallback(
        (r: number, c: number) =>
            Array.from({ length: r }, () => new Array<boolean>(c).fill(false)),
        []
    );

    const [revealed, setRevealed] = useState<boolean[][]>(() =>
        makeFalseGrid(board.rows, board.cols)
    );
    const [flagged, setFlagged] = useState<boolean[][]>(() =>
        makeFalseGrid(board.rows, board.cols)
    );
    const [lost, setLost] = useState(false);
    const [started, setStarted] = useState(false);
    const [statusNote, setStatusNote] = useState("");

    useEffect(() => {
        setRevealed(makeFalseGrid(board.rows, board.cols));
        setFlagged(makeFalseGrid(board.rows, board.cols));
        setLost(false);
        setStarted(false);
        setStatusNote(
            board.noGuessVerified
                ? "Verified No-Guess board. Tap highlighted center cell or any square to begin."
                : "Reveal safe cells using adjacent mine counts."
        );
    }, [board, session.resetToken, makeFalseGrid]);

    const flagsUsed = useMemo(
        () =>
            flagged.reduce(
                (acc, row) => acc + row.filter(Boolean).length,
                0
            ),
        [flagged]
    );

    useEffect(() => {
        if (!session.solved && !lost && isMinesweeperWon(board.mines, revealed)) {
            session.markSolved();
        }
    }, [board.mines, lost, revealed, session]);

    const revealCell = useCallback(
        (r: number, c: number) => {
            if (session.solved || lost || flagged[r][c] || revealed[r][c]) return;
            setStarted(true);
            session.setMoves((m) => m + 1);

            if (board.mines[r][c]) {
                // Reveal all mines on loss cleanly
                setRevealed((prev) =>
                    prev.map((row, rr) =>
                        row.map((val, cc) => (board.mines[rr][cc] ? true : val))
                    )
                );
                setLost(true);
                setStatusNote("Hit a mine. Press Reset or New Puzzle to try again.");
                playPuzzleTone("tap");
                return;
            }

            setRevealed((prev) =>
                floodRevealCells(board.counts, prev, flagged, r, c)
            );
            playPuzzleTone("tap");
        },
        [board.counts, board.mines, flagged, lost, revealed, session]
    );

    const toggleFlag = useCallback(
        (r: number, c: number) => {
            if (session.solved || lost || revealed[r][c]) return;
            setFlagged((prev) => {
                const next = prev.map((row) => [...row]);
                next[r][c] = !next[r][c];
                return next;
            });
            session.setMoves((m) => m + 1);
            playPuzzleTone("tap");
        },
        [lost, revealed, session]
    );

    const handleHint = () => {
        if (session.solved || lost) return;
        for (let r = 0; r < board.rows; r++) {
            for (let c = 0; c < board.cols; c++) {
                if (!board.mines[r][c] && !revealed[r][c]) {
                    session.setHintsUsed((n) => n + 1);
                    revealCell(r, c);
                    setStatusNote(`Revealed verified safe cell (${r + 1}, ${c + 1}).`);
                    return;
                }
            }
        }
    };

    const countTextColor = (n: number) => {
        if (n === 1) return "text-blue-700";
        if (n === 2) return "text-emerald-700";
        if (n === 3) return "text-rose-700";
        if (n === 4) return "text-indigo-900";
        return "text-amber-800";
    };

    return (
        <PuzzleWorkspace
            gameId="minesweeper"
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
                <div className="flex flex-wrap items-center gap-1.5">
                    <div
                        className="inline-flex rounded-lg border border-[#E6E3DB] bg-[#FAF9F6] p-0.5"
                        role="group"
                        aria-label="Board size"
                    >
                        {(["easy", "medium", "hard"] as MinesweeperDifficulty[]).map(
                            (d) => (
                                <button
                                    key={d}
                                    type="button"
                                    onClick={() => setDifficulty(d)}
                                    className={`min-h-[36px] px-2.5 rounded-md text-xs font-mono font-semibold cursor-pointer ${
                                        difficulty === d
                                            ? "bg-[#161614] text-white"
                                            : "text-[#57554E]"
                                    }`}
                                >
                                    {MINESWEEPER_PRESETS[d].rows}×
                                    {MINESWEEPER_PRESETS[d].cols}
                                </button>
                            )
                        )}
                    </div>

                    <button
                        type="button"
                        aria-pressed={noGuess}
                        onClick={() => setNoGuess((v) => !v)}
                        className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                            noGuess
                                ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                                : "bg-white border-[#E6E3DB] text-[#57554E]"
                        }`}
                    >
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{noGuess ? "No-Guess" : "Classic"}</span>
                    </button>

                    <div
                        className="inline-flex rounded-lg border border-[#E6E3DB] bg-[#FAF9F6] p-0.5"
                        role="group"
                        aria-label="Touch action mode"
                    >
                        <button
                            type="button"
                            onClick={() => setActionMode("reveal")}
                            aria-pressed={actionMode === "reveal"}
                            className={`min-h-[36px] px-2.5 rounded-md text-xs font-semibold cursor-pointer ${
                                actionMode === "reveal"
                                    ? "bg-[#1E40AF] text-white"
                                    : "text-[#57554E]"
                            }`}
                        >
                            Reveal
                        </button>
                        <button
                            type="button"
                            onClick={() => setActionMode("flag")}
                            aria-pressed={actionMode === "flag"}
                            className={`inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-md text-xs font-semibold cursor-pointer ${
                                actionMode === "flag"
                                    ? "bg-[#1E40AF] text-white"
                                    : "text-[#57554E]"
                            }`}
                        >
                            <Flag className="w-3 h-3" aria-hidden="true" />
                            <span>Flag</span>
                        </button>
                    </div>
                </div>
            }
        >
            <div className="flex flex-col items-center gap-4">
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono font-semibold text-[#161614]">
                    <span>
                        Mines: {board.mineCount} · Flags Used: {flagsUsed}
                    </span>
                    {lost && (
                        <span className="text-[#B42318] font-bold">
                            Mine triggered — Reset to replay
                        </span>
                    )}
                </div>

                <div className="overflow-x-auto max-w-full">
                    <div
                        role="grid"
                        aria-label="Minesweeper grid"
                        onContextMenu={(e) => e.preventDefault()}
                        className="grid gap-1 bg-[#E6E3DB] p-2 rounded-xl border border-[#CBD5E1] select-none"
                        style={{
                            gridTemplateColumns: `repeat(${board.cols}, minmax(0, 1fr))`,
                        }}
                    >
                        {board.counts.map((row, r) =>
                            row.map((count, c) => {
                                const isRev = revealed[r]?.[c];
                                const isFlg = flagged[r]?.[c];
                                const isMine = board.mines[r][c];
                                const isSafeHint =
                                    !started &&
                                    board.startCell[0] === r &&
                                    board.startCell[1] === c;
                                const cellSize =
                                    board.cols <= 9
                                        ? "w-9 h-9 sm:w-10 sm:h-10 text-sm"
                                        : board.cols <= 12
                                          ? "w-7 h-7 sm:w-8 sm:h-8 text-xs"
                                          : "w-6 h-6 sm:w-7 sm:h-7 text-[11px]";

                                return (
                                    <button
                                        key={`${r}-${c}`}
                                        type="button"
                                        aria-label={`Row ${r + 1} Column ${c + 1}, ${
                                            isRev
                                                ? isMine
                                                    ? "mine"
                                                    : `${count} adjacent mines`
                                                : isFlg
                                                  ? "flagged"
                                                  : "hidden"
                                        }`}
                                        onClick={() =>
                                            actionMode === "flag"
                                                ? toggleFlag(r, c)
                                                : revealCell(r, c)
                                        }
                                        onContextMenu={(e) => {
                                            e.preventDefault();
                                            toggleFlag(r, c);
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key.toLowerCase() === "f") {
                                                e.preventDefault();
                                                toggleFlag(r, c);
                                            }
                                        }}
                                        className={`${cellSize} rounded-md font-mono font-bold flex items-center justify-center transition-colors cursor-pointer touch-manipulation ${
                                            isRev
                                                ? isMine
                                                    ? "bg-rose-600 text-white"
                                                    : "bg-white text-[#161614]"
                                                : isSafeHint
                                                  ? "bg-emerald-100 border-2 border-emerald-600 text-emerald-900"
                                                  : isFlg
                                                    ? "bg-amber-100 border border-amber-400 text-amber-900"
                                                    : "bg-[#FAF9F6] border border-[#CBD5E1] hover:bg-[#F3F1EB]"
                                        }`}
                                    >
                                        {isRev ? (
                                            isMine ? (
                                                <Bomb className="w-4 h-4" aria-hidden="true" />
                                            ) : count > 0 ? (
                                                <span className={countTextColor(count)}>
                                                    {count}
                                                </span>
                                            ) : null
                                        ) : isFlg ? (
                                            <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                                        ) : isSafeHint ? (
                                            <span className="text-[10px]">★</span>
                                        ) : null}
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </PuzzleWorkspace>
    );
}
