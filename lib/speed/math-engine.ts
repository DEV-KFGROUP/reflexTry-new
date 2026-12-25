import { createRng, getTodayKey, hashString } from "@/lib/puzzles/core";

export type MathDiffId = "beginner" | "easy" | "normal" | "hard" | "professional";
export type MathPlayMode = "daily" | "practice" | "tables";

export interface MathProblem {
    prompt: string;
    answer: number;
    hint?: string;
    tableFactor?: number;
}

export interface TablePracticeOptions {
    selectedTable: number | "mixed";
    includeDivision: boolean;
}

export const MATH_RULE_VERSION = 2;

const FULLWIDTH_DIGITS: Record<string, string> = {
    "０": "0",
    "１": "1",
    "２": "2",
    "３": "3",
    "４": "4",
    "５": "5",
    "６": "6",
    "７": "7",
    "８": "8",
    "９": "9",
};

/**
 * Normalizes keyboard, full-width CJK digits, Unicode minus signs,
 * and decimal/thousands formatting into a finite integer or null.
 */
export function normalizeMathInput(raw: string): number | null {
    if (typeof raw !== "string") return null;
    const mapped = Array.from(raw.trim())
        .map((ch) => {
            if (ch in FULLWIDTH_DIGITS) return FULLWIDTH_DIGITS[ch];
            if (ch === "−" || ch === "–" || ch === "﹣" || ch === "－") return "-";
            return ch;
        })
        .join("")
        .replace(/\s+/g, "");

    if (!/^-?\d+$/.test(mapped)) return null;
    const num = Number(mapped);
    return Number.isSafeInteger(num) ? num : null;
}

function randRange(rng: () => number, min: number, max: number): number {
    return min + Math.floor(rng() * (max - min + 1));
}

export function formatMultiplicationBreakdown(a: number, b: number): string {
    if (b >= 10) {
        const tens = Math.floor(b / 10) * 10;
        const ones = b % 10;
        if (ones > 0) {
            return `${a} × ${b} = ${a} × (${tens} + ${ones}) = ${a * tens} + ${a * ones} = ${a * b}`;
        }
    }
    const left = Math.floor(b / 2);
    const right = b - left;
    if (left > 0 && right > 0) {
        return `${a} × ${b} = ${a} × (${left} + ${right}) = ${a * left} + ${a * right} = ${a * b}`;
    }
    return `${a} × ${b} = ${a * b}`;
}

export function generateMathProblemForState({
    diffId,
    mode,
    questionIndex,
    dateKey = getTodayKey(),
    tableOptions = { selectedTable: "mixed", includeDivision: false },
}: {
    diffId: MathDiffId;
    mode: MathPlayMode;
    questionIndex: number;
    dateKey?: string;
    tableOptions?: TablePracticeOptions;
}): MathProblem {
    const rng =
        mode === "daily"
            ? createRng(
                  hashString(
                      `math:${dateKey}:${diffId}:v${MATH_RULE_VERSION}:q${questionIndex}`
                  )
              )
            : Math.random;

    if (mode === "tables") {
        const tables = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        const factorA =
            tableOptions.selectedTable === "mixed"
                ? tables[Math.floor(rng() * tables.length)]
                : tableOptions.selectedTable;
        const factorB = randRange(rng, 2, 12);
        const askDivision = tableOptions.includeDivision && rng() < 0.35;

        if (askDivision) {
            const product = factorA * factorB;
            return {
                prompt: `${product} ÷ ${factorA}`,
                answer: factorB,
                tableFactor: factorA,
                hint: `Check with multiplication: ${factorA} × ${factorB} = ${product}`,
            };
        }

        return {
            prompt: `${factorA} × ${factorB}`,
            answer: factorA * factorB,
            tableFactor: factorA,
            hint: formatMultiplicationBreakdown(factorA, factorB),
        };
    }

    if (diffId === "beginner") {
        const ops = ["+", "-"] as const;
        const op = ops[Math.floor(rng() * ops.length)];
        const a = randRange(rng, 1, 10);
        const b = randRange(rng, 1, 10);
        if (op === "+") {
            return { prompt: `${a} + ${b}`, answer: a + b };
        }
        const hi = Math.max(a, b);
        const lo = Math.min(a, b);
        return { prompt: `${hi} − ${lo}`, answer: hi - lo };
    }

    if (diffId === "easy") {
        const ops = ["+", "-", "*"] as const;
        const op = ops[Math.floor(rng() * ops.length)];
        if (op === "*") {
            const a = randRange(rng, 2, 10);
            const b = randRange(rng, 2, 10);
            return { prompt: `${a} × ${b}`, answer: a * b };
        }
        const a = randRange(rng, 2, 13);
        const b = randRange(rng, 2, 13);
        if (op === "+") return { prompt: `${a} + ${b}`, answer: a + b };
        const hi = Math.max(a, b);
        const lo = Math.min(a, b);
        return { prompt: `${hi} − ${lo}`, answer: hi - lo };
    }

    if (diffId === "normal") {
        const ops = ["+", "-", "*", "/"] as const;
        const op = ops[Math.floor(rng() * ops.length)];
        if (op === "/") {
            const divisor = randRange(rng, 2, 10);
            const quotient = randRange(rng, 2, 10);
            const dividend = divisor * quotient;
            return { prompt: `${dividend} ÷ ${divisor}`, answer: quotient };
        }
        if (op === "*") {
            const a = randRange(rng, 2, 12);
            const b = randRange(rng, 2, 12);
            return { prompt: `${a} × ${b}`, answer: a * b };
        }
        const a = randRange(rng, 5, 24);
        const b = randRange(rng, 5, 24);
        if (op === "+") return { prompt: `${a} + ${b}`, answer: a + b };
        const hi = Math.max(a, b);
        const lo = Math.min(a, b);
        return { prompt: `${hi} − ${lo}`, answer: hi - lo };
    }

    if (diffId === "hard") {
        const roll = rng();
        if (roll < 0.35) {
            const a = randRange(rng, 2, 10);
            const b = randRange(rng, 2, 10);
            const c = randRange(rng, 2, 5);
            return { prompt: `(${a} + ${b}) × ${c}`, answer: (a + b) * c };
        }
        if (roll < 0.7) {
            const a = randRange(rng, 2, 10);
            const b = randRange(rng, 2, 10);
            const c = randRange(rng, 1, 15);
            return { prompt: `${a} × ${b} − ${c}`, answer: a * b - c };
        }
        const a = randRange(rng, 5, 24);
        const b = randRange(rng, 5, 24);
        const c = randRange(rng, 5, 24);
        return { prompt: `${a} + ${b} + ${c}`, answer: a + b + c };
    }

    // Professional: solve for x
    const roll = rng();
    if (roll < 0.35) {
        const x = randRange(rng, 2, 9);
        const a = randRange(rng, 2, 8);
        const b = randRange(rng, 1, 12);
        return { prompt: `${a}x + ${b} = ${a * x + b}`, answer: x };
    }
    if (roll < 0.7) {
        const x = randRange(rng, 2, 9);
        const a = randRange(rng, 2, 8);
        const b = randRange(rng, 1, 12);
        return { prompt: `${a}x − ${b} = ${a * x - b}`, answer: x };
    }
    const a = randRange(rng, 2, 4);
    const factor = randRange(rng, 2, 6);
    const x = a * factor;
    const b = randRange(rng, 1, 10);
    return { prompt: `x/${a} + ${b} = ${factor + b}`, answer: x };
}
