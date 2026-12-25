import { createRng, getLevelSeed, shuffleWithRng } from "@/lib/puzzles/core";

export interface KakuroClueCell {
    type: "block";
    acrossSum?: number;
    downSum?: number;
}

export interface KakuroWhiteCell {
    type: "white";
    solution: number;
}

export type KakuroCellSpec = KakuroClueCell | KakuroWhiteCell;

export interface KakuroRun {
    id: string;
    direction: "across" | "down";
    sum: number;
    cells: [number, number][];
}

export interface KakuroPuzzle {
    size: number;
    grid: KakuroCellSpec[][];
    runs: KakuroRun[];
}

export function getKakuroRunCombinations(length: number, sum: number): number[][] {
    const combos: number[][] = [];
    function dfs(startDigit: number, remainingLen: number, remainingSum: number, current: number[]) {
        if (remainingLen === 0) {
            if (remainingSum === 0) combos.push([...current]);
            return;
        }
        for (let d = startDigit; d <= 9; d++) {
            if (d > remainingSum) break;
            current.push(d);
            dfs(d + 1, remainingLen - 1, remainingSum - d, current);
            current.pop();
        }
    }
    dfs(1, length, sum, []);
    return combos;
}

function buildRunsFromShape(shape: string[]): {
    acrossRuns: { cells: [number, number][]; cluePos: [number, number] }[];
    downRuns: { cells: [number, number][]; cluePos: [number, number] }[];
} {
    const size = shape.length;
    const acrossRuns: { cells: [number, number][]; cluePos: [number, number] }[] = [];
    const downRuns: { cells: [number, number][]; cluePos: [number, number] }[] = [];

    for (let r = 0; r < size; r++) {
        let c = 0;
        while (c < size) {
            if (shape[r][c] === "." && (c === 0 || shape[r][c - 1] === "#")) {
                const cells: [number, number][] = [];
                let k = c;
                while (k < size && shape[r][k] === ".") {
                    cells.push([r, k]);
                    k++;
                }
                if (cells.length >= 2 && c > 0) {
                    acrossRuns.push({ cells, cluePos: [r, c - 1] });
                }
                c = k;
            } else {
                c++;
            }
        }
    }

    for (let c = 0; c < size; c++) {
        let r = 0;
        while (r < size) {
            if (shape[r][c] === "." && (r === 0 || shape[r - 1][c] === "#")) {
                const cells: [number, number][] = [];
                let k = r;
                while (k < size && shape[k][c] === ".") {
                    cells.push([k, c]);
                    k++;
                }
                if (cells.length >= 2 && r > 0) {
                    downRuns.push({ cells, cluePos: [r - 1, c] });
                }
                r = k;
            } else {
                r++;
            }
        }
    }

    return { acrossRuns, downRuns };
}

export function countKakuroSolutions(
    size: number,
    isWhite: boolean[][],
    runs: KakuroRun[],
    limit = 2
): number {
    const whiteCoords: [number, number][] = [];
    const cellToRuns = new Map<string, KakuroRun[]>();

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (isWhite[r][c]) {
                whiteCoords.push([r, c]);
                cellToRuns.set(`${r},${c}`, []);
            }
        }
    }
    for (const run of runs) {
        for (const [r, c] of run.cells) {
            cellToRuns.get(`${r},${c}`)?.push(run);
        }
    }

    const board: number[][] = Array.from({ length: size }, () =>
        new Array<number>(size).fill(0)
    );
    let solutions = 0;

    function isConsistent(r: number, c: number, val: number): boolean {
        const list = cellToRuns.get(`${r},${c}`) || [];
        for (const run of list) {
            let sum = val;
            let emptyCount = 0;
            for (const [rr, cc] of run.cells) {
                if (rr === r && cc === c) continue;
                const existing = board[rr][cc];
                if (existing === val) return false;
                if (existing === 0) emptyCount++;
                else sum += existing;
            }
            if (emptyCount === 0 && sum !== run.sum) return false;
            if (sum + emptyCount * 1 > run.sum) return false;
            if (sum + emptyCount * 9 < run.sum) return false;
        }
        return true;
    }

    function dfs(idx: number) {
        if (solutions >= limit) return;
        if (idx === whiteCoords.length) {
            solutions++;
            return;
        }
        const [r, c] = whiteCoords[idx];
        for (let d = 1; d <= 9; d++) {
            if (solutions >= limit) return;
            if (!isConsistent(r, c, d)) continue;
            board[r][c] = d;
            dfs(idx + 1);
            board[r][c] = 0;
        }
    }

    dfs(0);
    return solutions;
}

export function isKakuroSolved(
    puzzle: KakuroPuzzle,
    playerBoard: number[][]
): boolean {
    for (let r = 0; r < puzzle.size; r++) {
        for (let c = 0; c < puzzle.size; c++) {
            if (puzzle.grid[r][c].type === "white") {
                const v = playerBoard[r]?.[c] ?? 0;
                if (v < 1 || v > 9) return false;
            }
        }
    }

    for (const run of puzzle.runs) {
        const seen = new Set<number>();
        let sum = 0;
        for (const [r, c] of run.cells) {
            const v = playerBoard[r][c];
            if (seen.has(v)) return false;
            seen.add(v);
            sum += v;
        }
        if (sum !== run.sum) return false;
    }
    return true;
}

const TEMPLATES: string[][] = [
    [
        "#####",
        "#...#",
        "#...#",
        "#..##",
        "#####",
    ],
    [
        "######",
        "#..###",
        "#...##",
        "##...#",
        "###..#",
        "######",
    ],
    [
        "######",
        "#..#.#",
        "#....#",
        "#....#",
        "#.#..#",
        "######",
    ],
];

// Deterministic verified unique fallback (sums 3, 4, 16, 17 force unique intersections)
function buildVerifiedFallbackKakuro(): KakuroPuzzle {
    const shape = [
        "#####",
        "#..##",
        "#...#",
        "##..#",
        "#####",
    ];
    // Unique forcing digits:
    // Row 1: [1, 3] (sum 4)
    // Row 2: [2, 1, 9] (sum 12)? Let's verify:
    // Col 1: [1, 2] (sum 3 -> {1,2}), Col 2: [3, 1] (sum 4 -> {1,3}) -> (1,2)=3, (1,1)=1, (2,1)=2, (2,2)=1 -> conflict? Wait: (2,1)=2, (2,2)=1.
    // Let's put explicit solution grid and derive from buildPuzzleFromValues cleanly!
    const sol: number[][] = [
        [0, 0, 0, 0, 0],
        [0, 1, 3, 0, 0],
        [0, 2, 1, 9, 0],
        [0, 0, 4, 8, 0],
        [0, 0, 0, 0, 0],
    ];
    return assembleKakuroFromSolution(shape, sol)!;
}

function assembleKakuroFromSolution(
    shape: string[],
    sol: number[][]
): KakuroPuzzle | null {
    const size = shape.length;
    const { acrossRuns, downRuns } = buildRunsFromShape(shape);
    const grid: KakuroCellSpec[][] = Array.from({ length: size }, (_, r) =>
        Array.from({ length: size }, (_, c) =>
            shape[r][c] === "."
                ? ({ type: "white", solution: sol[r][c] } as KakuroWhiteCell)
                : ({ type: "block" } as KakuroClueCell)
        )
    );
    const runs: KakuroRun[] = [];
    const isWhite = shape.map((row) => row.split("").map((ch) => ch === "."));

    acrossRuns.forEach((ar, idx) => {
        const sum = ar.cells.reduce((acc, [r, c]) => acc + sol[r][c], 0);
        const [cr, cc] = ar.cluePos;
        (grid[cr][cc] as KakuroClueCell).acrossSum = sum;
        runs.push({ id: `a-${idx}`, direction: "across", sum, cells: ar.cells });
    });

    downRuns.forEach((dr, idx) => {
        const sum = dr.cells.reduce((acc, [r, c]) => acc + sol[r][c], 0);
        const [cr, cc] = dr.cluePos;
        (grid[cr][cc] as KakuroClueCell).downSum = sum;
        runs.push({ id: `d-${idx}`, direction: "down", sum, cells: dr.cells });
    });

    if (countKakuroSolutions(size, isWhite, runs, 2) !== 1) {
        return null;
    }

    return { size, grid, runs };
}

export function generateKakuroPuzzle(
    level: number,
    isDaily: boolean
): KakuroPuzzle {
    const seed = getLevelSeed("kakuro", level, isDaily);
    const rng = createRng(seed);
    const shape = TEMPLATES[(isDaily ? 0 : level - 1) % TEMPLATES.length];
    const size = shape.length;
    const { acrossRuns, downRuns } = buildRunsFromShape(shape);

    // Pre-build lookup of runs per cell to enforce no-repeat during generation
    const whiteCells: [number, number][] = [];
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (shape[r][c] === ".") whiteCells.push([r, c]);
        }
    }

    for (let attempt = 0; attempt < 90; attempt++) {
        const sol: number[][] = Array.from({ length: size }, () =>
            new Array<number>(size).fill(0)
        );
        // Assign biased low/high extreme digits more often (which create unique Kakuro sums!)
        const weightedDigits = [1, 1, 2, 2, 3, 4, 7, 8, 8, 9, 9, 5, 6];
        let validFill = true;

        for (const [r, c] of whiteCells) {
            const cands = shuffleWithRng(
                Array.from(new Set(weightedDigits)),
                rng
            ).filter((d) => {
                // Check across run conflict
                for (const ar of acrossRuns) {
                    if (ar.cells.some(([rr, cc]) => rr === r && cc === c)) {
                        if (ar.cells.some(([rr, cc]) => sol[rr][cc] === d)) return false;
                    }
                }
                // Check down run conflict
                for (const dr of downRuns) {
                    if (dr.cells.some(([rr, cc]) => rr === r && cc === c)) {
                        if (dr.cells.some(([rr, cc]) => sol[rr][cc] === d)) return false;
                    }
                }
                return true;
            });

            if (cands.length === 0) {
                validFill = false;
                break;
            }
            // Prefer extreme values (1,2,8,9) to force unique sum combinations
            const extreme = cands.filter((d) => d <= 2 || d >= 8);
            const pickPool = extreme.length > 0 && rng() < 0.7 ? extreme : cands;
            sol[r][c] = pickPool[Math.floor(rng() * pickPool.length)];
        }

        if (!validFill) continue;
        const assembled = assembleKakuroFromSolution(shape, sol);
        if (assembled) return assembled;
    }

    return buildVerifiedFallbackKakuro()!;
}
