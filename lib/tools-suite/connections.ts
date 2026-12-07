export type ConnectionTier = 0 | 1 | 2 | 3;

export interface ConnectionGroup {
    tier: ConnectionTier;
    tierLabel: "Straightforward" | "Moderate" | "Tricky" | "Expert";
    category: string;
    words: [string, string, string, string];
}

export interface ConnectionPuzzle {
    id: string;
    title: string;
    groups: [ConnectionGroup, ConnectionGroup, ConnectionGroup, ConnectionGroup];
}

export const CONNECTION_PUZZLES: ConnectionPuzzle[] = [
    {
        id: "conn-01",
        title: "Daily Connections #1",
        groups: [
            {
                tier: 0,
                tierLabel: "Straightforward",
                category: "UNITS OF TIME",
                words: ["SECOND", "MINUTE", "DECADE", "EPOCH"],
            },
            {
                tier: 1,
                tierLabel: "Moderate",
                category: "CHESS PIECES",
                words: ["KNIGHT", "BISHOP", "ROOK", "PAWN"],
            },
            {
                tier: 2,
                tierLabel: "Tricky",
                category: "WORDS BEFORE 'BOARD'",
                words: ["KEY", "CHALK", "SPRING", "DASH"],
            },
            {
                tier: 3,
                tierLabel: "Expert",
                category: "PARTS OF THE BRAIN",
                words: ["CORTEX", "PONS", "THALAMUS", "LOBES"],
            },
        ],
    },
    {
        id: "conn-02",
        title: "Daily Connections #2",
        groups: [
            {
                tier: 0,
                tierLabel: "Straightforward",
                category: "PLANETS",
                words: ["MERCURY", "VENUS", "SATURN", "NEPTUNE"],
            },
            {
                tier: 1,
                tierLabel: "Moderate",
                category: "OPTICAL INSTRUMENTS",
                words: ["PRISM", "LENS", "MIRROR", "TELESCOPE"],
            },
            {
                tier: 2,
                tierLabel: "Tricky",
                category: "WORDS AFTER 'LIGHT'",
                words: ["HOUSE", "WEIGHT", "BULB", "YEAR"],
            },
            {
                tier: 3,
                tierLabel: "Expert",
                category: "FAMOUS MATHEMATICIANS",
                words: ["EULER", "GAUSS", "NOETHER", "TURING"],
            },
        ],
    },
    {
        id: "conn-03",
        title: "Daily Connections #3",
        groups: [
            {
                tier: 0,
                tierLabel: "Straightforward",
                category: "MUSICAL TEMPOS",
                words: ["ALLEGRO", "ADAGIO", "PRESTO", "LARGO"],
            },
            {
                tier: 1,
                tierLabel: "Moderate",
                category: "PAPER SIZES & FORMATS",
                words: ["FOLIO", "QUARTO", "LETTER", "TABLOID"],
            },
            {
                tier: 2,
                tierLabel: "Tricky",
                category: "THINGS WITH KEYS",
                words: ["PIANO", "MAP", "LOCK", "LAPTOP"],
            },
            {
                tier: 3,
                tierLabel: "Expert",
                category: "WORDS BEFORE 'WAVE'",
                words: ["BRAIN", "SHOCK", "MICRO", "HEAT"],
            },
        ],
    },
    {
        id: "conn-04",
        title: "Daily Connections #4",
        groups: [
            {
                tier: 0,
                tierLabel: "Straightforward",
                category: "GEOMETRIC SHAPES",
                words: ["RHOMBUS", "HEXAGON", "ELLIPSE", "TRAPEZOID"],
            },
            {
                tier: 1,
                tierLabel: "Moderate",
                category: "KEYBOARD MODIFIERS",
                words: ["SHIFT", "OPTION", "CONTROL", "ESCAPE"],
            },
            {
                tier: 2,
                tierLabel: "Tricky",
                category: "SYNONYMS FOR 'FAST'",
                words: ["BRISK", "NIMBLE", "SWIFT", "FLEET"],
            },
            {
                tier: 3,
                tierLabel: "Expert",
                category: "WORDS BEFORE 'POINT'",
                words: ["PIN", "FLASH", "CHECK", "FOCAL"],
            },
        ],
    },
    {
        id: "conn-05",
        title: "Daily Connections #5",
        groups: [
            {
                tier: 0,
                tierLabel: "Straightforward",
                category: "PRIMARY LABORATORY TOOLS",
                words: ["BEAKER", "PIPETTE", "CALIPER", "SCALPEL"],
            },
            {
                tier: 1,
                tierLabel: "Moderate",
                category: "CARD GAME ACTIONS",
                words: ["SHUFFLE", "DEAL", "FOLD", "TRUMP"],
            },
            {
                tier: 2,
                tierLabel: "Tricky",
                category: "WORDS AFTER 'MIND'",
                words: ["SET", "MAP", "READER", "CRAFT"],
            },
            {
                tier: 3,
                tierLabel: "Expert",
                category: "PALINDROMES",
                words: ["LEVEL", "RADAR", "CIVIC", "ROTOR"],
            },
        ],
    },
    {
        id: "conn-06",
        title: "Daily Connections #6",
        groups: [
            {
                tier: 0,
                tierLabel: "Straightforward",
                category: "ARCHITECTURAL ELEMENTS",
                words: ["ARCH", "DOME", "COLUMN", "VAULT"],
            },
            {
                tier: 1,
                tierLabel: "Moderate",
                category: "PROGRAMMING DATA TYPES",
                words: ["STRING", "BOOLEAN", "FLOAT", "TUPLE"],
            },
            {
                tier: 2,
                tierLabel: "Tricky",
                category: "WORDS BEFORE 'CLOCK'",
                words: ["STOP", "ALARM", "WALL", "BIO"],
            },
            {
                tier: 3,
                tierLabel: "Expert",
                category: "GREEK LETTERS USED IN PHYSICS",
                words: ["OMEGA", "LAMBDA", "THETA", "SIGMA"],
            },
        ],
    },
];

export interface ConnectionEvalResult {
    status: "solved" | "one-away" | "wrong";
    matchedGroup?: ConnectionGroup;
    guessTiers: ConnectionTier[];
}

export function getDailyConnectionIndex(dateKey: string): number {
    let hash = 0;
    for (let i = 0; i < dateKey.length; i++) {
        hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
    }
    return hash % CONNECTION_PUZZLES.length;
}

export function shuffleWordsDeterministically(words: string[], seedStr: string): string[] {
    const arr = [...words];
    let seed = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
        seed ^= seedStr.charCodeAt(i);
        seed = Math.imul(seed, 16777619);
    }
    for (let i = arr.length - 1; i > 0; i--) {
        seed = Math.imul(seed ^ (seed >>> 15), 2246822507) >>> 0;
        const j = seed % (i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

export function evaluateConnectionGuess(
    puzzle: ConnectionPuzzle,
    selectedWords: string[]
): ConnectionEvalResult {
    const selectedSet = new Set(selectedWords.map((w) => w.toUpperCase()));
    const wordToTier = new Map<string, ConnectionTier>();
    for (const g of puzzle.groups) {
        for (const w of g.words) {
            wordToTier.set(w.toUpperCase(), g.tier);
        }
    }

    const guessTiers = selectedWords.map((w) => wordToTier.get(w.toUpperCase()) ?? 0);

    let maxOverlap = 0;
    for (const group of puzzle.groups) {
        const overlap = group.words.filter((w) => selectedSet.has(w.toUpperCase())).length;
        if (overlap === 4) {
            return { status: "solved", matchedGroup: group, guessTiers };
        }
        if (overlap > maxOverlap) maxOverlap = overlap;
    }

    if (maxOverlap === 3) {
        return { status: "one-away", guessTiers };
    }
    return { status: "wrong", guessTiers };
}

const TIER_EMOJIS: Record<ConnectionTier, string> = {
    0: "🟨",
    1: "🟩",
    2: "🟦",
    3: "🟪",
};

export function formatConnectionsShareCard(
    puzzleTitle: string,
    history: ConnectionTier[][],
    won: boolean
): string {
    const rows = history.map((tiers) => tiers.map((t) => TIER_EMOJIS[t]).join(""));
    return [
        `Reflextry ${puzzleTitle} ${won ? "✅" : "❌"}`,
        ...rows,
        `https://www.reflextry.com/puzzles/connections`,
    ].join("\n");
}
