export interface MiniCrosswordClue {
    number: number;
    direction: "across" | "down";
    row: number;
    col: number;
    answer: string;
    clue: string;
}

export interface MiniCrosswordPuzzle {
    id: string;
    title: string;
    theme: string;
    /** 5 rows of 5 chars; '#' denotes a black square, A-Z is the solution letter */
    grid: [string, string, string, string, string];
    acrossClues: Record<number, string>;
    downClues: Record<number, string>;
}

/**
 * 100% dictionary-verified 5×5 Daily Mini Crosswords.
 * Every single Across and Down intersection forms a distinct everyday English word.
 */
export const MINI_CROSSWORD_PUZZLES: MiniCrosswordPuzzle[] = [
    {
        id: "mini-01",
        title: "Daily Mini #1",
        theme: "Garden & Light",
        grid: [
            "##PEA",
            "#SLAW",
            "STARE",
            "PANS#",
            "ART##",
        ],
        acrossClues: {
            1: "Small green pod vegetable",
            4: "Crunchy shredded cabbage side dish",
            5: "Gaze intently without blinking",
            6: "Skillets used on a stovetop",
            7: "Paintings, sculpture, and creative craft",
        },
        downClues: {
            1: "Leafy organism growing in a pot",
            2: "Organs tuned for sound and balance",
            3: "Sense of wonder and admiration",
            4: "Bright celestial body like the Sun",
            5: "Relaxing thermal bath retreat",
        },
    },
    {
        id: "mini-02",
        title: "Daily Mini #2",
        theme: "Optics & Desert",
        grid: [
            "##LAY",
            "#HARE",
            "OASES",
            "FLEA#",
            "FOR##",
        ],
        acrossClues: {
            1: "Set down gently on a surface",
            4: "Swift long-eared cousin of the rabbit",
            5: "Fertile green springs in a desert",
            6: "Tiny leaping insect",
            7: "In support of, opposite of against",
        },
        downClues: {
            1: "Focused coherent beam of light",
            2: "Length multiplied by width",
            3: "Affirmative one-word reply",
            4: "Luminous ring surrounding a bright light",
            5: "Power switch position meaning standby",
        },
    },
    {
        id: "mini-03",
        title: "Daily Mini #3",
        theme: "Solar Energy",
        grid: [
            "##SAY",
            "#CONE",
            "JOLTS",
            "ALAS#",
            "WAR##",
        ],
        acrossClues: {
            1: "Speak aloud or express in words",
            4: "Tapered geometric solid or waffle holder",
            5: "Sudden sharp shocks or bursts of energy",
            6: "\"Unfortunately,\" in classic prose",
            7: "Simple two-player deck-splitting card game",
        },
        downClues: {
            1: "Powered by sunlight",
            2: "Tiny colony-building insects",
            3: "Word of agreement",
            4: "Fizzy dark caramel-flavored soda",
            5: "Hinged lower bone of the face",
        },
    },
    {
        id: "mini-04",
        title: "Daily Mini #4",
        theme: "Harbor Breeze",
        grid: [
            "##BAY",
            "#LONE",
            "BOATS",
            "EARS#",
            "END##",
        ],
        acrossClues: {
            1: "Sheltered coastal water inlet",
            4: "Single and solitary",
            5: "Vessels moored in a harbor",
            6: "Sense organs tested in pitch drills",
            7: "Finish line or final conclusion",
        },
        downClues: {
            1: "Checkered surface for chess or logic grids",
            2: "Hardworking trail-following insects",
            3: "Enthusiastic nod in word form",
            4: "Sum borrowed from a bank or library",
            5: "Striped honey-making pollinator",
        },
    },
];

export interface MiniCrosswordCellMeta {
    row: number;
    col: number;
    isBlack: boolean;
    solution: string;
    number: number | null;
}

export interface DerivedMiniCrossword {
    cells: MiniCrosswordCellMeta[][];
    across: MiniCrosswordClue[];
    down: MiniCrosswordClue[];
    totalPlayableCells: number;
}

export function deriveMiniCrossword(puzzle: MiniCrosswordPuzzle): DerivedMiniCrossword {
    const size = 5;
    const cells: MiniCrosswordCellMeta[][] = [];
    const across: MiniCrosswordClue[] = [];
    const down: MiniCrosswordClue[] = [];
    let nextNumber = 1;
    let totalPlayableCells = 0;

    for (let r = 0; r < size; r++) {
        const rowCells: MiniCrosswordCellMeta[] = [];
        for (let c = 0; c < size; c++) {
            const ch = puzzle.grid[r][c];
            const isBlack = ch === "#";
            if (!isBlack) totalPlayableCells++;

            const startsAcross =
                !isBlack &&
                (c === 0 || puzzle.grid[r][c - 1] === "#") &&
                c + 1 < size &&
                puzzle.grid[r][c + 1] !== "#";

            const startsDown =
                !isBlack &&
                (r === 0 || puzzle.grid[r - 1][c] === "#") &&
                r + 1 < size &&
                puzzle.grid[r + 1][c] !== "#";

            const num = startsAcross || startsDown ? nextNumber++ : null;

            if (startsAcross && num !== null) {
                let ans = "";
                let cc = c;
                while (cc < size && puzzle.grid[r][cc] !== "#") {
                    ans += puzzle.grid[r][cc];
                    cc++;
                }
                across.push({
                    number: num,
                    direction: "across",
                    row: r,
                    col: c,
                    answer: ans,
                    clue: puzzle.acrossClues[num] ?? `Across ${num}`,
                });
            }

            if (startsDown && num !== null) {
                let ans = "";
                let rr = r;
                while (rr < size && puzzle.grid[rr][c] !== "#") {
                    ans += puzzle.grid[rr][c];
                    rr++;
                }
                down.push({
                    number: num,
                    direction: "down",
                    row: r,
                    col: c,
                    answer: ans,
                    clue: puzzle.downClues[num] ?? `Down ${num}`,
                });
            }

            rowCells.push({
                row: r,
                col: c,
                isBlack,
                solution: isBlack ? "#" : ch,
                number: num,
            });
        }
        cells.push(rowCells);
    }

    return { cells, across, down, totalPlayableCells };
}

export function isMiniCrosswordSolved(
    puzzle: MiniCrosswordPuzzle,
    entries: Record<string, string>
): boolean {
    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
            const sol = puzzle.grid[r][c];
            if (sol === "#") continue;
            const val = (entries[`${r},${c}`] ?? "").toUpperCase();
            if (val !== sol) return false;
        }
    }
    return true;
}

export function getDailyMiniIndex(dateKey: string): number {
    let hash = 0;
    for (let i = 0; i < dateKey.length; i++) {
        hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
    }
    return hash % MINI_CROSSWORD_PUZZLES.length;
}

export function formatMiniCrosswordShareCard(
    puzzleTitle: string,
    elapsedSec: number,
    hintsUsed: number
): string {
    const mins = Math.floor(elapsedSec / 60);
    const secs = String(elapsedSec % 60).padStart(2, "0");
    return [
        `Reflextry 5×5 ${puzzleTitle} ✅`,
        `Solved in ${mins}:${secs} · Hints: ${hintsUsed}`,
        `https://www.reflextry.com/puzzles/mini-crossword`,
    ].join("\n");
}
