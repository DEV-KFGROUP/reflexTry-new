import { TOOL_COUNT } from "@/config/tool-mapping";

export type SketchId = "hero" | "puzzles" | "reflex" | "classics" | "stem";

export type PassportFocus = "all" | "puzzles" | "reflex" | "memory" | "classics" | "stem";

export interface SketchPlate {
    id: SketchId;
    src: string;
    alt: string;
    caption: string;
    objectPosition: string;
}

export const SKETCH_PLATES: Record<SketchId, SketchPlate> = {
    hero: {
        id: "hero",
        src: "/images/sketches/hero-cognitive-sketch.jpg",
        alt: "Editorial architectural ink sketch of an anatomical brain constellation, mechanical stopwatch, chess knight, and geometric compass on warm archival paper",
        caption: "Cognitive Lab Notebook",
        objectPosition: "right bottom",
    },
    puzzles: {
        id: "puzzles",
        src: "/images/sketches/sketch-logic-puzzles.jpg",
        alt: "Editorial pen-and-ink sketch of an isometric logic grid with queen crown, sun and moon tokens, winding path, and drafting compass",
        caption: "Logic & Deduction",
        objectPosition: "center center",
    },
    reflex: {
        id: "reflex",
        src: "/images/sketches/sketch-reflex-lab.jpg",
        alt: "Editorial pen-and-ink sketch of a precision mechanical stopwatch, neural oscilloscope waveform, target reticle, and acoustic tuning fork",
        caption: "Millisecond Chronometry",
        objectPosition: "center center",
    },
    classics: {
        id: "classics",
        src: "/images/sketches/sketch-classics-board.jpg",
        alt: "Editorial pen-and-ink sketch of a perspective chessboard with Staunton pieces, falling geometric tetromino blocks, and wooden letter tiles",
        caption: "Timeless Boards",
        objectPosition: "center center",
    },
    stem: {
        id: "stem",
        src: "/images/sketches/sketch-stem-memory.jpg",
        alt: "Editorial pen-and-ink sketch of planetary orbital mechanics, optical prism reflection rays, sine curve graph, and star constellation memory map",
        caption: "Memory & STEM Lab",
        objectPosition: "center center",
    },
};

export function resolveSketchForCategory(categoryOrSlug: string): SketchId {
    const key = categoryOrSlug.toLowerCase().trim();
    if (
        key === "puzzles" ||
        key.includes("queens") ||
        key.includes("tango") ||
        key.includes("zip") ||
        key.includes("sudoku") ||
        key.includes("patches") ||
        key.includes("sumbreak") ||
        key.includes("wend") ||
        key.includes("pinpoint") ||
        key.includes("crossclimb") ||
        key.includes("mini-crossword") ||
        key.includes("connections")
    ) {
        return "puzzles";
    }
    if (
        key === "classics" ||
        key.includes("chess") ||
        key.includes("tetris") ||
        key.includes("wordle")
    ) {
        return "classics";
    }
    if (
        key === "memory" ||
        key === "stem" ||
        key === "productivity" ||
        key === "lab-3d" ||
        key.includes("graphing") ||
        key.includes("gravity") ||
        key.includes("flashcards") ||
        key.includes("orbit")
    ) {
        return "stem";
    }
    if (key === "hero") return "hero";
    return "reflex";
}

export interface DiscoveryPick {
    id: string;
    title: string;
    href: string;
    focus: Exclude<PassportFocus, "all">;
    categoryLabel: string;
    durationLabel: string;
    hook: string;
    sketchId: SketchId;
}

export const DISCOVERY_POOL: DiscoveryPick[] = [
    // Logic Puzzles
    {
        id: "queens",
        title: "Queens",
        href: "/puzzles/queens",
        focus: "puzzles",
        categoryLabel: "Logic Puzzle",
        durationLabel: "2 min",
        hook: "Place one queen per row, column, and color region with zero diagonal clashes.",
        sketchId: "puzzles",
    },
    {
        id: "tango",
        title: "Tango",
        href: "/puzzles/tango",
        focus: "puzzles",
        categoryLabel: "Logic Puzzle",
        durationLabel: "2 min",
        hook: "Balance Suns and Moons across every row using = and × relational clues.",
        sketchId: "puzzles",
    },
    {
        id: "zip",
        title: "Zip",
        href: "/puzzles/zip",
        focus: "puzzles",
        categoryLabel: "Spatial Path",
        durationLabel: "2 min",
        hook: "Trace one unbroken line through every checkpoint and fill the entire board.",
        sketchId: "puzzles",
    },
    {
        id: "mini-sudoku",
        title: "Mini Sudoku",
        href: "/puzzles/mini-sudoku",
        focus: "puzzles",
        categoryLabel: "Number Logic",
        durationLabel: "3 min",
        hook: "Crisp 6×6 uniquely verified boards built for fast deductive warmup.",
        sketchId: "puzzles",
    },
    {
        id: "crossclimb",
        title: "Crossclimb",
        href: "/puzzles/crossclimb",
        focus: "puzzles",
        categoryLabel: "Word Ladder",
        durationLabel: "3 min",
        hook: "Crack clue-linked words differing by one letter to unlock the top and bottom.",
        sketchId: "puzzles",
    },
    {
        id: "mini-crossword",
        title: "5×5 Daily Mini Crossword",
        href: "/puzzles/mini-crossword",
        focus: "puzzles",
        categoryLabel: "Daily Word",
        durationLabel: "2 min",
        hook: "Solve a crisp five-by-five crossword with everyday vocabulary and instant hints.",
        sketchId: "puzzles",
    },
    {
        id: "connections",
        title: "Connections 4×4",
        href: "/puzzles/connections",
        focus: "puzzles",
        categoryLabel: "Word Grouping",
        durationLabel: "3 min",
        hook: "Sort 16 words into four hidden categories with One Away hints and emoji grids.",
        sketchId: "puzzles",
    },
    // Reflex & Speed
    {
        id: "reaction",
        title: "Reaction Time",
        href: "/reflex/reaction",
        focus: "reflex",
        categoryLabel: "Reflex Lab",
        durationLabel: "1 min",
        hook: "Five precision trials measuring visual response latency down to the millisecond.",
        sketchId: "reflex",
    },
    {
        id: "go-no-go",
        title: "Go / No-Go",
        href: "/reflex/go-no-go",
        focus: "reflex",
        categoryLabel: "Inhibition Drill",
        durationLabel: "2 min",
        hook: "Strike fast on green cues while suppressing impulse clicks on red signals.",
        sketchId: "reflex",
    },
    {
        id: "schulte-table",
        title: "Schulte Table",
        href: "/speed/schulte-table",
        focus: "reflex",
        categoryLabel: "Peripheral Scan",
        durationLabel: "2 min",
        hook: "Expand peripheral vision by clearing shuffled numbers in ascending order.",
        sketchId: "reflex",
    },
    {
        id: "typing",
        title: "Typing Speed",
        href: "/speed/typing",
        focus: "reflex",
        categoryLabel: "Speed Benchmark",
        durationLabel: "1 min",
        hook: "Measure steady words-per-minute and keystroke accuracy on clean prose.",
        sketchId: "reflex",
    },
    {
        id: "aim",
        title: "Aim Trainer",
        href: "/gaming/aim",
        focus: "reflex",
        categoryLabel: "Mouse Control",
        durationLabel: "1 min",
        hook: "Calibrate hand-eye precision across crisp shrinking targets.",
        sketchId: "reflex",
    },
    {
        id: "mental-math-sprint",
        title: "120s Mental Math Sprint",
        href: "/speed/mental-math-sprint",
        focus: "reflex",
        categoryLabel: "Quant Sprint",
        durationLabel: "2 min",
        hook: "Zero-latency auto-advancing arithmetic sprint with Standard and Quant ranges.",
        sketchId: "reflex",
    },
    {
        id: "hearing-test",
        title: "Hearing & Pitch Ear Test",
        href: "/accuracy/hearing-test",
        focus: "reflex",
        categoryLabel: "Audio Lab",
        durationLabel: "2 min",
        hook: "Safe 8–19 kHz hearing sweep and adaptive musical pitch discrimination trainer.",
        sketchId: "reflex",
    },
    // Memory
    {
        id: "sequence",
        title: "Sequence Memory",
        href: "/memory/sequence",
        focus: "memory",
        categoryLabel: "Working Span",
        durationLabel: "2 min",
        hook: "Repeat an expanding chain of lit cells to test active recall span.",
        sketchId: "stem",
    },
    {
        id: "chimp-test",
        title: "Chimp Test",
        href: "/memory/chimp-test",
        focus: "memory",
        categoryLabel: "Spatial Recall",
        durationLabel: "2 min",
        hook: "Memorize numbered tile positions before they mask and clear in order.",
        sketchId: "stem",
    },
    {
        id: "n-back",
        title: "N-Back",
        href: "/memory/n-back",
        focus: "memory",
        categoryLabel: "Executive Focus",
        durationLabel: "3 min",
        hook: "Track shifting stimuli N steps back in the classic working-memory protocol.",
        sketchId: "stem",
    },
    {
        id: "verbal-memory",
        title: "Verbal Memory",
        href: "/memory/verbal-memory",
        focus: "memory",
        categoryLabel: "Lexical Recall",
        durationLabel: "2 min",
        hook: "Keep as many words in active memory as possible without missing a repeat.",
        sketchId: "stem",
    },
    // Flagship Classics
    {
        id: "chess",
        title: "Chess vs AI",
        href: "/classics/chess",
        focus: "classics",
        categoryLabel: "Flagship Classic",
        durationLabel: "5 min",
        hook: "Full-rules 8×8 board against an Alpha-Beta engine with algebraic history.",
        sketchId: "classics",
    },
    {
        id: "wordle",
        title: "Wordle",
        href: "/classics/wordle",
        focus: "classics",
        categoryLabel: "Daily Word",
        durationLabel: "2 min",
        hook: "Solve today's 5-letter deduction board or play unlimited practice rounds.",
        sketchId: "classics",
    },
    {
        id: "tetris",
        title: "Classic Tetris",
        href: "/classics/tetris",
        focus: "classics",
        categoryLabel: "Arcade Classic",
        durationLabel: "3 min",
        hook: "60fps SRS rotation, ghost drop preview, and hold queue for pure flow.",
        sketchId: "classics",
    },
    // STEM & Study
    {
        id: "graphing-calculator",
        title: "Graphing Calculator",
        href: "/productivity/graphing-calculator",
        focus: "stem",
        categoryLabel: "Study Suite",
        durationLabel: "Utility",
        hook: "Plot multiple y = f(x) curves simultaneously with live coordinate tracing.",
        sketchId: "stem",
    },
    {
        id: "gravity-lab",
        title: "Gravity & Orbit Lab",
        href: "/stem/gravity-lab",
        focus: "stem",
        categoryLabel: "Physics Lab",
        durationLabel: "3 min",
        hook: "Launch satellites into stable orbits and compare planetary acceleration.",
        sketchId: "stem",
    },
    {
        id: "laser-reflection",
        title: "Laser Reflection",
        href: "/stem/laser-reflection",
        focus: "stem",
        categoryLabel: "Optics Sandbox",
        durationLabel: "2 min",
        hook: "Angle mirrors with geometric precision to guide beams to every receiver.",
        sketchId: "stem",
    },
    {
        id: "flashcards",
        title: "Spaced Flashcards",
        href: "/productivity/flashcards",
        focus: "stem",
        categoryLabel: "Study Suite",
        durationLabel: "3 min",
        hook: "Review curated CS, physics, and biology decks or add your own study cards.",
        sketchId: "stem",
    },
];

export function hashDateSeed(dateKey: string): number {
    let hash = 2166136261;
    for (let i = 0; i < dateKey.length; i++) {
        hash ^= dateKey.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return Math.abs(hash >>> 0);
}

/**
 * Returns 3 deterministically rotated tools for the given calendar date and focus filter.
 * In "all" (Daily Mix) mode, guarantees a balanced triad:
 *   Slot 1: Logic Puzzle
 *   Slot 2: Reflex / Speed or Memory benchmark
 *   Slot 3: Flagship Classic or STEM & Study tool
 */
export function getDailyRotation(
    dateKey: string,
    focus: PassportFocus = "all",
    visitedHrefs: string[] = [],
    shuffleOffset: number = 0
): DiscoveryPick[] {
    const seed = hashDateSeed(dateKey) + Math.max(0, Math.floor(shuffleOffset)) * 7;
    const visitedSet = new Set(visitedHrefs);

    const pickFromBucket = (bucket: DiscoveryPick[], salt: number, excludeIds: Set<string>): DiscoveryPick => {
        const candidates = bucket.filter((item) => !excludeIds.has(item.id));
        const pool = candidates.length > 0 ? candidates : bucket;
        // Prefer unvisited tools when cycling so returning users discover more of the 76 tools
        const unvisited = pool.filter((item) => !visitedSet.has(item.href));
        const activePool = unvisited.length > 0 && shuffleOffset > 0 ? unvisited : pool;
        const idx = (seed + salt) % activePool.length;
        return activePool[idx];
    };

    if (focus !== "all") {
        const focused = DISCOVERY_POOL.filter((item) => item.focus === focus);
        const picks: DiscoveryPick[] = [];
        const used = new Set<string>();
        for (let i = 0; i < Math.min(3, focused.length); i++) {
            const chosen = pickFromBucket(focused, i * 3 + 1, used);
            picks.push(chosen);
            used.add(chosen.id);
        }
        return picks;
    }

    const used = new Set<string>();
    const puzzlesBucket = DISCOVERY_POOL.filter((i) => i.focus === "puzzles");
    const brainSpeedBucket = DISCOVERY_POOL.filter((i) => i.focus === "reflex" || i.focus === "memory");
    const classicStemBucket = DISCOVERY_POOL.filter((i) => i.focus === "classics" || i.focus === "stem");

    const first = pickFromBucket(puzzlesBucket, 1, used);
    used.add(first.id);
    const second = pickFromBucket(brainSpeedBucket, 5, used);
    used.add(second.id);
    const third = pickFromBucket(classicStemBucket, 11, used);

    return [first, second, third];
}

export interface EngagementSummary {
    exploredCount: number;
    totalTools: number;
    exploredPct: number;
    todayDoneCount: number;
    todayTarget: number;
    streakDays: number;
    nextMilestone: number;
}

export function computeEngagementSummary(
    visitedHrefs: string[],
    todayVisitedHrefs: string[],
    streakDays: number,
    totalTools: number = TOOL_COUNT
): EngagementSummary {
    const uniqueVisited = new Set(visitedHrefs.filter((h) => h.startsWith("/")));
    const uniqueToday = new Set(todayVisitedHrefs.filter((h) => h.startsWith("/")));
    const exploredCount = Math.min(totalTools, uniqueVisited.size);
    const exploredPct = totalTools > 0 ? Math.min(100, Math.round((exploredCount / totalTools) * 100)) : 0;
    const todayTarget = 3;
    const todayDoneCount = Math.min(todayTarget, uniqueToday.size);
    const milestones = [3, 5, 10, 20, 35, 50, totalTools];
    const nextMilestone = milestones.find((m) => m > exploredCount) ?? totalTools;

    return {
        exploredCount,
        totalTools,
        exploredPct,
        todayDoneCount,
        todayTarget,
        streakDays: Math.max(0, Math.floor(streakDays)),
        nextMilestone,
    };
}

export interface StoredPassportState {
    visitedHrefs: string[];
    activeDateKey: string;
    todayVisitedHrefs: string[];
    streakDays: number;
}

const STORAGE_KEY = "reflextry_passport_v1";

const TOOL_ROUTE_PREFIXES = [
    "/puzzles/",
    "/classics/",
    "/reflex/",
    "/memory/",
    "/speed/",
    "/accuracy/",
    "/gaming/",
    "/productivity/",
    "/stem/",
    "/lab-3d/",
    "/multiplayer/",
];

export function isTrackableToolRoute(pathname: string): boolean {
    const clean = pathname.split("?")[0].replace(/\/+$/, "");
    return TOOL_ROUTE_PREFIXES.some((prefix) => clean.startsWith(prefix) && clean.length > prefix.length);
}

export function getLocalDateKey(now: Date = new Date()): string {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function isYesterday(prevDateKey: string, currentDateKey: string): boolean {
    const [py, pm, pd] = prevDateKey.split("-").map(Number);
    const [cy, cm, cd] = currentDateKey.split("-").map(Number);
    if (!py || !pm || !pd || !cy || !cm || !cd) return false;
    const prevUtc = Date.UTC(py, pm - 1, pd);
    const currUtc = Date.UTC(cy, cm - 1, cd);
    return currUtc - prevUtc === 86_400_000;
}

export function applyToolVisit(
    prev: StoredPassportState | null,
    toolHref: string,
    todayKey: string
): StoredPassportState {
    const cleanHref = toolHref.split("?")[0].replace(/\/+$/, "");
    const baseVisited = new Set(prev?.visitedHrefs ?? []);
    baseVisited.add(cleanHref);

    if (!prev || !prev.activeDateKey) {
        return {
            visitedHrefs: Array.from(baseVisited),
            activeDateKey: todayKey,
            todayVisitedHrefs: [cleanHref],
            streakDays: 1,
        };
    }

    if (prev.activeDateKey === todayKey) {
        const todaySet = new Set(prev.todayVisitedHrefs ?? []);
        todaySet.add(cleanHref);
        return {
            visitedHrefs: Array.from(baseVisited),
            activeDateKey: todayKey,
            todayVisitedHrefs: Array.from(todaySet),
            streakDays: Math.max(1, prev.streakDays || 1),
        };
    }

    const nextStreak = isYesterday(prev.activeDateKey, todayKey)
        ? Math.max(1, prev.streakDays) + 1
        : 1;

    return {
        visitedHrefs: Array.from(baseVisited),
        activeDateKey: todayKey,
        todayVisitedHrefs: [cleanHref],
        streakDays: nextStreak,
    };
}

export function readPassportState(todayKey: string = getLocalDateKey()): StoredPassportState {
    if (typeof window === "undefined") {
        return { visitedHrefs: [], activeDateKey: todayKey, todayVisitedHrefs: [], streakDays: 0 };
    }
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return { visitedHrefs: [], activeDateKey: todayKey, todayVisitedHrefs: [], streakDays: 0 };
        }
        const parsed = JSON.parse(raw) as Partial<StoredPassportState>;
        const visitedHrefs = Array.isArray(parsed.visitedHrefs) ? parsed.visitedHrefs : [];
        const sameDay = parsed.activeDateKey === todayKey;
        const streakStillAlive =
            sameDay || (typeof parsed.activeDateKey === "string" && isYesterday(parsed.activeDateKey, todayKey));

        return {
            visitedHrefs,
            activeDateKey: todayKey,
            todayVisitedHrefs: sameDay && Array.isArray(parsed.todayVisitedHrefs) ? parsed.todayVisitedHrefs : [],
            streakDays: streakStillAlive ? Math.max(0, Number(parsed.streakDays) || 0) : 0,
        };
    } catch {
        return { visitedHrefs: [], activeDateKey: todayKey, todayVisitedHrefs: [], streakDays: 0 };
    }
}

export function recordPassportToolVisit(pathname: string, todayKey: string = getLocalDateKey()): StoredPassportState | null {
    if (typeof window === "undefined" || !isTrackableToolRoute(pathname)) return null;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const prev = raw ? (JSON.parse(raw) as StoredPassportState) : null;
        const next = applyToolVisit(prev, pathname, todayKey);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
    } catch {
        return null;
    }
}
