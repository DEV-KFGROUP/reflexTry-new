import { createRng, getLevelSeed, shuffleWithRng } from "@/lib/puzzles/core";

export type MinesweeperDifficulty = "easy" | "medium" | "hard";

export interface MinesweeperBoard {
    rows: number;
    cols: number;
    mineCount: number;
    mines: boolean[][];
    counts: number[][]; // -1 for mine, 0..8 for adjacent mines
    startCell: [number, number];
    noGuessVerified: boolean;
}

export const MINESWEEPER_PRESETS: Record<
    MinesweeperDifficulty,
    { rows: number; cols: number; mines: number; label: string }
> = {
    easy: { rows: 9, cols: 9, mines: 10, label: "9×9 · 10 Mines" },
    medium: { rows: 12, cols: 12, mines: 22, label: "12×12 · 22 Mines" },
    hard: { rows: 16, cols: 16, mines: 40, label: "16×16 · 40 Mines" },
};

export function getNeighbors(
    r: number,
    c: number,
    rows: number,
    cols: number
): [number, number][] {
    const res: [number, number][] = [];
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                res.push([nr, nc]);
            }
        }
    }
    return res;
}

export function computeAdjacentCounts(mines: boolean[][]): number[][] {
    const rows = mines.length;
    const cols = mines[0].length;
    return mines.map((row, r) =>
        row.map((isMine, c) => {
            if (isMine) return -1;
            let count = 0;
            for (const [nr, nc] of getNeighbors(r, c, rows, cols)) {
                if (mines[nr][nc]) count++;
            }
            return count;
        })
    );
}

export function floodRevealCells(
    counts: number[][],
    revealed: boolean[][],
    flagged: boolean[][],
    startR: number,
    startC: number
): boolean[][] {
    const rows = counts.length;
    const cols = counts[0].length;
    const next = revealed.map((r) => [...r]);
    if (flagged[startR][startC] || next[startR][startC]) return next;

    const queue: [number, number][] = [[startR, startC]];
    while (queue.length > 0) {
        const [r, c] = queue.shift()!;
        if (next[r][c] || flagged[r][c]) continue;
        next[r][c] = true;
        if (counts[r][c] === 0) {
            for (const [nr, nc] of getNeighbors(r, c, rows, cols)) {
                if (!next[nr][nc] && !flagged[nr][nc]) {
                    queue.push([nr, nc]);
                }
            }
        }
    }
    return next;
}

export function isMinesweeperWon(
    mines: boolean[][],
    revealed: boolean[][]
): boolean {
    const rows = mines.length;
    const cols = mines[0].length;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (!mines[r][c] && !revealed[r][c]) return false;
        }
    }
    return true;
}

/**
 * Constraint-propagation inference solver verifying whether a board can be cleared
 * purely from the designated safe start cell with zero blind guessing.
 */
export function verifyMinesweeperNoGuess(
    mines: boolean[][],
    counts: number[][],
    startR: number,
    startC: number
): boolean {
    const rows = mines.length;
    const cols = mines[0].length;
    if (mines[startR][startC]) return false;

    const knownFlagged = Array.from({ length: rows }, () =>
        new Array<boolean>(cols).fill(false)
    );
    let knownRevealed = floodRevealCells(
        counts,
        Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false)),
        knownFlagged,
        startR,
        startC
    );

    let progress = true;
    while (progress) {
        progress = false;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (!knownRevealed[r][c] || counts[r][c] <= 0) continue;
                const nbrs = getNeighbors(r, c, rows, cols);
                let flagCount = 0;
                const unknown: [number, number][] = [];
                for (const [nr, nc] of nbrs) {
                    if (knownFlagged[nr][nc]) flagCount++;
                    else if (!knownRevealed[nr][nc]) unknown.push([nr, nc]);
                }

                if (unknown.length === 0) continue;

                // All unknown neighbors must be mines
                if (flagCount + unknown.length === counts[r][c]) {
                    for (const [nr, nc] of unknown) {
                        knownFlagged[nr][nc] = true;
                    }
                    progress = true;
                } else if (flagCount === counts[r][c]) {
                    // All remaining unknown neighbors are guaranteed safe
                    for (const [nr, nc] of unknown) {
                        knownRevealed = floodRevealCells(
                            counts,
                            knownRevealed,
                            knownFlagged,
                            nr,
                            nc
                        );
                    }
                    progress = true;
                }
            }
        }
    }

    return isMinesweeperWon(mines, knownRevealed);
}

export function generateMinesweeperBoard({
    level,
    isDaily,
    difficulty = "easy",
    noGuess = false,
    safeStart,
}: {
    level: number;
    isDaily: boolean;
    difficulty?: MinesweeperDifficulty;
    noGuess?: boolean;
    safeStart?: [number, number];
}): MinesweeperBoard {
    const preset = MINESWEEPER_PRESETS[difficulty];
    const startCell: [number, number] = safeStart ?? [
        Math.floor(preset.rows / 2),
        Math.floor(preset.cols / 2),
    ];

    const seed = getLevelSeed(`minesweeper:${difficulty}:${noGuess ? "ng" : "std"}`, level, isDaily);
    const rng = createRng(seed);

    const safeZone = new Set<string>([
        `${startCell[0]},${startCell[1]}`,
        ...getNeighbors(startCell[0], startCell[1], preset.rows, preset.cols).map(
            ([r, c]) => `${r},${c}`
        ),
    ]);

    const allEligible: [number, number][] = [];
    for (let r = 0; r < preset.rows; r++) {
        for (let c = 0; c < preset.cols; c++) {
            if (!safeZone.has(`${r},${c}`)) {
                allEligible.push([r, c]);
            }
        }
    }

    const attempts = noGuess ? 65 : 1;
    let lastBoard: MinesweeperBoard | null = null;

    for (let i = 0; i < attempts; i++) {
        const picked = shuffleWithRng(allEligible, rng).slice(0, preset.mines);
        const mines = Array.from({ length: preset.rows }, () =>
            new Array<boolean>(preset.cols).fill(false)
        );
        for (const [r, c] of picked) mines[r][c] = true;

        const counts = computeAdjacentCounts(mines);
        const okNoGuess = noGuess
            ? verifyMinesweeperNoGuess(mines, counts, startCell[0], startCell[1])
            : false;

        lastBoard = {
            rows: preset.rows,
            cols: preset.cols,
            mineCount: preset.mines,
            mines,
            counts,
            startCell,
            noGuessVerified: okNoGuess,
        };

        if (!noGuess || okNoGuess) {
            return lastBoard;
        }
    }

    return lastBoard!;
}
