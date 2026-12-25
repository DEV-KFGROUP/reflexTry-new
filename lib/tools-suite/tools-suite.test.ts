import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    PATTERN_LOGIC_BANK,
    computeRadarPolygonPoints,
    formatCognitiveShareCard,
    scoreCognitiveProfile,
} from "./cognitive-profile";
import {
    MINI_CROSSWORD_PUZZLES,
    deriveMiniCrossword,
    formatMiniCrosswordShareCard,
    getDailyMiniIndex,
    isMiniCrosswordSolved,
} from "./mini-crossword";
import {
    CONNECTION_PUZZLES,
    evaluateConnectionGuess,
    formatConnectionsShareCard,
    getDailyConnectionIndex,
    shuffleWordsDeterministically,
} from "./connections";
import {
    checkMathSprintInput,
    computeProblemsPerMinute,
    formatMathSprintShareCard,
    generateMathSprintProblem,
} from "./mental-math";
import {
    HEARING_FREQUENCY_PRESETS,
    PITCH_STEP_CENTS,
    classifyHearingCutoff,
    fillAmbientNoiseBuffer,
    nextPitchStepIndex,
    shiftFrequencyByCents,
} from "./audio-lab";

describe("Cognitive Profile Engine", () => {
    it("scores elite and baseline metrics accurately within 0..100", () => {
        const elite = scoreCognitiveProfile({
            reflexAvgMs: 175,
            memorySpan: 8,
            mathSolved: 22,
            logicCorrect: 4,
            logicTotal: 4,
        });
        assert.ok(elite.composite >= 92, `Expected >=92, got ${elite.composite}`);
        assert.equal(elite.tierLabel, "Grandmaster Focus");
        assert.doesNotMatch(elite.percentileLabel, /^Top\s/i);

        const steady = scoreCognitiveProfile({
            reflexAvgMs: 320,
            memorySpan: 4,
            mathSolved: 8,
            logicCorrect: 2,
            logicTotal: 4,
        });
        assert.ok(steady.composite >= 40 && steady.composite <= 70);
    });

    it("computes valid 4-vertex SVG polygon points and shareable text card", () => {
        const scores = scoreCognitiveProfile({
            reflexAvgMs: 220,
            memorySpan: 5,
            mathSolved: 14,
            logicCorrect: 3,
            logicTotal: 4,
        });
        const pts = computeRadarPolygonPoints(scores);
        assert.equal(pts.split(" ").length, 4);
        const card = formatCognitiveShareCard(
            "2026-12-06",
            { reflexAvgMs: 220, memorySpan: 5, mathSolved: 14, logicCorrect: 3, logicTotal: 4 },
            scores
        );
        assert.match(card, /Reflextry 3-Min Cognitive Profile/);
        assert.match(card, /220ms/);
        assert.ok(PATTERN_LOGIC_BANK.length >= 6);
    });
});

describe("5x5 Daily Mini Crossword Engine", () => {
    it("derives 5 Across and 5 Down clues for every puzzle with non-empty dictionary words", () => {
        for (const puzzle of MINI_CROSSWORD_PUZZLES) {
            const derived = deriveMiniCrossword(puzzle);
            assert.equal(derived.across.length, 5, `${puzzle.id} across count`);
            assert.equal(derived.down.length, 5, `${puzzle.id} down count`);
            for (const clue of [...derived.across, ...derived.down]) {
                assert.ok(clue.answer.length >= 3, `${puzzle.id} clue ${clue.number} length`);
                assert.ok(!clue.clue.startsWith("Across ") && !clue.clue.startsWith("Down "));
            }
        }
    });

    it("detects exact solve state and formats share card", () => {
        const puzzle = MINI_CROSSWORD_PUZZLES[0];
        const entries: Record<string, string> = {};
        for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
                if (puzzle.grid[r][c] !== "#") entries[`${r},${c}`] = puzzle.grid[r][c];
            }
        }
        assert.equal(isMiniCrosswordSolved(puzzle, entries), true);
        entries["0,2"] = "Z";
        assert.equal(isMiniCrosswordSolved(puzzle, entries), false);
        assert.ok(getDailyMiniIndex("2026-12-06") >= 0);
        assert.match(formatMiniCrosswordShareCard(puzzle.title, 75, 1), /1:15/);
    });
});

describe("Connections 4x4 Engine", () => {
    it("validates 16 unique words across 4 tiers per puzzle and One Away detection", () => {
        for (const puzzle of CONNECTION_PUZZLES) {
            const words = puzzle.groups.flatMap((g) => g.words);
            assert.equal(words.length, 16, `${puzzle.id} word count`);
            assert.equal(new Set(words).size, 16, `${puzzle.id} unique words`);
        }

        const p = CONNECTION_PUZZLES[0];
        const solved = evaluateConnectionGuess(p, [...p.groups[0].words]);
        assert.equal(solved.status, "solved");
        assert.equal(solved.matchedGroup?.category, p.groups[0].category);

        const oneAway = evaluateConnectionGuess(p, [
            p.groups[0].words[0],
            p.groups[0].words[1],
            p.groups[0].words[2],
            p.groups[1].words[0],
        ]);
        assert.equal(oneAway.status, "one-away");

        const wrong = evaluateConnectionGuess(p, [
            p.groups[0].words[0],
            p.groups[1].words[0],
            p.groups[2].words[0],
            p.groups[3].words[0],
        ]);
        assert.equal(wrong.status, "wrong");

        const shuffledA = shuffleWordsDeterministically(p.groups.flatMap((g) => g.words), p.id);
        const shuffledB = shuffleWordsDeterministically(p.groups.flatMap((g) => g.words), p.id);
        assert.deepEqual(shuffledA, shuffledB);
        assert.ok(getDailyConnectionIndex("2026-12-06") >= 0);
        assert.match(formatConnectionsShareCard(p.title, [[0, 0, 0, 0]], true), /🟨🟨🟨🟨/);
    });
});

describe("Mental Math Sprint Engine", () => {
    it("generates exact integer division and non-negative subtraction across 100 samples", () => {
        for (let i = 0; i < 100; i++) {
            const prob = generateMathSprintProblem(["add", "sub", "mul", "div"], i % 2 === 0 ? "standard" : "quant");
            assert.ok(Number.isInteger(prob.answer), `Non-integer answer for ${prob.prompt}`);
            assert.ok(prob.answer >= 0, `Negative answer for ${prob.prompt}`);
            assert.equal(checkMathSprintInput(String(prob.answer), prob.answer), true);
            assert.equal(checkMathSprintInput(String(prob.answer + 1), prob.answer), false);
            assert.equal(checkMathSprintInput("abc", prob.answer), false);
        }
        assert.equal(computeProblemsPerMinute(40, 120), 20);
        assert.match(formatMathSprintShareCard(45, 120, "quant"), /Quant/);
    });
});

describe("Audio Lab Engine (Hearing, Pitch, Ambient Noise)", () => {
    it("classifies hearing cutoffs, computes accurate cent shifts, and fills bounded noise buffers", () => {
        assert.equal(HEARING_FREQUENCY_PRESETS.length, 8);
        assert.equal(classifyHearingCutoff(18000).label, "Ultra-Sharp Upper Band");
        assert.equal(classifyHearingCutoff(14000).label, "Healthy Adult Range");
        assert.equal(classifyHearingCutoff(9000).label, "Core Speech Band");

        // 1200 cents = +1 octave (double frequency)
        assert.equal(shiftFrequencyByCents(440, 1200), 880);
        assert.equal(nextPitchStepIndex(0, true), 1);
        assert.equal(nextPitchStepIndex(0, false), 0);
        assert.equal(nextPitchStepIndex(PITCH_STEP_CENTS.length - 1, true), PITCH_STEP_CENTS.length - 1);

        for (const mode of ["brown", "pink", "rain"] as const) {
            const buf = new Float32Array(2048);
            fillAmbientNoiseBuffer(buf, mode);
            let maxAbs = 0;
            for (let i = 0; i < buf.length; i++) {
                assert.ok(Number.isFinite(buf[i]), `Non-finite sample in ${mode}`);
                maxAbs = Math.max(maxAbs, Math.abs(buf[i]));
            }
            assert.ok(maxAbs > 0.01 && maxAbs <= 1.2, `Unexpected amplitude ${maxAbs} for ${mode}`);
        }
    });
});
