import { createRng, getLevelSeed } from "@/lib/puzzles/core";

export type NonogramCell = -1 | 0 | 1; // -1 = marked empty, 0 = unknown, 1 = filled

export interface NonogramPuzzle {
    size: number;
    rowClues: number[][];
    colClues: number[][];
    solution: number[][]; // 0 or 1
    logicOnly: boolean;
}

export interface NonogramHint {
    row: number;
    col: number;
    value: 1 | -1;
    explanation: string;
}

export function extractLineClues(line: number[]): number[] {
    const runs: number[] = [];
    let current = 0;
    for (const cell of line) {
        if (cell === 1) {
            current++;
        } else if (current > 0) {
            runs.push(current);
            current = 0;
        }
    }
    if (current > 0) runs.push(current);
    return runs.length > 0 ? runs : [0];
}

export function deriveNonogramClues(solution: number[][]): {
    rowClues: number[][];
    colClues: number[][];
} {
    const size = solution.length;
    const rowClues = solution.map((row) => extractLineClues(row));
    const colClues: number[][] = [];
    for (let c = 0; c < size; c++) {
        const col = Array.from({ length: size }, (_, r) => solution[r][c]);
        colClues.push(extractLineClues(col));
    }
    return { rowClues, colClues };
}

/**
 * Generates all valid binary line completions matching `clues` consistent
 * with fixed cells (`1` = must fill, `-1` = must be empty, `0` = free).
 */
function generateValidLineAssignments(
    clues: number[],
    current: NonogramCell[],
    length: number
): number[][] {
    const cleanClues = clues.length === 1 && clues[0] === 0 ? [] : clues;
    if (cleanClues.length === 0) {
        for (let i = 0; i < length; i++) {
            if (current[i] === 1) return [];
        }
        return [new Array<number>(length).fill(0)];
    }

    const results: number[][] = [];
    const suffixMin: number[] = new Array(cleanClues.length).fill(0);
    for (let i = cleanClues.length - 2; i >= 0; i--) {
        suffixMin[i] = suffixMin[i + 1] + cleanClues[i + 1] + 1;
    }

    const buf = new Array<number>(length).fill(0);

    function dfs(clueIdx: number, pos: number) {
        if (clueIdx === cleanClues.length) {
            for (let i = pos; i < length; i++) {
                if (current[i] === 1) return;
                buf[i] = 0;
            }
            results.push([...buf]);
            return;
        }

        const runLen = cleanClues[clueIdx];
        const maxStart = length - suffixMin[clueIdx] - runLen;

        for (let start = pos; start <= maxStart; start++) {
            // Check zeros before run
            let ok = true;
            for (let z = pos; z < start; z++) {
                if (current[z] === 1) {
                    ok = false;
                    break;
                }
                buf[z] = 0;
            }
            if (!ok) break; // cannot place anything further right once a required 1 is skipped

            // Check run itself
            for (let k = start; k < start + runLen; k++) {
                if (current[k] === -1) {
                    ok = false;
                    break;
                }
                buf[k] = 1;
            }
            if (!ok) continue;

            // Mandatory gap after run if not last clue
            const nextPos = start + runLen;
            if (clueIdx < cleanClues.length - 1) {
                if (nextPos >= length || current[nextPos] === 1) continue;
                buf[nextPos] = 0;
                dfs(clueIdx + 1, nextPos + 1);
            } else {
                dfs(clueIdx + 1, nextPos);
            }
        }
    }

    dfs(0, 0);
    return results;
}

/**
 * Propagates line intersections for rows and columns until a fixed point.
 * Returns `{ contradiction, solved, grid }`.
 */
export function propagateNonogram(
    rowClues: number[][],
    colClues: number[][],
    initial?: NonogramCell[][]
): { contradiction: boolean; solved: boolean; grid: NonogramCell[][] } {
    const size = rowClues.length;
    const grid: NonogramCell[][] = initial
        ? initial.map((r) => [...r])
        : Array.from({ length: size }, () => new Array<NonogramCell>(size).fill(0));

    let changed = true;
    while (changed) {
        changed = false;

        for (let r = 0; r < size; r++) {
            const valid = generateValidLineAssignments(rowClues[r], grid[r], size);
            if (valid.length === 0) {
                return { contradiction: true, solved: false, grid };
            }
            for (let c = 0; c < size; c++) {
                if (grid[r][c] !== 0) continue;
                const first = valid[0][c];
                if (valid.every((v) => v[c] === first)) {
                    grid[r][c] = first === 1 ? 1 : -1;
                    changed = true;
                }
            }
        }

        for (let c = 0; c < size; c++) {
            const colLine = Array.from({ length: size }, (_, r) => grid[r][c]);
            const valid = generateValidLineAssignments(colClues[c], colLine, size);
            if (valid.length === 0) {
                return { contradiction: true, solved: false, grid };
            }
            for (let r = 0; r < size; r++) {
                if (grid[r][c] !== 0) continue;
                const first = valid[0][r];
                if (valid.every((v) => v[r] === first)) {
                    grid[r][c] = first === 1 ? 1 : -1;
                    changed = true;
                }
            }
        }
    }

    const solved = grid.every((r) => r.every((v) => v !== 0));
    return { contradiction: false, solved, grid };
}

/**
 * Independent uniqueness counter capped at `maxCount` (default 2).
 */
export function countNonogramSolutions(
    rowClues: number[][],
    colClues: number[][],
    maxCount = 2
): { count: number; logicOnly: boolean } {
    let solutions = 0;
    const prop = propagateNonogram(rowClues, colClues);
    if (prop.contradiction) return { count: 0, logicOnly: false };
    if (prop.solved) return { count: 1, logicOnly: true };

    const size = rowClues.length;

    function search(grid: NonogramCell[][]) {
        if (solutions >= maxCount) return;

        let targetR = -1;
        let targetC = -1;
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (grid[r][c] === 0) {
                    targetR = r;
                    targetC = c;
                    break;
                }
            }
            if (targetR !== -1) break;
        }

        if (targetR === -1) {
            solutions++;
            return;
        }

        for (const candidate of [1, -1] as const) {
            if (solutions >= maxCount) return;
            const nextGrid = grid.map((r) => [...r]);
            nextGrid[targetR][targetC] = candidate;
            const stepped = propagateNonogram(rowClues, colClues, nextGrid);
            if (stepped.contradiction) continue;
            if (stepped.solved) {
                solutions++;
            } else {
                search(stepped.grid);
            }
        }
    }

    search(prop.grid);
    return { count: solutions, logicOnly: false };
}

export function isNonogramSolved(
    rowClues: number[][],
    colClues: number[][],
    playerGrid: NonogramCell[][]
): boolean {
    const size = rowClues.length;
    if (playerGrid.length !== size) return false;
    for (let r = 0; r < size; r++) {
        const line = playerGrid[r].map((v) => (v === 1 ? 1 : 0));
        const clues = extractLineClues(line);
        if (clues.length !== rowClues[r].length) return false;
        if (clues.some((val, idx) => val !== rowClues[r][idx])) return false;
    }
    for (let c = 0; c < size; c++) {
        const line = Array.from({ length: size }, (_, r) =>
            playerGrid[r][c] === 1 ? 1 : 0
        );
        const clues = extractLineClues(line);
        if (clues.length !== colClues[c].length) return false;
        if (clues.some((val, idx) => val !== colClues[c][idx])) return false;
    }
    return true;
}

export function findNonogramHint(
    rowClues: number[][],
    colClues: number[][],
    playerGrid: NonogramCell[][],
    solution: number[][]
): NonogramHint | null {
    const size = rowClues.length;
    // Try pure line deduction first so hints teach logic rather than random reveals
    for (let r = 0; r < size; r++) {
        const valid = generateValidLineAssignments(rowClues[r], playerGrid[r], size);
        if (valid.length === 0) continue;
        for (let c = 0; c < size; c++) {
            if (playerGrid[r][c] !== 0) continue;
            const first = valid[0][c];
            if (valid.every((v) => v[c] === first)) {
                const value: 1 | -1 = first === 1 ? 1 : -1;
                return {
                    row: r,
                    col: c,
                    value,
                    explanation: `Row ${r + 1} clue [${rowClues[r].join(", ")}] forces cell (${r + 1}, ${c + 1}) to be ${value === 1 ? "filled" : "empty"}.`,
                };
            }
        }
    }

    for (let c = 0; c < size; c++) {
        const colLine = Array.from({ length: size }, (_, r) => playerGrid[r][c]);
        const valid = generateValidLineAssignments(colClues[c], colLine, size);
        if (valid.length === 0) continue;
        for (let r = 0; r < size; r++) {
            if (playerGrid[r][c] !== 0) continue;
            const first = valid[0][r];
            if (valid.every((v) => v[r] === first)) {
                const value: 1 | -1 = first === 1 ? 1 : -1;
                return {
                    row: r,
                    col: c,
                    value,
                    explanation: `Column ${c + 1} clue [${colClues[c].join(", ")}] forces cell (${r + 1}, ${c + 1}) to be ${value === 1 ? "filled" : "empty"}.`,
                };
            }
        }
    }

    // Fallback: reveal an unplaced cell accurately
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            const expected: 1 | -1 = solution[r][c] === 1 ? 1 : -1;
            if (playerGrid[r][c] !== expected) {
                return {
                    row: r,
                    col: c,
                    value: expected,
                    explanation: `Verified cell (${r + 1}, ${c + 1}) is ${expected === 1 ? "filled" : "empty"}.`,
                };
            }
        }
    }
    return null;
}

const VERIFIED_5X5_FALLBACK: number[][] = [
    [0, 1, 1, 1, 0],
    [1, 1, 0, 1, 1],
    [1, 1, 1, 1, 1],
    [0, 1, 1, 1, 0],
    [0, 0, 1, 0, 0],
];

const VERIFIED_10X10_FALLBACK: number[][] = [
    [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 0, 0, 0, 0, 1, 1, 0],
    [1, 1, 0, 1, 0, 0, 1, 0, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 0, 1, 1, 1, 1, 0, 0, 1],
    [0, 1, 0, 0, 0, 0, 0, 0, 1, 0],
    [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 0, 0, 1, 0, 0, 0],
    [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
];

export function generateNonogramPuzzle(
    level: number,
    isDaily: boolean,
    preferredSize?: 5 | 10
): NonogramPuzzle {
    const size: 5 | 10 =
        preferredSize ?? (isDaily || level <= 350 ? 5 : 10);
    const seed = getLevelSeed(`nonogram-${size}`, level, isDaily);
    const rng = createRng(seed);

    const maxAttempts = size === 5 ? 60 : 80;
    const density = size === 5 ? 0.58 : 0.54;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const solution: number[][] = Array.from({ length: size }, () =>
            Array.from({ length: size }, () => (rng() < density ? 1 : 0))
        );

        // Avoid trivial all-empty rows/columns
        const hasFilled = solution.some((r) => r.some((v) => v === 1));
        if (!hasFilled) continue;

        const { rowClues, colClues } = deriveNonogramClues(solution);
        const uniqueness = countNonogramSolutions(rowClues, colClues, 2);

        if (uniqueness.count === 1 && (size === 5 || uniqueness.logicOnly)) {
            return {
                size,
                rowClues,
                colClues,
                solution,
                logicOnly: uniqueness.logicOnly,
            };
        }
    }

    const fallback = size === 5 ? VERIFIED_5X5_FALLBACK : VERIFIED_10X10_FALLBACK;
    const { rowClues, colClues } = deriveNonogramClues(fallback);
    const uniqueness = countNonogramSolutions(rowClues, colClues, 2);
    return {
        size,
        rowClues,
        colClues,
        solution: fallback.map((r) => [...r]),
        logicOnly: uniqueness.logicOnly,
    };
}
