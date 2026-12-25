import { createRng, getLevelSeed, shuffleWithRng } from "@/lib/puzzles/core";

export interface Sudoku9x9Puzzle {
    givens: number[][]; // 0 = empty, 1..9 = fixed
    solution: number[][]; // full 9x9 valid board
    clueCount: number;
    logicVerified: boolean;
}

export interface SudokuHint {
    row: number;
    col: number;
    value: number;
    explanation: string;
}

const ALL_DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function getSudoku9x9Candidates(
    board: number[][],
    row: number,
    col: number
): number[] {
    if (board[row][col] !== 0) return [];
    const used = new Set<number>();
    for (let i = 0; i < 9; i++) {
        if (board[row][i] !== 0) used.add(board[row][i]);
        if (board[i][col] !== 0) used.add(board[i][col]);
    }
    const br = Math.floor(row / 3) * 3;
    const bc = Math.floor(col / 3) * 3;
    for (let r = br; r < br + 3; r++) {
        for (let c = bc; c < bc + 3; c++) {
            if (board[r][c] !== 0) used.add(board[r][c]);
        }
    }
    return ALL_DIGITS.filter((d) => !used.has(d));
}

export function isValidSudoku9x9Placement(
    board: number[][],
    row: number,
    col: number,
    val: number
): boolean {
    if (val < 1 || val > 9) return false;
    for (let i = 0; i < 9; i++) {
        if (i !== col && board[row][i] === val) return false;
        if (i !== row && board[i][col] === val) return false;
    }
    const br = Math.floor(row / 3) * 3;
    const bc = Math.floor(col / 3) * 3;
    for (let r = br; r < br + 3; r++) {
        for (let c = bc; c < bc + 3; c++) {
            if ((r !== row || c !== col) && board[r][c] === val) return false;
        }
    }
    return true;
}

export function isSudoku9x9Solved(board: number[][]): boolean {
    if (board.length !== 9) return false;
    for (let r = 0; r < 9; r++) {
        const seen = new Set<number>();
        for (let c = 0; c < 9; c++) {
            const v = board[r][c];
            if (v < 1 || v > 9 || seen.has(v)) return false;
            seen.add(v);
        }
    }
    for (let c = 0; c < 9; c++) {
        const seen = new Set<number>();
        for (let r = 0; r < 9; r++) {
            const v = board[r][c];
            if (seen.has(v)) return false;
            seen.add(v);
        }
    }
    for (let br = 0; br < 9; br += 3) {
        for (let bc = 0; bc < 9; bc += 3) {
            const seen = new Set<number>();
            for (let r = br; r < br + 3; r++) {
                for (let c = bc; c < bc + 3; c++) {
                    const v = board[r][c];
                    if (seen.has(v)) return false;
                    seen.add(v);
                }
            }
        }
    }
    return true;
}

/**
 * Independent MRV backtracking solver counting up to `limit` valid solutions.
 */
export function countSudoku9x9Solutions(givens: number[][], limit = 2): number {
    const grid = givens.map((r) => [...r]);
    let count = 0;

    function solve() {
        if (count >= limit) return;

        let bestR = -1;
        let bestC = -1;
        let bestCands: number[] = [];
        let minLen = 10;

        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (grid[r][c] === 0) {
                    const cands = getSudoku9x9Candidates(grid, r, c);
                    if (cands.length === 0) return;
                    if (cands.length < minLen) {
                        minLen = cands.length;
                        bestR = r;
                        bestC = c;
                        bestCands = cands;
                        if (minLen === 1) break;
                    }
                }
            }
            if (minLen === 1) break;
        }

        if (bestR === -1) {
            count++;
            return;
        }

        for (const val of bestCands) {
            if (count >= limit) return;
            grid[bestR][bestC] = val;
            solve();
            grid[bestR][bestC] = 0;
        }
    }

    solve();
    return count;
}

/**
 * Checks whether a board can be completed purely via Naked & Hidden Singles
 * without guessing (strategy trace evidence).
 */
export function findNextLogicSudokuStep(board: number[][]): SudokuHint | null {
    // 1. Naked single
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] !== 0) continue;
            const cands = getSudoku9x9Candidates(board, r, c);
            if (cands.length === 1) {
                return {
                    row: r,
                    col: c,
                    value: cands[0],
                    explanation: `Row ${r + 1}, Column ${c + 1} has only one legal digit remaining: ${cands[0]}.`,
                };
            }
        }
    }

    // 2. Hidden single in rows
    for (let r = 0; r < 9; r++) {
        for (const d of ALL_DIGITS) {
            const spots: number[] = [];
            for (let c = 0; c < 9; c++) {
                if (board[r][c] === d) {
                    spots.length = 0;
                    break;
                }
                if (board[r][c] === 0 && getSudoku9x9Candidates(board, r, c).includes(d)) {
                    spots.push(c);
                }
            }
            if (spots.length === 1) {
                return {
                    row: r,
                    col: spots[0],
                    value: d,
                    explanation: `In Row ${r + 1}, digit ${d} fits only in Column ${spots[0] + 1}.`,
                };
            }
        }
    }

    // 3. Hidden single in columns
    for (let c = 0; c < 9; c++) {
        for (const d of ALL_DIGITS) {
            const spots: number[] = [];
            for (let r = 0; r < 9; r++) {
                if (board[r][c] === d) {
                    spots.length = 0;
                    break;
                }
                if (board[r][c] === 0 && getSudoku9x9Candidates(board, r, c).includes(d)) {
                    spots.push(r);
                }
            }
            if (spots.length === 1) {
                return {
                    row: spots[0],
                    col: c,
                    value: d,
                    explanation: `In Column ${c + 1}, digit ${d} fits only in Row ${spots[0] + 1}.`,
                };
            }
        }
    }

    // 4. Hidden single in 3x3 boxes
    for (let br = 0; br < 9; br += 3) {
        for (let bc = 0; bc < 9; bc += 3) {
            for (const d of ALL_DIGITS) {
                const spots: [number, number][] = [];
                let already = false;
                for (let r = br; r < br + 3; r++) {
                    for (let c = bc; c < bc + 3; c++) {
                        if (board[r][c] === d) already = true;
                        else if (
                            board[r][c] === 0 &&
                            getSudoku9x9Candidates(board, r, c).includes(d)
                        ) {
                            spots.push([r, c]);
                        }
                    }
                }
                if (!already && spots.length === 1) {
                    return {
                        row: spots[0][0],
                        col: spots[0][1],
                        value: d,
                        explanation: `Inside its 3×3 box, digit ${d} can only go at Row ${spots[0][0] + 1}, Column ${spots[0][1] + 1}.`,
                    };
                }
            }
        }
    }

    return null;
}

function generateCompleteSolution(rng: () => number): number[][] {
    const base = [
        [1, 2, 3, 4, 5, 6, 7, 8, 9],
        [4, 5, 6, 7, 8, 9, 1, 2, 3],
        [7, 8, 9, 1, 2, 3, 4, 5, 6],
        [2, 3, 1, 5, 6, 4, 8, 9, 7],
        [5, 6, 4, 8, 9, 7, 2, 3, 1],
        [8, 9, 7, 2, 3, 1, 5, 6, 4],
        [3, 1, 2, 6, 4, 5, 9, 7, 8],
        [6, 4, 5, 9, 7, 8, 3, 1, 2],
        [9, 7, 8, 3, 1, 2, 6, 4, 5],
    ];

    const digits = shuffleWithRng(ALL_DIGITS, rng);
    const digitMap = new Map<number, number>(ALL_DIGITS.map((d, i) => [d, digits[i]]));

    const bandOrder = shuffleWithRng([0, 1, 2], rng);
    const stackOrder = shuffleWithRng([0, 1, 2], rng);

    const rows: number[] = [];
    for (const b of bandOrder) {
        const inner = shuffleWithRng([0, 1, 2], rng);
        for (const r of inner) rows.push(b * 3 + r);
    }
    const cols: number[] = [];
    for (const s of stackOrder) {
        const inner = shuffleWithRng([0, 1, 2], rng);
        for (const c of inner) cols.push(s * 3 + c);
    }

    return rows.map((r) => cols.map((c) => digitMap.get(base[r][c])!));
}

export function generateSudoku9x9Puzzle(
    level: number,
    isDaily: boolean
): Sudoku9x9Puzzle {
    const seed = getLevelSeed("sudoku-9x9", level, isDaily);
    const rng = createRng(seed);
    const solution = generateCompleteSolution(rng);
    const givens = solution.map((r) => [...r]);

    // Target empty count scales smoothly across tiers (Easy ~42 empty -> Master ~52 empty)
    const targetGivens = isDaily ? 34 : level <= 250 ? 40 : level <= 600 ? 34 : 29;
    let clueCount = 81;

    const coords = shuffleWithRng(
        Array.from({ length: 81 }, (_, idx) => [Math.floor(idx / 9), idx % 9] as const),
        rng
    );

    for (const [r, c] of coords) {
        if (clueCount <= targetGivens) break;
        const backup = givens[r][c];
        givens[r][c] = 0;

        if (countSudoku9x9Solutions(givens, 2) !== 1) {
            givens[r][c] = backup;
        } else {
            clueCount--;
        }
    }

    // Trace logic-only step solvability
    const sim = givens.map((r) => [...r]);
    let steps = 0;
    while (steps < 81) {
        const next = findNextLogicSudokuStep(sim);
        if (!next) break;
        sim[next.row][next.col] = next.value;
        steps++;
    }
    const logicVerified = isSudoku9x9Solved(sim);

    return {
        givens,
        solution,
        clueCount,
        logicVerified,
    };
}
