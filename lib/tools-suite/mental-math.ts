export type MathOperation = "add" | "sub" | "mul" | "div";

export interface MathSprintConfig {
    durationSec: 60 | 120 | 180;
    operations: MathOperation[];
    difficulty: "standard" | "quant";
}

export interface MathSprintProblem {
    a: number;
    b: number;
    op: MathOperation;
    symbol: string;
    prompt: string;
    answer: number;
}

function randInt(min: number, max: number, rng: () => number): number {
    return Math.floor(rng() * (max - min + 1)) + min;
}

/**
 * Generates a clean Zetamac-style mental arithmetic problem with guaranteed
 * non-negative subtraction and exact integer division.
 */
export function generateMathSprintProblem(
    operations: MathOperation[],
    difficulty: "standard" | "quant" = "standard",
    rng: () => number = Math.random
): MathSprintProblem {
    const ops: MathOperation[] = operations.length > 0 ? operations : ["add", "sub", "mul", "div"];
    const op = ops[Math.floor(rng() * ops.length)];
    const addMax = difficulty === "quant" ? 150 : 99;
    const mulMaxA = difficulty === "quant" ? 19 : 12;
    const mulMaxB = difficulty === "quant" ? 99 : 49;

    if (op === "add") {
        const a = randInt(2, addMax, rng);
        const b = randInt(2, addMax, rng);
        return { a, b, op, symbol: "+", prompt: `${a} + ${b}`, answer: a + b };
    }

    if (op === "sub") {
        const x = randInt(2, addMax, rng);
        const y = randInt(2, addMax, rng);
        const a = Math.max(x, y);
        const b = Math.min(x, y);
        return { a, b, op, symbol: "−", prompt: `${a} − ${b}`, answer: a - b };
    }

    if (op === "mul") {
        const a = randInt(2, mulMaxA, rng);
        const b = randInt(2, mulMaxB, rng);
        return { a, b, op, symbol: "×", prompt: `${a} × ${b}`, answer: a * b };
    }

    // Division: construct from clean product so answer is always a whole integer
    const divisor = randInt(2, mulMaxA, rng);
    const quotient = randInt(2, mulMaxB, rng);
    const dividend = divisor * quotient;
    return {
        a: dividend,
        b: divisor,
        op: "div",
        symbol: "÷",
        prompt: `${dividend} ÷ ${divisor}`,
        answer: quotient,
    };
}

export function checkMathSprintInput(rawInput: string, expectedAnswer: number): boolean {
    const trimmed = rawInput.trim();
    if (!/^-?\d+$/.test(trimmed)) return false;
    return Number(trimmed) === expectedAnswer;
}

export function computeProblemsPerMinute(solved: number, durationSec: number): number {
    if (durationSec <= 0) return 0;
    return Math.round((solved / durationSec) * 60 * 10) / 10;
}

export function formatMathSprintShareCard(
    solved: number,
    durationSec: number,
    difficulty: "standard" | "quant"
): string {
    const ppm = computeProblemsPerMinute(solved, durationSec);
    return [
        `Reflextry Mental Math Sprint (${durationSec}s · ${difficulty === "quant" ? "Quant" : "Standard"})`,
        `Score: ${solved} solved (${ppm} problems/min)`,
        `https://www.reflextry.com/speed/mental-math-sprint`,
    ].join("\n");
}
