import { SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/config";

export type PlayMode = "daily" | "practice" | "untimed" | "tables";

export type GameLifecycleState =
    | "idle"
    | "ready"
    | "playing"
    | "paused"
    | "completed"
    | "abandoned"
    | "results";

export interface ToolDefinition {
    id: string;
    path: string;
    ruleVersion: number;
    scoreVersion: number;
    locales: readonly Locale[];
    modes: readonly PlayMode[];
    contentKey: string;
}

export interface Puzzle<TBoard = unknown, TClues = unknown> {
    id: string;
    gameId: string;
    ruleVersion: number;
    seed: string;
    difficulty: string;
    board: TBoard;
    clues: TClues;
    checksum: string;
}

export interface PlayState<TMove = unknown> {
    puzzleId: string;
    mode: PlayMode;
    moves: TMove[];
    elapsedMs: number;
    status: GameLifecycleState;
    hints: number;
    errors: number;
}

export interface Result {
    gameId: string;
    puzzleId: string;
    mode: PlayMode;
    ruleVersion: number;
    scoreVersion: number;
    elapsedMs: number;
    metrics: Record<string, number>;
    verified: boolean;
}

/**
 * Computes a short deterministic public checksum from puzzle identity and clues.
 * Never embeds player input or private state.
 */
export function computePuzzleChecksum(payload: string): string {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < payload.length; i++) {
        h ^= payload.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
}

export const CORE_PRODUCT_REGISTRY: readonly ToolDefinition[] = [
    {
        id: "speed-math",
        path: "/speed/math",
        ruleVersion: 2,
        scoreVersion: 2,
        locales: SUPPORTED_LOCALES,
        modes: ["daily", "practice", "tables"],
        contentKey: "math-speed",
    },
    {
        id: "typing-speed",
        path: "/speed/typing",
        ruleVersion: 2,
        scoreVersion: 2,
        locales: SUPPORTED_LOCALES,
        modes: ["practice"],
        contentKey: "typing-speed",
    },
    {
        id: "puzzle-nonogram",
        path: "/puzzles/nonogram",
        ruleVersion: 1,
        scoreVersion: 1,
        locales: ["en"],
        modes: ["daily", "practice", "untimed"],
        contentKey: "puzzle-nonogram",
    },
    {
        id: "puzzle-sudoku",
        path: "/puzzles/sudoku",
        ruleVersion: 1,
        scoreVersion: 1,
        locales: ["en"],
        modes: ["daily", "practice", "untimed"],
        contentKey: "puzzle-sudoku",
    },
    {
        id: "puzzle-word-search",
        path: "/puzzles/word-search",
        ruleVersion: 1,
        scoreVersion: 1,
        locales: SUPPORTED_LOCALES,
        modes: ["daily", "practice", "untimed"],
        contentKey: "puzzle-word-search",
    },
    {
        id: "puzzle-kakuro",
        path: "/puzzles/kakuro",
        ruleVersion: 1,
        scoreVersion: 1,
        locales: ["en"],
        modes: ["daily", "practice", "untimed"],
        contentKey: "puzzle-kakuro",
    },
    {
        id: "puzzle-hashi",
        path: "/puzzles/hashi",
        ruleVersion: 1,
        scoreVersion: 1,
        locales: ["en"],
        modes: ["daily", "practice", "untimed"],
        contentKey: "puzzle-hashi",
    },
    {
        id: "puzzle-minesweeper",
        path: "/puzzles/minesweeper",
        ruleVersion: 1,
        scoreVersion: 1,
        locales: ["en"],
        modes: ["daily", "practice", "untimed"],
        contentKey: "puzzle-minesweeper",
    },
    {
        id: "puzzle-anagram",
        path: "/puzzles/anagram",
        ruleVersion: 1,
        scoreVersion: 1,
        locales: SUPPORTED_LOCALES,
        modes: ["daily", "practice", "untimed"],
        contentKey: "puzzle-anagram",
    },
    {
        id: "puzzle-print",
        path: "/puzzles/print",
        ruleVersion: 1,
        scoreVersion: 1,
        locales: ["en"],
        modes: ["daily", "practice"],
        contentKey: "puzzle-print",
    },
    {
        id: "statistics",
        path: "/statistics",
        ruleVersion: 2,
        scoreVersion: 1,
        locales: ["en"],
        modes: ["practice"],
        contentKey: "statistics",
    },
] as const;

export function getToolRegistryEntry(idOrPath: string): ToolDefinition | undefined {
    const clean = idOrPath.trim().toLowerCase();
    return CORE_PRODUCT_REGISTRY.find(
        (entry) => entry.id === clean || entry.path === clean
    );
}
