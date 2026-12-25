import type { Metadata } from "next";
import { generateSEOMetadata } from "@/components/SEO";

export type PuzzleId =
    | "sumbreak"
    | "wend"
    | "patches"
    | "mini-sudoku"
    | "zip"
    | "tango"
    | "queens"
    | "pinpoint"
    | "crossclimb"
    | "nonogram"
    | "sudoku"
    | "word-search"
    | "kakuro"
    | "hashi"
    | "minesweeper"
    | "anagram";

export type PuzzleGroup = "logic" | "word" | "spatial";

export interface PuzzleMetaEntry {
    id: PuzzleId;
    title: string;
    shortTitle: string;
    tagline: string;
    description: string;
    group: PuzzleGroup;
    groupLabel: string;
    path: string;
    accentColor: string;
    accentBg: string;
    accentBorder: string;
    accentText: string;
    keywords: string[];
    rules: string[];
    guidePoints: string[];
    faqs: { question: string; answer: string }[];
    levelCount: number;
}

export const PUZZLES_META: Record<PuzzleId, PuzzleMetaEntry> = {
    queens: {
        id: "queens",
        title: "Queens Logic Puzzle — 1,200+ Daily Levels | Reflextry",
        shortTitle: "Queens",
        tagline: "Place one queen per row, column, and colored region without conflicts.",
        description:
            "Play 1,200+ deterministic Queens logic boards from 5×5 Warmup to 9×9 Grandmaster. Place one queen per row, column, and region with zero touching squares.",
        group: "logic",
        groupLabel: "Logic Grid",
        path: "/puzzles/queens",
        accentColor: "#4338CA",
        accentBg: "bg-indigo-50",
        accentBorder: "border-indigo-200",
        accentText: "text-indigo-700",
        keywords: [
            "queens puzzle online",
            "queens logic puzzle free",
            "star battle logic puzzle",
            "daily queens puzzle unlimited",
            "region queens grid game",
        ],
        rules: [
            "Place exactly one Queen in every row, every column, and every colored region.",
            "No two Queens may touch horizontally, vertically, or diagonally.",
            "Tap once to mark X (ruled out), tap twice to place a Queen, or drag to paint X marks.",
        ],
        guidePoints: [
            "Start with single-row or single-column colored regions to eliminate entire lines immediately.",
            "Enable Auto-X to automatically rule out conflicting rows, columns, and adjacent diagonal squares when you place a Queen.",
            "Advance from 5×5 Warmup boards up to 9×9 Grandmaster layouts across 1,200 deterministic levels.",
        ],
        faqs: [
            {
                question: "How does Queens differ from classic N-Queens chess?",
                answer:
                    "In this Queens logic puzzle, queens cannot share a row, column, or colored region, and they cannot touch in any of the 8 surrounding adjacent squares (including immediate diagonals)—rather than attacking across entire long diagonals.",
            },
            {
                question: "How many Queens levels can I play for free?",
                answer:
                    "You can play 1,200+ deterministic Queens boards ranging from 5×5 Warmup up to 9×9 Grandmaster, plus a fresh Daily Queens challenge every day with zero sign-up required.",
            },
            {
                question: "How are Queens boards generated and checked?",
                answer:
                    "Each board starts from a valid non-touching queen placement and grows connected color regions around it, with Auto-X and live conflict highlights while you deduce.",
            },
        ],
        levelCount: 1200,
    },
    tango: {
        id: "tango",
        title: "Tango Binary Logic — 1,200+ Sun & Moon Grids | Reflextry",
        shortTitle: "Tango",
        tagline: "Balance Suns and Moons per row and column with no three adjacent.",
        description:
            "Play 1,200+ Tango binary deduction puzzles. Fill every row and column with equal Suns and Moons, no three in a row, while obeying every = and × clue.",
        group: "logic",
        groupLabel: "Logic Grid",
        path: "/puzzles/tango",
        accentColor: "#D97706",
        accentBg: "bg-amber-50",
        accentBorder: "border-amber-200",
        accentText: "text-amber-700",
        keywords: [
            "tango puzzle online",
            "sun moon logic game",
            "binairo takuzu puzzle",
            "daily tango game unlimited",
            "binary deduction puzzle",
        ],
        rules: [
            "Every row and column must contain an equal number of Suns and Moons.",
            "Never place more than two identical symbols directly next to each other.",
            "Cells joined by = must match; cells joined by × must be opposite symbols.",
        ],
        guidePoints: [
            "Look for two identical adjacent tokens or a sandwich pattern (Sun · empty · Sun) to deduce forced opposites.",
            "Use = and × boundary clues early—an = clue next to an existing token immediately forces both neighbors.",
            "Real-time rule diagnostics pinpoint the exact row, column, or clue if a contradiction appears.",
        ],
        faqs: [
            {
                question: "What do the = and × symbols mean in Tango?",
                answer:
                    "An = sign between two adjacent squares means both cells must hold the same symbol (both Suns or both Moons). An × sign means the two cells must hold opposite symbols.",
            },
            {
                question: "Is Tango the same as Binairo or Takuzu?",
                answer:
                    "Tango builds on Binairo/Takuzu binary logic—equal Suns and Moons per row and column with no three identical tokens in a row—and adds relational = and × edge clues for richer deduction.",
            },
            {
                question: "Can I play unlimited Tango puzzles after the daily board?",
                answer:
                    "Yes. Beyond today's shared Daily Tango puzzle, you have instant access to 1,200+ progressive 6×6 and 8×8 boards with progress and star ratings saved locally.",
            },
        ],
        levelCount: 1200,
    },
    zip: {
        id: "zip",
        title: "Zip Path Puzzle — 1,200+ Full-Grid Trails | Reflextry",
        shortTitle: "Zip",
        tagline: "Draw one continuous path through numbered checkpoints filling every cell.",
        description:
            "Connect numbered checkpoints in order with a single unbroken path that visits every cell on the board. 1,200+ daily and tiered Zip puzzles with wall obstacles.",
        group: "spatial",
        groupLabel: "Spatial Path",
        path: "/puzzles/zip",
        accentColor: "#059669",
        accentBg: "bg-emerald-50",
        accentBorder: "border-emerald-200",
        accentText: "text-emerald-700",
        keywords: [
            "zip puzzle game online",
            "hamiltonian path puzzle",
            "numberlink fill grid game",
            "daily zip game unlimited",
            "path logic puzzle",
        ],
        rules: [
            "Start at checkpoint 1 and draw one unbroken orthogonal path to the final number.",
            "Pass through every numbered checkpoint in strict ascending order.",
            "Visit every single cell on the grid without crossing walls or revisiting cells.",
        ],
        guidePoints: [
            "Drag smoothly across cells or click adjacent squares; drag backwards along your trail to backtrack cleanly.",
            "Dead-end corners and walled corridors have only one way in and out—route through them before moving on.",
            "Higher tiers introduce interior walls and larger 7×7 to 8×8 Grandmaster path layouts.",
        ],
        faqs: [
            {
                question: "Do I have to fill every cell on the board to win Zip?",
                answer:
                    "Yes. A winning Zip path must start at 1, pass through every numbered checkpoint in strict ascending order, finish on the highest number, and visit 100% of grid cells.",
            },
            {
                question: "How do walls work in higher Zip tiers?",
                answer:
                    "Thick wall dividers between two cells block orthogonal movement across that edge, forcing your Hamiltonian path to route around corridors and dead ends.",
            },
            {
                question: "Can I undo or backtrack my Zip trail easily?",
                answer:
                    "Yes. Simply drag backwards over your drawn path to rewind step-by-step, click an earlier cell on your trail to jump back, or tap Undo/Reset anytime.",
            },
        ],
        levelCount: 1200,
    },
    "mini-sudoku": {
        id: "mini-sudoku",
        title: "Mini Sudoku 6×6 — 1,200+ Unique Logic Grids | Reflextry",
        shortTitle: "Mini Sudoku",
        tagline: "Fill each row, column, and 2×3 shaded region with 1 through 6 once.",
        description:
            "Master 1,200+ uniquely solvable 6×6 Mini Sudoku puzzles with pencil notes, instant conflict checks, keyboard entry, and Grandmaster difficulty tiers.",
        group: "logic",
        groupLabel: "Logic Grid",
        path: "/puzzles/mini-sudoku",
        accentColor: "#7C3AED",
        accentBg: "bg-violet-50",
        accentBorder: "border-violet-200",
        accentText: "text-violet-700",
        keywords: [
            "mini sudoku 6x6 online",
            "fast daily sudoku",
            "6x6 sudoku unlimited",
            "shaded region sudoku",
            "daily mini sudoku",
        ],
        rules: [
            "Fill every empty square with a digit from 1 to 6.",
            "Each row, each column, and each shaded 2×3 box must contain 1–6 with no repeats.",
            "Use Notes mode to mark candidate digits before locking in your deduction.",
        ],
        guidePoints: [
            "Every puzzle is verified for a single unique solution before play—never requires blind guessing.",
            "Use keys 1–6, Backspace, N (Notes), and Arrow keys for rapid desktop solving.",
            "Scan rows and 2×3 boxes with 4 or 5 filled cells first to unlock quick naked singles.",
        ],
        faqs: [
            {
                question: "Why play 6×6 Mini Sudoku instead of standard 9×9 Sudoku?",
                answer:
                    "Mini Sudoku uses the exact same pure deductive logic—rows, columns, and 2×3 shaded regions—in a brisk 1 to 3 minute format ideal for daily warmups and speed solving.",
            },
            {
                question: "Does every Mini Sudoku board have a unique solution?",
                answer:
                    "Yes. Every one of our 1,200+ grids is generated and verified to guarantee exactly one valid solution so you never face ambiguous guesswork.",
            },
            {
                question: "Are keyboard shortcuts and pencil notes supported?",
                answer:
                    "Yes. Navigate cells with Arrow keys, type 1–6 to place numbers, press N to toggle pencil candidate notes, and press Backspace to clear a square.",
            },
        ],
        levelCount: 1200,
    },
    patches: {
        id: "patches",
        title: "Patches Spatial Logic — 1,200+ Shikaku Grids | Reflextry",
        shortTitle: "Patches",
        tagline: "Partition the grid into exact shapes matching every area clue.",
        description:
            "Divide the board into non-overlapping rectangles so every patch contains one clue matching its exact cell area. 1,200+ spatial logic levels from 5×5 to 8×8.",
        group: "spatial",
        groupLabel: "Spatial Path",
        path: "/puzzles/patches",
        accentColor: "#0D9488",
        accentBg: "bg-teal-50",
        accentBorder: "border-teal-200",
        accentText: "text-teal-700",
        keywords: [
            "patches puzzle game",
            "shikaku logic puzzle online",
            "spatial area grid game",
            "rectangle partition puzzle",
            "daily spatial puzzle",
        ],
        rules: [
            "Drag across the grid to draw a rectangle for each numbered clue.",
            "Every patch must contain exactly one clue cell and have an area equal to that clue's number.",
            "Patches cannot overlap, and every square in the grid must belong to a completed patch.",
        ],
        guidePoints: [
            "Prime clues like 5 or 7 can only form 1×5 or 1×7 strips—spot their forced orientation first.",
            "Click any completed patch to remove and redraw it, or use Undo to step back.",
            "Edge and corner clues drastically restrict valid rectangle dimensions.",
        ],
        faqs: [
            {
                question: "What are the rules of the Patches (Shikaku) logic game?",
                answer:
                    "You divide the entire grid into non-overlapping rectangles or squares so that each shape contains exactly one numbered clue and covers that exact number of grid cells.",
            },
            {
                question: "What is the best starting strategy for Patches?",
                answer:
                    "Start with prime numbers (3, 5, 7) and large corner clues. Prime areas can only be 1-cell-wide strips, which quickly lock in neighboring rectangles.",
            },
            {
                question: "How many Patches grid sizes and levels are included?",
                answer:
                    "Reflextry includes 1,200+ structured levels scaling from 5×5 introductory layouts up to dense 8×8 Grandmaster spatial boards, plus a shared Daily puzzle.",
            },
        ],
        levelCount: 1200,
    },
    sumbreak: {
        id: "sumbreak",
        title: "Sumbreak Merge Puzzle — 1,200+ Number Levels | Reflextry",
        shortTitle: "Sumbreak",
        tagline: "Slide and merge identical numbers to shatter each level's target tile.",
        description:
            "Merge matching numbers across 1,200+ structured Sumbreak levels with par moves, stone obstacles, optimal-move hints, and smooth keyboard or swipe play.",
        group: "spatial",
        groupLabel: "Number Strategy",
        path: "/puzzles/sumbreak",
        accentColor: "#E11D48",
        accentBg: "bg-rose-50",
        accentBorder: "border-rose-200",
        accentText: "text-rose-700",
        keywords: [
            "sumbreak merge game",
            "number merge puzzle online",
            "2048 level puzzle",
            "math tile merge game",
            "strategy number puzzle",
        ],
        rules: [
            "Slide all tiles up, down, left, or right using Arrow keys, WASD, or touch swipe.",
            "Identical colliding numbers merge into their double (2+2=4, 4+4=8, and so on).",
            "Reach the level's target tile within the par move count to earn 3 stars.",
        ],
        guidePoints: [
            "Anchor your highest tile in a corner and build a monotonic chain along one edge.",
            "Higher tiers introduce fixed stone blockers that split lanes and demand tactical planning.",
            "Use Hint anytime to run a live lookahead evaluation of the strongest next slide.",
        ],
        faqs: [
            {
                question: "How is Sumbreak different from standard endless 2048?",
                answer:
                    "Sumbreak transforms number merging into 1,200+ structured levels with specific target tiles, par move goals for 3-star mastery, stone blocker obstacles, and a Daily challenge.",
            },
            {
                question: "How do stone obstacles affect sliding in Sumbreak?",
                answer:
                    "Stone cells are fixed barriers that never move or merge. Tiles stop flush against stones, letting you trap and merge values in mid-board pockets.",
            },
            {
                question: "How does the Sumbreak optimal-move Hint work?",
                answer:
                    "Clicking Hint runs a real-time lookahead evaluation across all four directions—scoring monotonicity, empty spaces, and merge chains—to suggest your highest-value slide.",
            },
        ],
        levelCount: 1200,
    },
    wend: {
        id: "wend",
        title: "Wend Word Weave — 1,200+ Full-Grid Puzzles | Reflextry",
        shortTitle: "Wend",
        tagline: "Weave through connected letters so every letter in the grid is used once.",
        description:
            "Trace adjacent letters to uncover hidden words and consume every single tile on the board once. 1,200+ guaranteed-solvable Wend word-weave levels.",
        group: "word",
        groupLabel: "Word & Trivia",
        path: "/puzzles/wend",
        accentColor: "#2563EB",
        accentBg: "bg-blue-50",
        accentBorder: "border-blue-200",
        accentText: "text-blue-700",
        keywords: [
            "wend word game online",
            "word weave grid puzzle",
            "connect letters once game",
            "strands style word puzzle",
            "daily word grid game",
        ],
        rules: [
            "Connect horizontally, vertically, or diagonally adjacent letters to trace hidden words.",
            "Every single letter in the grid belongs to exactly one target word—no leftover tiles.",
            "Drag across letters or click tile-by-tile and press Submit Word to lock in a match.",
        ],
        guidePoints: [
            "Check the theme clue at the top of the board to spot domain vocabulary right away.",
            "Found words stay highlighted in their own editorial color so remaining letter islands stand out.",
            "Use Hint to spotlight the starting letter or full path of an unfound word.",
        ],
        faqs: [
            {
                question: "Can letter paths move diagonally in Wend?",
                answer:
                    "Yes. You can connect any horizontally, vertically, or diagonally adjacent letter tile, and paths can twist in any direction without reusing the same square twice.",
            },
            {
                question: "Are there any unused decoy letters on a Wend board?",
                answer:
                    "No. Every single tile in the grid is part of one of the hidden theme words—using every remaining letter cleanly is a core deduction clue.",
            },
            {
                question: "How many Wend word-weave themes and levels exist?",
                answer:
                    "You can play 1,200+ deterministic, guaranteed-partitioned Wend puzzles spanning dozens of curated themes, plus a fresh Daily board every 24 hours.",
            },
        ],
        levelCount: 1200,
    },
    pinpoint: {
        id: "pinpoint",
        title: "Pinpoint Word Association — 1,200+ Clue Rounds | Reflextry",
        shortTitle: "Pinpoint",
        tagline: "Deduce the shared category behind up to five clues in minimal reveals.",
        description:
            "Test lateral thinking across 1,200+ Pinpoint word association puzzles. Deduce the hidden category behind 5 progressive clues in minimal reveals.",
        group: "word",
        groupLabel: "Word & Trivia",
        path: "/puzzles/pinpoint",
        accentColor: "#9333EA",
        accentBg: "bg-purple-50",
        accentBorder: "border-purple-200",
        accentText: "text-purple-700",
        keywords: [
            "pinpoint word game online",
            "guess the category puzzle",
            "5 clues word association",
            "daily pinpoint unlimited",
            "lateral thinking word game",
        ],
        rules: [
            "Start with 1 revealed clue word and guess the shared theme connecting all five clues.",
            "Each incorrect guess—or tapping Reveal Next Clue—uncovers the next clue word (up to 5).",
            "Solve in fewer clues to earn higher stars (Clue 1–2 = 3 stars, Clue 3–4 = 2 stars).",
        ],
        guidePoints: [
            "Think broadly on Clue 1: consider phrases, wordplay ('Words before ...'), science, geography, and pop culture.",
            "Smart answer matching accepts close phrasing and common synonyms automatically.",
            "Advance through 1,200+ curated and lateral-association puzzles spanning Warmup to Grandmaster tiers.",
        ],
        faqs: [
            {
                question: "How is scoring calculated in Pinpoint?",
                answer:
                    "Solving on Clue 1 or Clue 2 awards 3 stars, solving on Clue 3 or Clue 4 awards 2 stars, and solving on the 5th clue awards 1 star.",
            },
            {
                question: "Do I have to type the exact wording of the category?",
                answer:
                    "No. Pinpoint uses tolerant phrase matching that accepts common synonyms, plural forms, and close natural phrasing automatically.",
            },
            {
                question: "How many Pinpoint rounds can I play in one day?",
                answer:
                    "In addition to today's Daily Pinpoint round, you can play through 1,200+ unlocked lateral-thinking rounds anytime with zero paywall.",
            },
        ],
        levelCount: 1200,
    },
    crossclimb: {
        id: "crossclimb",
        title: "Crossclimb Word Ladder — 1,200+ Trivia Rungs | Reflextry",
        shortTitle: "Crossclimb",
        tagline: "Solve clues and order 1-letter-different rungs to unlock top & bottom.",
        description:
            "Play 1,200+ Crossclimb word ladders. Solve 5 middle clues, order rungs so adjacent words differ by one letter, then crack the top and bottom words.",
        group: "word",
        groupLabel: "Word & Trivia",
        path: "/puzzles/crossclimb",
        accentColor: "#B45309",
        accentBg: "bg-orange-50",
        accentBorder: "border-orange-200",
        accentText: "text-orange-700",
        keywords: [
            "crossclimb game online",
            "trivia word ladder puzzle",
            "one letter different word game",
            "daily crossclimb unlimited",
            "daily word ladder game",
        ],
        rules: [
            "Phase 1: Solve all 5 middle word clues (each word is the same length).",
            "Phase 2: Reorder the 5 solved words so each consecutive rung changes by exactly one letter.",
            "Phase 3: Once locked in ladder order, solve the unlocked Top and Bottom clues to win.",
        ],
        guidePoints: [
            "Use the up/down arrows or drag handles during Phase 2 to align adjacent 1-letter transitions.",
            "Green connectors light up between rungs whenever two adjacent words differ by exactly one letter.",
            "Every one of the 1,200+ ladders is graph-verified against real English vocabulary.",
        ],
        faqs: [
            {
                question: "How do the three phases of Crossclimb work?",
                answer:
                    "First, answer 5 trivia clues to uncover the middle words. Second, reorder those 5 words so each adjacent pair differs by exactly one letter. Third, unlock and solve the Top and Bottom bookend words.",
            },
            {
                question: "Can I reorder the ladder in reverse order?",
                answer:
                    "Yes. Both forward and reversed valid 1-letter chains lock the ladder cleanly, and the top and bottom clues automatically align to the endpoints you built.",
            },
            {
                question: "Are all 1,200+ Crossclimb ladders verified real words?",
                answer:
                    "Yes. Every ladder is deterministically graph-verified so each rung is a valid English word with an exact single-letter step to its neighbors.",
            },
        ],
        levelCount: 1200,
    },
    nonogram: {
        id: "nonogram",
        title: "Free Daily Nonogram — Picture Logic Puzzle | Reflextry",
        shortTitle: "Nonogram",
        tagline: "Use row and column run clues to reveal the verified hidden picture grid.",
        description:
            "Solve free 5×5 and 10×10 Daily Nonogram puzzles online with unique-solution verification, Fill and Empty toggles, logic hints, and untimed practice.",
        group: "logic",
        groupLabel: "Logic Grid",
        path: "/puzzles/nonogram",
        accentColor: "#1E40AF",
        accentBg: "bg-blue-50",
        accentBorder: "border-blue-200",
        accentText: "text-blue-800",
        keywords: [
            "daily nonogram online",
            "picross picture logic puzzle",
            "5x5 nonogram free",
            "10x10 nonogram solver",
            "nonogram logic game",
        ],
        rules: [
            "Row and column numbers tell you the lengths of consecutive filled runs in that order.",
            "Separate every filled run in the same line by at least one empty cell.",
            "Use Fill and Empty modes or keyboard arrows and Space/X to mark every square cleanly.",
        ],
        guidePoints: [
            "Look for overlap in long runs first: a 3 clue in a 5-cell line always fills the center cell.",
            "Mark known empty cells with X so crossing lines immediately narrow down remaining possibilities.",
            "Every puzzle is checked with an independent solver to verify a unique binary grid solution.",
        ],
        faqs: [
            {
                question: "What does a Nonogram clue number mean?",
                answer:
                    "Each number gives the length of a consecutive group of filled squares in that row or column, separated from adjacent runs by one or more empty squares.",
            },
            {
                question: "Are the Daily Nonogram grids verified for a unique solution?",
                answer:
                    "Yes. Every generated Nonogram board passes an independent line-constraint and backtracking counter that rejects grids with multiple solutions.",
            },
            {
                question: "How do I play Nonogram comfortably on mobile?",
                answer:
                    "Switch between Fill and Empty using the explicit mode buttons above the board—no right-click or long-press required.",
            },
        ],
        levelCount: 1200,
    },
    sudoku: {
        id: "sudoku",
        title: "9×9 Sudoku Online — Daily & Practice Grids | Reflextry",
        shortTitle: "Classic Sudoku",
        tagline: "Fill each row, column, and 3×3 box with digits 1 through 9 without repeats.",
        description:
            "Play classic 9×9 Sudoku online with Daily and 1,200+ practice boards, pencil candidate notes, single-solution verification, and step-by-step logic hints.",
        group: "spatial",
        groupLabel: "Number Grid",
        path: "/puzzles/sudoku",
        accentColor: "#047857",
        accentBg: "bg-emerald-50",
        accentBorder: "border-emerald-200",
        accentText: "text-emerald-800",
        keywords: [
            "classic 9x9 sudoku online",
            "daily sudoku free",
            "sudoku with pencil notes",
            "unique solution sudoku",
            "9x9 number puzzle",
        ],
        rules: [
            "Fill every empty cell so each row, column, and 3×3 box holds digits 1 to 9 exactly once.",
            "Locked given digits from the starting board cannot be changed.",
            "Use Pencil Notes mode to track candidate digits separately from final entries.",
        ],
        guidePoints: [
            "Scan rows, columns, and boxes for naked singles where only one digit remains legal.",
            "Look for hidden singles where a digit fits only one cell inside a row, column, or 3×3 region.",
            "Distinct from 6×6 Mini Sudoku: classic 9×9 adds deeper cross-box interactions and full 1–9 sets.",
        ],
        faqs: [
            {
                question: "How is 9×9 Sudoku different from Mini Sudoku?",
                answer:
                    "Classic Sudoku uses a full 9×9 grid divided into nine 3×3 boxes with digits 1–9, whereas Mini Sudoku uses smaller 6×6 grids with digits 1–6.",
            },
            {
                question: "Do pencil notes count as solved digits?",
                answer:
                    "No. Candidate pencil notes stay completely separate from final cell values and are helpful scratch marks only.",
            },
            {
                question: "Is every generated 9×9 Sudoku guaranteed to have one unique solution?",
                answer:
                    "Yes. Every clue removal step is verified with an independent MRV solver capped at 2 solutions to reject ambiguous boards.",
            },
        ],
        levelCount: 1200,
    },
    "word-search": {
        id: "word-search",
        title: "Native Word Search — Multilingual Daily Puzzles | Reflextry",
        shortTitle: "Word Search",
        tagline: "Locate curated native-language words horizontally, vertically, or diagonally.",
        description:
            "Play curated Native Word Search puzzles across 16 languages with grapheme-aware letter grids, tap or keyboard path selection, and directional hints.",
        group: "word",
        groupLabel: "Native Word Grid",
        path: "/puzzles/word-search",
        accentColor: "#B45309",
        accentBg: "bg-amber-50",
        accentBorder: "border-amber-200",
        accentText: "text-amber-800",
        keywords: [
            "word search puzzle online",
            "multilingual word search",
            "daily word search free",
            "sopa de letras online",
            "native vocabulary word grid",
        ],
        rules: [
            "Find every listed theme word along a straight line of adjacent squares.",
            "Words may run horizontally, vertically, or diagonally in forward or reverse order.",
            "Drag across letters, tap start then end cells, or use keyboard arrows + Space to select.",
        ],
        guidePoints: [
            "Scan for the rarest starting letter or unique grapheme pair in each hidden word first.",
            "Switch between languages anytime; each language uses its own curated vocabulary rather than literal translations.",
            "Compare completion times within the same language and board theme rather than across scripts.",
        ],
        faqs: [
            {
                question: "How do I select a word without dragging?",
                answer:
                    "Click or tap the first letter of the word and then tap the last letter—if the straight path matches a listed word, it is marked found automatically.",
            },
            {
                question: "Are non-English word searches translated literally from English?",
                answer:
                    "No. Each supported language uses curated native vocabulary themes segmented by grapheme clusters for its writing system.",
            },
            {
                question: "Can I compare Word Search times across different languages?",
                answer:
                    "Character density and script complexity differ per language, so compare your repeat sessions inside the same language and board.",
            },
        ],
        levelCount: 1200,
    },
    kakuro: {
        id: "kakuro",
        title: "Daily Kakuro — Cross Sums Number Puzzle | Reflextry",
        shortTitle: "Kakuro",
        tagline: "Fill crossing horizontal and vertical runs with unique digits 1–9 matching each sum.",
        description:
            "Solve verified Kakuro cross-sums puzzles online with diagonal sum clues, unique digit constraints, assisted combination hints, and pencil candidate notes.",
        group: "spatial",
        groupLabel: "Cross Sums",
        path: "/puzzles/kakuro",
        accentColor: "#6D28D9",
        accentBg: "bg-violet-50",
        accentBorder: "border-violet-200",
        accentText: "text-violet-800",
        keywords: [
            "kakuro puzzle online",
            "cross sums game free",
            "daily kakuro puzzle",
            "unique solution kakuro",
            "math logic grid",
        ],
        rules: [
            "Place digits 1 through 9 inside white cells so each run totals its clue.",
            "No digit may repeat within the same continuous horizontal or vertical run.",
            "Top-right triangles give the across sum; bottom-left triangles give the down sum.",
        ],
        guidePoints: [
            "Start with short unique sums like 3 in two cells (1+2) or 4 in two cells (1+3), where 2+2 is invalid.",
            "Use Assisted Mode to preview valid non-repeating digit combinations for the selected cell's run.",
            "Intersect horizontal and vertical combination sets to lock forced digits early.",
        ],
        faqs: [
            {
                question: "Why cannot a 2-cell Kakuro sum of 4 use 2 and 2?",
                answer:
                    "Standard Kakuro forbids repeated digits within any single horizontal or vertical sum run, so a 2-cell sum of 4 must be 1 and 3.",
            },
            {
                question: "How is Kakuro different from Sudoku?",
                answer:
                    "Both prevent repeated digits inside constrained groups, but Kakuro matches arithmetic run sums instead of fixed 9-cell rows, columns, and boxes.",
            },
            {
                question: "Are the Kakuro grids verified for a unique solution?",
                answer:
                    "Yes. Every board passes an independent crossing-run backtracking check limited to 2 solutions so only unique grids are served.",
            },
        ],
        levelCount: 1200,
    },
    hashi: {
        id: "hashi",
        title: "Hashi Bridges Logic Puzzle Online | Reflextry",
        shortTitle: "Hashi Bridges",
        tagline: "Connect all numbered islands into one network with single or double orthogonal bridges.",
        description:
            "Play Hashi (Bridges) online: connect numbered islands with non-crossing horizontal or vertical bridges so every island degree matches and forms one graph.",
        group: "logic",
        groupLabel: "Graph Logic",
        path: "/puzzles/hashi",
        accentColor: "#0F766E",
        accentBg: "bg-teal-50",
        accentBorder: "border-teal-200",
        accentText: "text-teal-800",
        keywords: [
            "hashi bridges puzzle",
            "hashiwokakero online",
            "bridges logic game free",
            "daily hashi puzzle",
            "island bridge puzzle",
        ],
        rules: [
            "Connect pairs of islands using straight horizontal or vertical bridges (0, 1, or 2 parallel).",
            "Bridges cannot cross each other or pass through another island.",
            "Every island's connected bridge count must equal its number, and all islands must form one connected group.",
        ],
        guidePoints: [
            "Satisfying each island's degree is necessary but not sufficient—always check whole-board connectivity.",
            "Corner 3s with only two neighbors and high-degree islands (6, 7, 8) often force immediate bridges.",
            "Select an island and pick an adjacent neighbor button or tap a neighbor directly to cycle 0 → 1 → 2 bridges.",
        ],
        faqs: [
            {
                question: "Why isn't my Hashi solved when all islands show green counts?",
                answer:
                    "Hashi also requires every island to be connected into one single network—two isolated loops with matching local counts do not solve the puzzle.",
            },
            {
                question: "Can bridges run diagonally or cross over another bridge?",
                answer:
                    "No. All bridges must be strictly horizontal or vertical between direct line-of-sight neighbors without crossing any bridge or island.",
            },
            {
                question: "How can I place bridges without dragging on mobile?",
                answer:
                    "Select any island, then tap an adjacent highlighted neighbor island or use the directional bridge action buttons to cycle 0, 1, or 2 bridges.",
            },
        ],
        levelCount: 1200,
    },
    minesweeper: {
        id: "minesweeper",
        title: "Daily Minesweeper — Classic & No-Guess Modes | Reflextry",
        shortTitle: "Minesweeper",
        tagline: "Clear all safe cells using adjacent mine counts without triggering hidden mines.",
        description:
            "Play Daily Minesweeper online with guaranteed safe first click, zero-cell flood-fill, explicit Reveal/Flag touch toggle, and Verified No-Guess logic mode.",
        group: "logic",
        groupLabel: "Deduction Grid",
        path: "/puzzles/minesweeper",
        accentColor: "#B42318",
        accentBg: "bg-rose-50",
        accentBorder: "border-rose-200",
        accentText: "text-rose-800",
        keywords: [
            "minesweeper online free",
            "no guess minesweeper",
            "daily minesweeper puzzle",
            "minesweeper keyboard controls",
            "logic minefield game",
        ],
        rules: [
            "Reveal every safe cell on the grid without uncovering a hidden mine.",
            "Each revealed number shows how many mines lie in its 8 surrounding neighbor cells.",
            "Use the Flag toggle, right-click, or press F to mark suspected mines safely on any device.",
        ],
        guidePoints: [
            "A 1 next to a single unrevealed neighbor guarantees that neighbor is a mine.",
            "Once an adjacent clue already has all its mines flagged, its other untouched neighbors are safe to reveal.",
            "Use No-Guess Mode when you want boards verified by an inference solver to finish without blind coin-flips.",
        ],
        faqs: [
            {
                question: "What is the difference between Classic and Verified No-Guess Minesweeper?",
                answer:
                    "Classic Minesweeper places mines uniformly with a guaranteed safe opening area, whereas Verified No-Guess boards are tested with an inference solver so every step from the safe opening can be deduced logically.",
            },
            {
                question: "Do I need to place every flag to win?",
                answer:
                    "No—winning requires revealing every non-mine square cleanly without uncovering a mine; flags are a visual marker to help deduction.",
            },
            {
                question: "How do I flag mines on a touchscreen?",
                answer:
                    "Tap the Reveal / Flag mode toggle above the grid to place or remove flags with a single tap—no long-press needed.",
            },
        ],
        levelCount: 1200,
    },
    anagram: {
        id: "anagram",
        title: "Daily Word Scramble & Anagrams in 16 Languages | Reflextry",
        shortTitle: "Word Scramble",
        tagline: "Reorder native letter tiles to form valid themed words across 16 languages.",
        description:
            "Play Daily Word Scramble and Native Anagram puzzles across 16 languages with grapheme-safe tiles, alternative valid word acceptance, and untimed practice.",
        group: "word",
        groupLabel: "Word Scramble",
        path: "/puzzles/anagram",
        accentColor: "#0369A1",
        accentBg: "bg-sky-50",
        accentBorder: "border-sky-200",
        accentText: "text-sky-800",
        keywords: [
            "word scramble game online",
            "daily anagram puzzle",
            "native word scramble",
            "unscramble letters game",
            "multilingual anagram puzzle",
        ],
        rules: [
            "Arrange every scrambled letter tile into a valid target word matching the clue.",
            "Tap tiles or type directly on your keyboard to fill or remove positions.",
            "Valid listed alternative anagrams from the same letter multiset are also accepted.",
        ],
        guidePoints: [
            "Look for common prefixes, suffixes, or syllable blocks before arranging individual letters.",
            "Use the Shuffle button when a visual letter order stalls your pattern recognition.",
            "Switch languages to play native vocabulary sets tailored to each script cleanly.",
        ],
        faqs: [
            {
                question: "What if the scrambled letters form another valid word?",
                answer:
                    "Our validator compares normalized grapheme multisets against all accepted words in the active puzzle list, so valid alternate anagrams in the dictionary count.",
            },
            {
                question: "Are tiles safe for accents and non-Latin scripts?",
                answer:
                    "Yes. Letter scrambling and comparisons split text into Unicode grapheme clusters so accented characters and syllables remain intact.",
            },
            {
                question: "Can I practice without a timer pressure?",
                answer:
                    "Yes. Use Untimed focus mode or take hints whenever needed while tracking completed rounds locally.",
            },
        ],
        levelCount: 1200,
    },
};

export const PUZZLES_HUB_FAQS: { question: string; answer: string }[] = [
    {
        question: "Are all Reflextry logic and word puzzles completely free to play?",
        answer:
            "Yes. Every logic, number, and native word puzzle on Reflextry runs 100% free in your browser with zero account sign-up, zero paywalls, and daily plus practice modes.",
    },
    {
        question: "Do these puzzles include both Daily mode and unlimited levels?",
        answer:
            "Every game features a synchronized Daily Challenge that refreshes at midnight alongside 1,200+ deterministic campaign levels spanning Warmup, Club, Scholar, Master, and Grandmaster tiers.",
    },
    {
        question: "How is my puzzle progress and streak saved?",
        answer:
            "Your completed levels, 3-star ratings, best solve times, and daily streaks are stored privately in your browser's local storage with instant offline-friendly resume.",
    },
];

export const PUZZLE_LIST: PuzzleMetaEntry[] = [
    PUZZLES_META.nonogram,
    PUZZLES_META.sudoku,
    PUZZLES_META["word-search"],
    PUZZLES_META.queens,
    PUZZLES_META.tango,
    PUZZLES_META.zip,
    PUZZLES_META["mini-sudoku"],
    PUZZLES_META.patches,
    PUZZLES_META.kakuro,
    PUZZLES_META.hashi,
    PUZZLES_META.minesweeper,
    PUZZLES_META.anagram,
    PUZZLES_META.sumbreak,
    PUZZLES_META.wend,
    PUZZLES_META.pinpoint,
    PUZZLES_META.crossclimb,
];

export const PUZZLE_SEO_MAP = Object.fromEntries(
    PUZZLE_LIST.map((p) => [
        `puzzle-${p.id}`,
        {
            title: p.title,
            description: p.description,
            keywords: p.keywords,
        },
    ])
);

export const PUZZLE_TOOL_PATHS: Record<string, string> = Object.fromEntries(
    PUZZLE_LIST.map((p) => [`puzzle-${p.id}`, p.path])
);

export function buildPuzzleMetadata(id: PuzzleId, locale?: string): Metadata {
    const item = PUZZLES_META[id];
    return generateSEOMetadata({
        title: item.title,
        description: item.description,
        keywords: item.keywords,
        url: item.path,
        type: "website",
        locale,
    });
}
