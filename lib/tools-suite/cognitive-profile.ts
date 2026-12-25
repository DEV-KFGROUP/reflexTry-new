export interface CognitiveProfileMetrics {
    reflexAvgMs: number;      // lower is better (e.g. 220ms)
    memorySpan: number;       // higher is better (e.g. 3..9 tiles)
    mathSolved: number;       // 30s arithmetic problems solved (e.g. 0..30)
    logicCorrect: number;     // out of 4 pattern questions
    logicTotal: number;
}

export interface CognitiveAxisScores {
    reflex: number;           // 0..100
    memory: number;           // 0..100
    speed: number;            // 0..100
    logic: number;            // 0..100
    composite: number;        // 0..100 weighted mean
    tierLabel: string;
    percentileLabel: string;
}

export interface StoredCognitiveProfileRecord {
    dateKey: string;
    timestamp: number;
    metrics: CognitiveProfileMetrics;
    scores: CognitiveAxisScores;
}

export interface PatternQuestion {
    id: string;
    prompt: string;
    sequence: string[];
    options: string[];
    correctIndex: number;
    explanation: string;
}

export const PATTERN_LOGIC_BANK: PatternQuestion[] = [
    {
        id: "seq-diff",
        prompt: "What number comes next in this increasing-step sequence?",
        sequence: ["4", "7", "12", "19", "28", "?"],
        options: ["37", "39", "41", "36"],
        correctIndex: 1,
        explanation: "Differences grow by +2 each step: +3, +5, +7, +9, so +11 gives 39.",
    },
    {
        id: "seq-alt",
        prompt: "Identify the next value in this alternating rule:",
        sequence: ["3", "6", "5", "10", "9", "18", "?"],
        options: ["17", "20", "36", "15"],
        correctIndex: 0,
        explanation: "Alternates ×2 then −1: 9 × 2 = 18, then 18 − 1 = 17.",
    },
    {
        id: "seq-alpha",
        prompt: "Which letter completes the skip pattern?",
        sequence: ["B", "E", "I", "N", "?"],
        options: ["S", "T", "U", "V"],
        correctIndex: 1,
        explanation: "Letter gaps increase by 1 each jump: +3 (E), +4 (I), +5 (N), +6 (T).",
    },
    {
        id: "seq-fib",
        prompt: "Find the missing value in the weighted sum sequence:",
        sequence: ["2", "5", "7", "12", "19", "?"],
        options: ["29", "31", "33", "27"],
        correctIndex: 1,
        explanation: "Each term equals the sum of the previous two: 12 + 19 = 31.",
    },
    {
        id: "seq-squares",
        prompt: "Which number completes this shifted-squares pattern?",
        sequence: ["2", "5", "10", "17", "26", "?"],
        options: ["35", "37", "38", "34"],
        correctIndex: 1,
        explanation: "Each term is n² + 1: 1²+1=2, 2²+1=5, ..., 6²+1=37.",
    },
    {
        id: "seq-ratio",
        prompt: "What completes this halving-plus-offset pattern?",
        sequence: ["64", "34", "19", "11.5", "?"],
        options: ["7.75", "6.25", "8.5", "5.75"],
        correctIndex: 0,
        explanation: "Each step divides by 2 and adds 2: (11.5 / 2) + 2 = 7.75.",
    },
];

function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
}

export function scoreCognitiveProfile(metrics: CognitiveProfileMetrics): CognitiveAxisScores {
    // 1. Reflex: 170ms -> 100, 260ms -> 70, 420ms -> 20
    const reflex = Math.round(clamp(100 - ((metrics.reflexAvgMs - 170) / 280) * 85, 10, 100));

    // 2. Working Memory Span: 2 -> 25, 5 -> 65, 8+ -> 100
    const memory = Math.round(clamp(((metrics.memorySpan - 1) / 7) * 100, 12, 100));

    // 3. Mental Speed (30s sprint): 0 -> 12, 12 -> 68, 22+ -> 100
    const speed = Math.round(clamp(12 + (metrics.mathSolved / 22) * 88, 12, 100));

    // 4. Pattern Logic accuracy (0..4)
    const logicRatio = metrics.logicTotal > 0 ? metrics.logicCorrect / metrics.logicTotal : 0;
    const logic = Math.round(clamp(15 + logicRatio * 85, 15, 100));

    const composite = Math.round(reflex * 0.25 + memory * 0.25 + speed * 0.25 + logic * 0.25);

    let tierLabel = "Calibrating";
    let percentileLabel = "Score Band 0–44";
    if (composite >= 88) {
        tierLabel = "Grandmaster Focus";
        percentileLabel = "Score Band 88–100";
    } else if (composite >= 76) {
        tierLabel = "Sharp Analyst";
        percentileLabel = "Score Band 76–87";
    } else if (composite >= 62) {
        tierLabel = "Focused Performer";
        percentileLabel = "Score Band 62–75";
    } else if (composite >= 45) {
        tierLabel = "Steady Baseline";
        percentileLabel = "Score Band 45–61";
    }

    return { reflex, memory, speed, logic, composite, tierLabel, percentileLabel };
}

/**
 * Computes SVG polygon vertex coordinates for a 4-axis diamond radar chart
 * ordered Top (Reflex), Right (Memory), Bottom (Speed), Left (Logic).
 */
export function computeRadarPolygonPoints(
    scores: Pick<CognitiveAxisScores, "reflex" | "memory" | "speed" | "logic">,
    cx: number = 120,
    cy: number = 120,
    maxRadius: number = 86
): string {
    const rTop = (clamp(scores.reflex, 8, 100) / 100) * maxRadius;
    const rRight = (clamp(scores.memory, 8, 100) / 100) * maxRadius;
    const rBottom = (clamp(scores.speed, 8, 100) / 100) * maxRadius;
    const rLeft = (clamp(scores.logic, 8, 100) / 100) * maxRadius;

    const pts = [
        [cx, cy - rTop],
        [cx + rRight, cy],
        [cx, cy + rBottom],
        [cx - rLeft, cy],
    ];
    return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

export function formatCognitiveShareCard(
    dateKey: string,
    metrics: CognitiveProfileMetrics,
    scores: CognitiveAxisScores
): string {
    const bar = (val: number) => {
        const filled = Math.round(val / 20);
        return "■".repeat(filled) + "□".repeat(5 - filled);
    };
    return [
        `Reflextry 3-Min Cognitive Profile (${dateKey})`,
        `Overall Score: ${scores.composite}/100 · ${scores.tierLabel} (${scores.percentileLabel})`,
        `Reflex: ${bar(scores.reflex)} ${metrics.reflexAvgMs}ms`,
        `Memory: ${bar(scores.memory)} Span ${metrics.memorySpan}`,
        `Speed:  ${bar(scores.speed)} ${metrics.mathSolved} solved`,
        `Logic:  ${bar(scores.logic)} ${metrics.logicCorrect}/${metrics.logicTotal}`,
        `https://www.reflextry.com/cognitive-profile`,
    ].join("\n");
}

const PROFILE_STORAGE_KEY = "reflextry_cognitive_profile_history_v1";

export function readCognitiveHistory(): StoredCognitiveProfileRecord[] {
    if (typeof window === "undefined") return [];
    try {
        const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.slice(0, 14) : [];
    } catch {
        return [];
    }
}

export function saveCognitiveHistory(record: StoredCognitiveProfileRecord): StoredCognitiveProfileRecord[] {
    const prev = readCognitiveHistory();
    const next = [record, ...prev].slice(0, 14);
    if (typeof window !== "undefined") {
        try {
            window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
        } catch {
            // ignore restricted storage
        }
    }
    return next;
}
