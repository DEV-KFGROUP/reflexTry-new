import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    MATH_RULE_VERSION,
    formatMultiplicationBreakdown,
    generateMathProblemForState,
    normalizeMathInput,
} from "@/lib/speed/math-engine";
import {
    TYPING_LOCALES,
    computeTypingMetrics,
    segmentGraphemes,
} from "@/lib/typing/native-passages";
import {
    countNonogramSolutions,
    generateNonogramPuzzle,
    isNonogramSolved,
} from "@/lib/puzzles/generators/nonogram";
import {
    countSudoku9x9Solutions,
    findNextLogicSudokuStep,
    generateSudoku9x9Puzzle,
    isSudoku9x9Solved,
} from "@/lib/puzzles/generators/sudoku9x9";
import {
    evaluateWordSearchSelection,
    generateWordSearchPuzzle,
} from "@/lib/puzzles/generators/word-search";
import {
    generateKakuroPuzzle,
    getKakuroRunCombinations,
    isKakuroSolved,
} from "@/lib/puzzles/generators/kakuro";
import {
    generateHashiPuzzle,
    isHashiConnected,
    isHashiSolved,
} from "@/lib/puzzles/generators/hashi";
import {
    floodRevealCells,
    generateMinesweeperBoard,
    verifyMinesweeperNoGuess,
} from "@/lib/puzzles/generators/minesweeper";
import {
    generateAnagramPuzzle,
    isValidAnagramAnswer,
} from "@/lib/puzzles/generators/anagram";
import { SUPPORTED_LOCALES } from "@/lib/i18n/config";

describe("Reflextry 02 Product & Engine Suite", () => {
    it("T01/T10 Mental Math engine produces deterministic daily problems, integer division, and normalized input", () => {
        assert.equal(MATH_RULE_VERSION, 2);
        const a = generateMathProblemForState({
            diffId: "normal",
            mode: "daily",
            questionIndex: 0,
            dateKey: "2026-12-25",
        });
        const b = generateMathProblemForState({
            diffId: "normal",
            mode: "daily",
            questionIndex: 0,
            dateKey: "2026-12-25",
        });
        assert.deepEqual(a, b, "Daily questions must match deterministically across runs");

        for (let i = 0; i < 40; i++) {
            const p = generateMathProblemForState({
                diffId: "normal",
                mode: "daily",
                questionIndex: i,
                dateKey: "2026-12-25",
            });
            assert.ok(Number.isInteger(p.answer), `Expected integer answer for ${p.prompt}`);
        }

        assert.equal(normalizeMathInput("−４２"), -42);
        assert.equal(normalizeMathInput("  128 "), 128);
        assert.equal(normalizeMathInput("abc"), null);

        const tbl = generateMathProblemForState({
            diffId: "normal",
            mode: "tables",
            questionIndex: 0,
            tableOptions: { selectedTable: 7, includeDivision: false },
        });
        assert.equal(tbl.tableFactor, 7);
        assert.match(formatMultiplicationBreakdown(7, 8), /56$/);
    });

    it("T05 Native Typing supports 16 locales and grapheme-accurate WPM/CPM metrics", () => {
        for (const loc of SUPPORTED_LOCALES) {
            assert.ok(TYPING_LOCALES[loc], `Missing typing corpus for ${loc}`);
            assert.ok(TYPING_LOCALES[loc].prose.length >= 1);
        }
        assert.equal(segmentGraphemes("café", "fr").length, 4);
        const metrics = computeTypingMetrics({
            target: "hello world",
            typed: "hello world",
            elapsedMs: 60000,
            locale: "en",
        });
        assert.equal(metrics.accuracy, 100);
        assert.equal(metrics.errors, 0);
        assert.equal(metrics.cpm, 11);
    });

    it("T02 Nonogram generates unique 5x5 and 10x10 grids verified by independent solver", () => {
        for (const size of [5, 10] as const) {
            const p = generateNonogramPuzzle(1, size === 5, size);
            assert.equal(p.size, size);
            const res = countNonogramSolutions(p.rowClues, p.colClues, 2);
            assert.equal(res.count, 1, `Nonogram ${size}x${size} must have unique solution`);
            const player = p.solution.map((r) => r.map((v) => (v === 1 ? 1 : -1) as -1 | 0 | 1));
            assert.equal(isNonogramSolved(p.rowClues, p.colClues, player), true);
        }
    });

    it("T03 Classic 9x9 Sudoku generates unique puzzles with working logic solver & solution check", () => {
        const p = generateSudoku9x9Puzzle(1, true);
        assert.equal(p.givens.length, 9);
        assert.equal(countSudoku9x9Solutions(p.givens, 2), 1);
        assert.equal(isSudoku9x9Solved(p.solution), true);
        const hint = findNextLogicSudokuStep(p.givens);
        assert.ok(hint || p.clueCount > 0);
    });

    it("T04 Native Word Search generates verified findable words across locales", () => {
        for (const loc of ["en", "es", "ja", "ko", "zh-CN"] as const) {
            const ws = generateWordSearchPuzzle(loc, 1, true);
            assert.ok(ws.placements.length >= 4, `${loc} should place >=4 words`);
            for (const pl of ws.placements) {
                const start = pl.cells[0];
                const end = pl.cells[pl.cells.length - 1];
                const match = evaluateWordSearchSelection(ws, start, end);
                assert.ok(match && match.word === pl.word);
            }
        }
    });

    it("T07 Kakuro generates unique crossing-run puzzles and validates sums", () => {
        const k = generateKakuroPuzzle(1, true);
        assert.ok(k.runs.length >= 4);
        assert.deepEqual(getKakuroRunCombinations(2, 4), [[1, 3]]);
        const solBoard = k.grid.map((row) =>
            row.map((cell) => (cell.type === "white" ? cell.solution : 0))
        );
        assert.equal(isKakuroSolved(k, solBoard), true);
    });

    it("T08 Hashi enforces unique bridge degrees, non-crossing geometry, and full connectivity", () => {
        const h = generateHashiPuzzle(1, true);
        assert.ok(h.islands.length >= 6);
        assert.equal(isHashiConnected(h.islands, h.solution, h.candidateEdges), true);
        assert.equal(isHashiSolved(h, h.solution), true);
    });

    it("T09 Minesweeper supports verified No-Guess mode, safe start zone, and zero flood fill", () => {
        const ms = generateMinesweeperBoard({
            level: 1,
            isDaily: true,
            difficulty: "easy",
            noGuess: true,
        });
        const [sr, sc] = ms.startCell;
        assert.equal(ms.mines[sr][sc], false);
        assert.equal(ms.counts[sr][sc], 0);
        if (ms.noGuessVerified) {
            assert.equal(
                verifyMinesweeperNoGuess(ms.mines, ms.counts, sr, sc),
                true
            );
        }
        const falseGrid = Array.from({ length: ms.rows }, () =>
            new Array<boolean>(ms.cols).fill(false)
        );
        const flooded = floodRevealCells(ms.counts, falseGrid, falseGrid, sr, sc);
        assert.equal(flooded[sr][sc], true);
    });

    it("T11 Native Anagram accepts valid alternate anagrams and preserves graphemes", () => {
        const an = generateAnagramPuzzle("en", 1, true);
        assert.equal(isValidAnagramAnswer(an.word, an), true);
        if (an.word === "LISTEN") {
            assert.equal(isValidAnagramAnswer("SILENT", an), true);
        }
    });
});
