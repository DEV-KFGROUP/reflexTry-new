"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import { PuzzleWorkspace } from "@/components/puzzles/PuzzleWorkspace";
import { playPuzzleTone } from "@/lib/puzzles/core";
import {
    edgesCross,
    generateHashiPuzzle,
    isHashiConnected,
    isHashiSolved,
} from "@/lib/puzzles/generators/hashi";
import { usePuzzleSession } from "@/lib/puzzles/usePuzzleSession";

export default function HashiGame() {
    const session = usePuzzleSession("hashi");
    const puzzle = useMemo(
        () => generateHashiPuzzle(session.level, session.isDaily),
        [session.level, session.isDaily]
    );

    const [edges, setEdges] = useState<Record<string, 0 | 1 | 2>>({});
    const [history, setHistory] = useState<Record<string, 0 | 1 | 2>[]>([]);
    const [selectedIslandId, setSelectedIslandId] = useState<number | null>(null);
    const [statusNote, setStatusNote] = useState("");

    useEffect(() => {
        setEdges({});
        setHistory([]);
        setSelectedIslandId(null);
        setStatusNote(
            "Select an island, then tap a highlighted neighbor to cycle 0, 1, or 2 bridges."
        );
    }, [puzzle, session.resetToken]);

    const islandCounts = useMemo(() => {
        const counts = new Map<number, number>();
        for (const isl of puzzle.islands) counts.set(isl.id, 0);
        for (const ce of puzzle.candidateEdges) {
            const w = edges[ce.key] ?? 0;
            if (w > 0) {
                counts.set(ce.a, (counts.get(ce.a) ?? 0) + w);
                counts.set(ce.b, (counts.get(ce.b) ?? 0) + w);
            }
        }
        return counts;
    }, [edges, puzzle]);

    useEffect(() => {
        if (!session.solved && isHashiSolved(puzzle, edges)) {
            session.markSolved();
        }
    }, [edges, puzzle, session]);

    const neighborEdgesForSelected = useMemo(() => {
        if (selectedIslandId === null) return new Set<number>();
        const neighbors = new Set<number>();
        for (const ce of puzzle.candidateEdges) {
            if (ce.a === selectedIslandId) neighbors.add(ce.b);
            else if (ce.b === selectedIslandId) neighbors.add(ce.a);
        }
        return neighbors;
    }, [selectedIslandId, puzzle.candidateEdges]);

    const toggleBridge = (idA: number, idB: number) => {
        if (session.solved) return;
        const a = Math.min(idA, idB);
        const b = Math.max(idA, idB);
        const candidate = puzzle.candidateEdges.find((e) => e.a === a && e.b === b);
        if (!candidate) return;

        const currentW = edges[candidate.key] ?? 0;
        const nextW: 0 | 1 | 2 = currentW === 0 ? 1 : currentW === 1 ? 2 : 0;

        if (nextW > 0) {
            const crosses = puzzle.candidateEdges.some(
                (other) =>
                    other.key !== candidate.key &&
                    (edges[other.key] ?? 0) > 0 &&
                    edgesCross(candidate, other, puzzle.islands)
            );
            if (crosses) {
                setStatusNote("Cannot place a bridge crossing an existing bridge.");
                playPuzzleTone("tap");
                return;
            }
        }

        setHistory((h) => [...h, { ...edges }]);
        setEdges((prev) => ({ ...prev, [candidate.key]: nextW }));
        session.setMoves((m) => m + 1);
        setStatusNote(
            nextW === 0
                ? "Removed bridge."
                : `Placed ${nextW === 2 ? "double" : "single"} bridge.`
        );
        playPuzzleTone("tap");
    };

    const handleIslandTap = (id: number) => {
        if (session.solved) return;
        if (selectedIslandId === null) {
            setSelectedIslandId(id);
            return;
        }
        if (selectedIslandId === id) {
            setSelectedIslandId(null);
            return;
        }
        if (neighborEdgesForSelected.has(id)) {
            toggleBridge(selectedIslandId, id);
            return;
        }
        setSelectedIslandId(id);
    };

    const handleUndo = () => {
        if (history.length === 0 || session.solved) return;
        const prev = history[history.length - 1];
        setHistory((h) => h.slice(0, -1));
        setEdges(prev);
        playPuzzleTone("tap");
    };

    const handleHint = () => {
        if (session.solved) return;
        for (const ce of puzzle.candidateEdges) {
            const expected = puzzle.solution[ce.key] ?? 0;
            const current = edges[ce.key] ?? 0;
            if (current !== expected) {
                session.setHintsUsed((n) => n + 1);
                setHistory((h) => [...h, { ...edges }]);
                setEdges((prev) => ({ ...prev, [ce.key]: expected }));
                setStatusNote(
                    `Adjusted bridge between islands (${puzzle.islands[ce.a].r + 1},${puzzle.islands[ce.a].c + 1}) and (${puzzle.islands[ce.b].r + 1},${puzzle.islands[ce.b].c + 1}) to ${expected}.`
                );
                playPuzzleTone("tap");
                return;
            }
        }
    };

    const handleCheck = () => {
        const allDegreesOk = puzzle.islands.every(
            (isl) => (islandCounts.get(isl.id) ?? 0) === isl.degree
        );
        const connected = isHashiConnected(
            puzzle.islands,
            edges,
            puzzle.candidateEdges
        );
        if (!allDegreesOk) {
            setStatusNote("Some islands do not yet match their target bridge counts.");
        } else if (!connected) {
            setStatusNote(
                "All island counts match, but the islands are not connected into a single network yet."
            );
        } else {
            setStatusNote("All bridges verified!");
        }
    };

    const cellPx = 46;
    const padPx = 28;
    const svgDim = (puzzle.size - 1) * cellPx + padPx * 2;
    const pos = (v: number) => padPx + v * cellPx;

    return (
        <PuzzleWorkspace
            gameId="hashi"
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
                    onClick={handleCheck}
                    className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-lg border border-[#E6E3DB] bg-white text-xs font-semibold text-[#161614] hover:bg-[#FAF9F6] cursor-pointer"
                >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Check</span>
                </button>
            }
        >
            <div className="flex flex-col items-center gap-4">
                <div className="bg-white border border-[#E6E3DB] rounded-2xl p-3 sm:p-4 shadow-xs overflow-x-auto">
                    <div
                        className="relative select-none"
                        style={{ width: svgDim, height: svgDim }}
                    >
                        <svg
                            viewBox={`0 0 ${svgDim} ${svgDim}`}
                            className="w-full h-full"
                            aria-hidden="true"
                        >
                            {/* Subtle grid dots */}
                            {Array.from({ length: puzzle.size }).map((_, r) =>
                                Array.from({ length: puzzle.size }).map((__, c) => (
                                    <circle
                                        key={`${r}-${c}`}
                                        cx={pos(c)}
                                        cy={pos(r)}
                                        r="1.5"
                                        fill="#E2E8F0"
                                    />
                                ))
                            )}

                            {/* Active bridges */}
                            {puzzle.candidateEdges.map((ce) => {
                                const w = edges[ce.key] ?? 0;
                                if (w === 0) return null;
                                const A = puzzle.islands[ce.a];
                                const B = puzzle.islands[ce.b];
                                const x1 = pos(A.c);
                                const y1 = pos(A.r);
                                const x2 = pos(B.c);
                                const y2 = pos(B.r);

                                if (w === 1) {
                                    return (
                                        <line
                                            key={ce.key}
                                            x1={x1}
                                            y1={y1}
                                            x2={x2}
                                            y2={y2}
                                            stroke="#1E40AF"
                                            strokeWidth="3.5"
                                        />
                                    );
                                }
                                const offset = 4.5;
                                return ce.orientation === "h" ? (
                                    <g key={ce.key}>
                                        <line
                                            x1={x1}
                                            y1={y1 - offset}
                                            x2={x2}
                                            y2={y2 - offset}
                                            stroke="#1E40AF"
                                            strokeWidth="3"
                                        />
                                        <line
                                            x1={x1}
                                            y1={y1 + offset}
                                            x2={x2}
                                            y2={y2 + offset}
                                            stroke="#1E40AF"
                                            strokeWidth="3"
                                        />
                                    </g>
                                ) : (
                                    <g key={ce.key}>
                                        <line
                                            x1={x1 - offset}
                                            y1={y1}
                                            x2={x2 - offset}
                                            y2={y2}
                                            stroke="#1E40AF"
                                            strokeWidth="3"
                                        />
                                        <line
                                            x1={x1 + offset}
                                            y1={y1}
                                            x2={x2 + offset}
                                            y2={y2}
                                            stroke="#1E40AF"
                                            strokeWidth="3"
                                        />
                                    </g>
                                );
                            })}
                        </svg>

                        {/* Interactive Island Nodes */}
                        {puzzle.islands.map((isl) => {
                            const used = islandCounts.get(isl.id) ?? 0;
                            const exact = used === isl.degree;
                            const over = used > isl.degree;
                            const isSel = selectedIslandId === isl.id;
                            const isNeighbor = neighborEdgesForSelected.has(isl.id);

                            return (
                                <button
                                    key={isl.id}
                                    type="button"
                                    onClick={() => handleIslandTap(isl.id)}
                                    style={{
                                        left: pos(isl.c) - 21,
                                        top: pos(isl.r) - 21,
                                    }}
                                    aria-label={`Island at row ${isl.r + 1} column ${isl.c + 1}, connected ${used} of ${isl.degree} bridges`}
                                    className={`absolute w-[42px] h-[42px] rounded-full border-2 flex flex-col items-center justify-center leading-none transition-all cursor-pointer touch-manipulation ${
                                        isSel
                                            ? "bg-[#1E40AF] border-[#1E3A8A] text-white scale-105 shadow-md"
                                            : over
                                              ? "bg-rose-50 border-rose-500 text-rose-800"
                                              : exact
                                                ? "bg-emerald-50 border-emerald-600 text-emerald-900"
                                                : isNeighbor
                                                  ? "bg-blue-50 border-[#1E40AF] text-[#161614]"
                                                  : "bg-white border-[#161614] text-[#161614]"
                                    }`}
                                >
                                    <span className="font-mono font-bold text-sm">
                                        {isl.degree}
                                    </span>
                                    <span className="text-[9px] font-mono opacity-80">
                                        {used}/{isl.degree}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </PuzzleWorkspace>
    );
}
