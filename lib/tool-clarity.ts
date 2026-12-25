export type UserGoalId =
    | "quick-check"
    | "daily-puzzles"
    | "memory-focus"
    | "speed-math"
    | "study-labs"
    | "play-friends";

export type ToolControlType =
    | "Tap or Click"
    | "Keyboard"
    | "Tap or Keys"
    | "Audio + Tap"
    | "Mouse / Touch"
    | "2 Players";

export type ControlQuickFilter = "all" | "tap" | "keyboard" | "audio" | "two-player";
export type DurationQuickFilter = "all" | "quick" | "utility";

export interface UserGoalMeta {
    id: UserGoalId;
    label: string;
    shortLabel: string;
    prompt: string;
    helper: string;
}

export interface ToolClarityGuide {
    href: string;
    title: string;
    arena: string;
    plainSummary: string;
    duration: string;
    controls: ToolControlType;
    goalIds: UserGoalId[];
    steps: [string, string, string];
    featured?: boolean;
    keywords: string[];
}

export const USER_GOALS: UserGoalMeta[] = [
    {
        id: "quick-check",
        label: "Quick 1-Min Check",
        shortLabel: "Quick Tests",
        prompt: "Test your reflexes, brain speed, or hearing in 1–3 minutes",
        helper: "Instant results, no sign-up",
    },
    {
        id: "daily-puzzles",
        label: "Daily Brain Puzzles",
        shortLabel: "Daily Puzzles",
        prompt: "Solve a crisp daily word or logic puzzle in 2–4 minutes",
        helper: "Fresh daily board + 10,800+ levels",
    },
    {
        id: "memory-focus",
        label: "Memory & Focus",
        shortLabel: "Memory & Focus",
        prompt: "Remember patterns, train attention, or run a calm focus sprint",
        helper: "Great for study warmups",
    },
    {
        id: "speed-math",
        label: "Typing, Math & Aim",
        shortLabel: "Speed & Aim",
        prompt: "Practice fast typing, mental math sprints, and mouse precision",
        helper: "Clear WPM, score, and accuracy",
    },
    {
        id: "study-labs",
        label: "Study & Science Labs",
        shortLabel: "Study & Labs",
        prompt: "Use calculators, flashcards, and hands-on physics experiments",
        helper: "Built for students & homework",
    },
    {
        id: "play-friends",
        label: "Classics & 2-Player",
        shortLabel: "Games & 2P",
        prompt: "Play Wordle, Tetris, Chess, or 2-player duels on one device",
        helper: "Solo or side-by-side play",
    },
];

export const TOOL_CLARITY_LIST: ToolClarityGuide[] = [
    // Flagship Multi-Skill Check
    {
        href: "/cognitive-profile",
        title: "3-Min Cognitive Profile",
        arena: "Benchmark",
        plainSummary: "Run 4 quick mini-tests to get a visual chart of your Reflex, Memory, Speed, and Logic.",
        duration: "3 min",
        controls: "Tap or Click",
        goalIds: ["quick-check", "memory-focus"],
        steps: [
            "Complete 4 short 30-second rounds",
            "See your 4-axis skill chart instantly",
            "Share or save your personal baseline",
        ],
        featured: true,
        keywords: ["profile", "radar", "brain test", "baseline", "all in one", "iq", "quick"],
    },

    // Logic & Word Puzzles (11)
    {
        href: "/puzzles/mini-crossword",
        title: "5×5 Mini Crossword",
        arena: "Daily Puzzle",
        plainSummary: "Fill a quick 5×5 daily crossword using short Across and Down clues.",
        duration: "2 min",
        controls: "Tap or Keys",
        goalIds: ["daily-puzzles", "quick-check"],
        steps: [
            "Tap any clue or square to type letters",
            "Use Check or Hint if you get stuck",
            "Beat the clock and copy your time",
        ],
        featured: true,
        keywords: ["crossword", "word", "daily", "clues", "nyt", "mini", "vocab"],
    },
    {
        href: "/puzzles/connections",
        title: "Connections 4×4",
        arena: "Daily Puzzle",
        plainSummary: "Sort 16 words into 4 hidden groups that share a common theme.",
        duration: "2 min",
        controls: "Tap or Click",
        goalIds: ["daily-puzzles", "quick-check"],
        steps: [
            "Pick 4 words that belong together",
            "Tap Submit — you get 4 mistakes",
            "Find all 4 color groups to win",
        ],
        featured: true,
        keywords: ["connections", "words", "group", "category", "daily", "trivia"],
    },
    {
        href: "/puzzles/queens",
        title: "Queens",
        arena: "Logic Puzzle",
        plainSummary: "Place one crown in every row, column, and colored zone without letting any touch.",
        duration: "2–4 min",
        controls: "Tap or Click",
        goalIds: ["daily-puzzles"],
        steps: [
            "Tap once to mark X, twice to place a Crown",
            "Keep 1 crown per row, column, and color",
            "Crowns can never touch diagonally",
        ],
        featured: true,
        keywords: ["queens", "logic", "grid", "chess", "linkedin", "crown"],
    },
    {
        href: "/puzzles/tango",
        title: "Tango",
        arena: "Logic Puzzle",
        plainSummary: "Fill the grid with equal Suns and Moons while following = and × neighbor clues.",
        duration: "2 min",
        controls: "Tap or Click",
        goalIds: ["daily-puzzles"],
        steps: [
            "Tap squares to place a Sun or Moon",
            "Never put 3 matching icons in a row",
            "Follow = (same) and × (opposite) marks",
        ],
        featured: true,
        keywords: ["tango", "sun", "moon", "binary", "logic", "grid"],
    },
    {
        href: "/puzzles/zip",
        title: "Zip Path",
        arena: "Logic Puzzle",
        plainSummary: "Draw one continuous line from number 1 to the end while visiting every square.",
        duration: "2 min",
        controls: "Mouse / Touch",
        goalIds: ["daily-puzzles"],
        steps: [
            "Drag or tap from square 1 in order",
            "Pass through every numbered checkpoint",
            "Fill every empty square with one path",
        ],
        featured: true,
        keywords: ["zip", "path", "line", "connect", "numbers", "maze"],
    },
    {
        href: "/puzzles/mini-sudoku",
        title: "Mini Sudoku 6×6",
        arena: "Logic Puzzle",
        plainSummary: "A faster 6×6 Sudoku: put numbers 1 to 6 once in every row, column, and box.",
        duration: "2–3 min",
        controls: "Tap or Keys",
        goalIds: ["daily-puzzles"],
        steps: [
            "Select an empty square on the 6×6 grid",
            "Enter digits 1–6 with no repeats",
            "Toggle Notes mode to jot candidates",
        ],
        keywords: ["sudoku", "numbers", "6x6", "logic", "math"],
    },
    {
        href: "/puzzles/patches",
        title: "Patches",
        arena: "Logic Puzzle",
        plainSummary: "Divide the board into rectangles so each box matches the area number inside it.",
        duration: "3 min",
        controls: "Mouse / Touch",
        goalIds: ["daily-puzzles"],
        steps: [
            "Drag across cells to draw a rectangle",
            "Include exactly one number per rectangle",
            "Match its tile count to that number",
        ],
        keywords: ["patches", "shikaku", "rectangles", "area", "spatial"],
    },
    {
        href: "/puzzles/sumbreak",
        title: "Sumbreak",
        arena: "Logic Puzzle",
        plainSummary: "Slide matching number tiles together to merge them and reach the level goal.",
        duration: "2 min",
        controls: "Tap or Keys",
        goalIds: ["daily-puzzles"],
        steps: [
            "Swipe or use arrow keys to slide tiles",
            "Merge identical numbers into larger sums",
            "Hit the target value around blockers",
        ],
        keywords: ["sumbreak", "2048", "merge", "numbers", "slide"],
    },
    {
        href: "/puzzles/wend",
        title: "Wend Word Weave",
        arena: "Word Puzzle",
        plainSummary: "Connect neighboring letters into theme words until every tile on the board is used.",
        duration: "2 min",
        controls: "Mouse / Touch",
        goalIds: ["daily-puzzles"],
        steps: [
            "Drag across adjacent letters to spell a word",
            "Check the theme hint if you need a nudge",
            "Use every single letter tile once",
        ],
        keywords: ["wend", "strands", "word search", "letters", "theme"],
    },
    {
        href: "/puzzles/pinpoint",
        title: "Pinpoint Clues",
        arena: "Word Puzzle",
        plainSummary: "Guess the secret category linking up to 5 word clues in as few reveals as possible.",
        duration: "1 min",
        controls: "Keyboard",
        goalIds: ["daily-puzzles", "quick-check"],
        steps: [
            "Read the first revealed clue word",
            "Type the category you think links them",
            "Each miss reveals one more helpful clue",
        ],
        keywords: ["pinpoint", "clues", "trivia", "category", "guess"],
    },
    {
        href: "/puzzles/crossclimb",
        title: "Crossclimb Ladder",
        arena: "Word Puzzle",
        plainSummary: "Solve 4-letter clues and stack them so each word changes by only one letter.",
        duration: "3 min",
        controls: "Keyboard",
        goalIds: ["daily-puzzles"],
        steps: [
            "Solve each middle trivia clue",
            "Reorder rows so neighbors differ by 1 letter",
            "Unlock and solve the top & bottom words",
        ],
        keywords: ["crossclimb", "word ladder", "trivia", "spelling"],
    },

    // Flagship Classics (3)
    {
        href: "/classics/wordle",
        title: "Wordle",
        arena: "Classic Game",
        plainSummary: "Guess the hidden 5-letter word in 6 tries using green and yellow letter hints.",
        duration: "2 min",
        controls: "Tap or Keys",
        goalIds: ["play-friends", "daily-puzzles"],
        steps: [
            "Type any valid 5-letter word and press Enter",
            "Green = right spot, Yellow = wrong spot",
            "Solve in 6 tries — play Daily or Unlimited",
        ],
        featured: true,
        keywords: ["wordle", "word", "5 letter", "daily", "unlimited"],
    },
    {
        href: "/classics/tetris",
        title: "Classic Tetris",
        arena: "Classic Game",
        plainSummary: "Rotate and drop falling blocks to clear full rows with ghost preview and Hold slot.",
        duration: "Open play",
        controls: "Tap or Keys",
        goalIds: ["play-friends"],
        steps: [
            "Move & rotate pieces with arrows or tap controls",
            "Press Space to hard-drop, C to hold a piece",
            "Clear horizontal lines before the stack tops out",
        ],
        featured: true,
        keywords: ["tetris", "blocks", "arcade", "classic", "game"],
    },
    {
        href: "/classics/chess",
        title: "Chess vs AI",
        arena: "Classic Game",
        plainSummary: "Play full-rules chess against a computer opponent or a friend on the same screen.",
        duration: "Open play",
        controls: "Tap or Click",
        goalIds: ["play-friends"],
        steps: [
            "Choose AI difficulty or 2-Player mode",
            "Click any piece to see legal move dots",
            "Checkmate the opponent's king to win",
        ],
        featured: true,
        keywords: ["chess", "board game", "ai", "strategy", "2 player"],
    },

    // Reflex Arena (13)
    {
        href: "/reflex/reaction",
        title: "Reaction Time",
        arena: "Reflex",
        plainSummary: "Wait for the red screen to turn green, then click or tap as fast as you can.",
        duration: "30 sec",
        controls: "Tap or Click",
        goalIds: ["quick-check"],
        steps: [
            "Click Start and wait while the screen is red",
            "Tap the instant it flashes green",
            "Complete 5 rounds to get your average in ms",
        ],
        featured: true,
        keywords: ["reaction", "reflex", "ms", "fast", "speed", "click", "human benchmark"],
    },
    {
        href: "/reflex/time-perception",
        title: "Time Perception",
        arena: "Reflex",
        plainSummary: "Count silently in your head and stop the hidden timer right on the target second.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["quick-check"],
        steps: [
            "Check the target duration (e.g. 5.0 seconds)",
            "Start the hidden clock and count mentally",
            "Tap Stop when you think time is up",
        ],
        keywords: ["time", "clock", "estimate", "seconds", "rhythm"],
    },
    {
        href: "/reflex/go-no-go",
        title: "Go / No-Go",
        arena: "Reflex",
        plainSummary: "Tap fast on green Go signals, but stop yourself from tapping on red No-Go traps.",
        duration: "1 min",
        controls: "Tap or Keys",
        goalIds: ["quick-check", "memory-focus"],
        steps: [
            "Watch the center signal change rapidly",
            "Tap immediately when you see green GO",
            "Hold back completely when red NO-GO appears",
        ],
        keywords: ["impulse", "focus", "inhibition", "go nogo", "attention"],
    },
    {
        href: "/reflex/flanker",
        title: "Flanker Arrow Test",
        arena: "Reflex",
        plainSummary: "Press the direction of the middle arrow while ignoring distracting arrows beside it.",
        duration: "1 min",
        controls: "Tap or Keys",
        goalIds: ["memory-focus", "quick-check"],
        steps: [
            "Focus strictly on the center arrow",
            "Tap Left or Right to match only that arrow",
            "Ignore surrounding arrows pointing the other way",
        ],
        keywords: ["flanker", "arrows", "focus", "distraction", "attention"],
    },
    {
        href: "/reflex/choice-reaction",
        title: "Choice Reaction",
        arena: "Reflex",
        plainSummary: "Watch 4 panels and click whichever box lights up as quickly as possible.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["quick-check"],
        steps: [
            "Keep your eyes centered over the 4 boxes",
            "Click or tap the box that lights up",
            "Track how fast you decide under choices",
        ],
        keywords: ["choice", "decision", "reflex", "boxes", "fast"],
    },
    {
        href: "/reflex/sound",
        title: "Sound Reaction",
        arena: "Reflex",
        plainSummary: "Listen closely and tap the instant you hear a beep — tests ear-to-hand speed.",
        duration: "1 min",
        controls: "Audio + Tap",
        goalIds: ["quick-check"],
        steps: [
            "Turn your volume up slightly and press Start",
            "Wait quietly for the sudden audio beep",
            "Tap immediately to measure sound latency",
        ],
        keywords: ["sound", "audio", "beep", "ears", "hearing", "reflex"],
    },
    {
        href: "/reflex/grid",
        title: "Grid Click Reflex",
        arena: "Reflex",
        plainSummary: "Tap lit squares popping up across a grid as quickly as you spot them.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["speed-math", "quick-check"],
        steps: [
            "Start the round to activate the tile grid",
            "Click each highlighted square as it appears",
            "Keep accuracy high to maximize your score",
        ],
        keywords: ["grid", "tiles", "squares", "fast", "reflex"],
    },
    {
        href: "/reflex/peripheral",
        title: "Peripheral Vision",
        arena: "Reflex",
        plainSummary: "Keep your eyes on the center dot and react to shapes flashing at the edges.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["quick-check"],
        steps: [
            "Stare straight at the center focus mark",
            "Notice shapes appearing near screen edges",
            "Click them quickly without hunting around",
        ],
        keywords: ["peripheral", "vision", "eyes", "side", "sports"],
    },
    {
        href: "/reflex/direction",
        title: "Directional Reflex",
        arena: "Reflex",
        plainSummary: "Press or tap Up, Down, Left, or Right to match each arrow that flashes on screen.",
        duration: "1 min",
        controls: "Tap or Keys",
        goalIds: ["quick-check"],
        steps: [
            "Watch for the big directional arrow",
            "Press the matching arrow key or on-screen pad",
            "Build a streak without wrong directions",
        ],
        keywords: ["arrows", "direction", "keys", "reflex"],
    },
    {
        href: "/reflex/multi-stimulus",
        title: "Multi-Stimulus Filter",
        arena: "Reflex",
        plainSummary: "Tap only when the target shape and color match the rule — ignore every decoy.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus"],
        steps: [
            "Check the target shape/color shown at the top",
            "Tap quickly when an exact match appears",
            "Skip decoys that only match one trait",
        ],
        keywords: ["filter", "shapes", "focus", "decoy", "attention"],
    },
    {
        href: "/reflex/sequence-reaction",
        title: "Sequence Reaction",
        arena: "Reflex",
        plainSummary: "Tap numbered dots in 1-2-3 order as fast as they pop onto the screen.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["quick-check", "speed-math"],
        steps: [
            "Scan the numbered targets as they appear",
            "Click them strictly in ascending order",
            "Finish each set to log your total speed",
        ],
        keywords: ["sequence", "order", "numbers", "fast", "tap"],
    },
    {
        href: "/reflex/whack-a-mole",
        title: "Target Pop",
        arena: "Reflex",
        plainSummary: "Classic whack-a-mole reflex drill: tap targets before they disappear.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["quick-check", "play-friends"],
        steps: [
            "Press Start to launch a 30-second round",
            "Tap popping targets before they vanish",
            "Avoid empty taps to protect accuracy",
        ],
        keywords: ["whack", "mole", "pop", "fun", "reflex", "arcade"],
    },
    {
        href: "/reflex/color-switch",
        title: "Color Switch (Stroop)",
        arena: "Reflex",
        plainSummary: "Pick the ink color of the word while ignoring what the word actually spells.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus", "quick-check"],
        steps: [
            "Look at the color the text is painted in",
            "Ignore the word written in letters",
            "Tap the matching color button quickly",
        ],
        keywords: ["stroop", "color", "brain teaser", "focus", "ink"],
    },

    // Memory Arena (12)
    {
        href: "/memory/sequence",
        title: "Sequence Memory",
        arena: "Memory",
        plainSummary: "Watch a pattern of glowing tiles light up, then tap them back in the same order.",
        duration: "1–2 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus", "quick-check"],
        steps: [
            "Watch the tiles flash one by one",
            "Tap the exact same tiles in order",
            "Each level adds one more tile to remember",
        ],
        featured: true,
        keywords: ["sequence", "simon", "pattern", "memory", "tiles"],
    },
    {
        href: "/memory/chimp-test",
        title: "Chimp Test",
        arena: "Memory",
        plainSummary: "Memorize where numbers 1–9 sit; once you click 1, the rest hide and you tap them in order.",
        duration: "1–2 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus", "quick-check"],
        steps: [
            "Scan the numbered squares before clicking",
            "Tap square 1 — all other numbers turn blank",
            "Tap the remaining squares from memory in order",
        ],
        featured: true,
        keywords: ["chimp", "working memory", "numbers", "human benchmark", "visual"],
    },
    {
        href: "/memory/verbal-memory",
        title: "Verbal Memory",
        arena: "Memory",
        plainSummary: "Words appear one at a time — tap SEEN if you saw it earlier, or NEW if it's fresh.",
        duration: "1–2 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus"],
        steps: [
            "Read each word as it appears",
            "Tap NEW for first-time words, SEEN for repeats",
            "Keep going until you lose 3 lives",
        ],
        keywords: ["verbal", "words", "seen", "new", "memory"],
    },
    {
        href: "/memory/n-back",
        title: "N-Back Focus",
        arena: "Memory",
        plainSummary: "Press Match whenever the current item matches the one shown 2 (or 3) steps ago.",
        duration: "2 min",
        controls: "Tap or Keys",
        goalIds: ["memory-focus"],
        steps: [
            "Pick 1-Back, 2-Back, or 3-Back difficulty",
            "Track the rolling stream of letters",
            "Tap Match when an item repeats N steps back",
        ],
        featured: true,
        keywords: ["n-back", "working memory", "brain training", "focus", "iq"],
    },
    {
        href: "/memory/object-tracking",
        title: "Object Tracking",
        arena: "Memory",
        plainSummary: "Keep your eyes on a few highlighted dots as they shuffle around with identical decoys.",
        duration: "1–2 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus"],
        steps: [
            "Note which glowing dots are your targets",
            "Follow them visually while all dots move",
            "Click the original target dots once they stop",
        ],
        keywords: ["tracking", "moving", "dots", "attention", "sports"],
    },
    {
        href: "/memory/number",
        title: "Number Memory",
        arena: "Memory",
        plainSummary: "A number flashes briefly, then vanishes — type it back as digits grow longer each round.",
        duration: "1–2 min",
        controls: "Keyboard",
        goalIds: ["memory-focus", "quick-check"],
        steps: [
            "Read the number before the timer bar runs out",
            "Type the exact digits from memory",
            "Each correct answer adds one more digit",
        ],
        keywords: ["numbers", "digits", "span", "memory", "human benchmark"],
    },
    {
        href: "/memory/visual",
        title: "Visual Memory Grid",
        arena: "Memory",
        plainSummary: "Several grid squares flash briefly — click every square that lit up to advance.",
        duration: "1–2 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus"],
        steps: [
            "Memorize the highlighted squares in 1 second",
            "Tap all the squares that flashed",
            "Grids grow larger as your level rises",
        ],
        keywords: ["visual", "grid", "squares", "spatial", "memory"],
    },
    {
        href: "/memory/color",
        title: "Color Memory",
        arena: "Memory",
        plainSummary: "Memorize a growing sequence of colored swatches and repeat them in order.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus"],
        steps: [
            "Watch the color order shown on screen",
            "Tap the color tiles back in sequence",
            "Extend your streak one color at a time",
        ],
        keywords: ["color", "sequence", "memory", "visual"],
    },
    {
        href: "/memory/shape",
        title: "Shape Memory",
        arena: "Memory",
        plainSummary: "Study where geometric shapes sit on the board, then recall and match them.",
        duration: "1–2 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus"],
        steps: [
            "Observe the shapes and their grid spots",
            "Wait for them to hide after the preview",
            "Select the matching shapes from memory",
        ],
        keywords: ["shapes", "geometry", "spatial", "memory"],
    },
    {
        href: "/memory/symbol",
        title: "Symbol Memory",
        arena: "Memory",
        plainSummary: "Remember a short chain of abstract icons and pick them back in exact order.",
        duration: "1–2 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus"],
        steps: [
            "Study the row of symbols before they hide",
            "Pick the matching symbols in order",
            "Test how many unfamiliar icons you can hold",
        ],
        keywords: ["symbols", "icons", "memory", "recall"],
    },
    {
        href: "/memory/word-recall",
        title: "Word Recall",
        arena: "Memory",
        plainSummary: "Study a short list of everyday words, then type back as many as you remember.",
        duration: "2 min",
        controls: "Keyboard",
        goalIds: ["memory-focus"],
        steps: [
            "Read the word list during the study timer",
            "Type every word you remember once it hides",
            "See your recall percentage and missed words",
        ],
        keywords: ["word list", "recall", "study", "memory"],
    },
    {
        href: "/memory/card-match",
        title: "Card Match Pairs",
        arena: "Memory",
        plainSummary: "Flip two cards at a time to uncover matching pairs in as few moves as possible.",
        duration: "1–2 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus", "play-friends"],
        steps: [
            "Tap any two face-down cards to flip them",
            "Remember where symbols sit when they flip back",
            "Clear every pair in minimal turns",
        ],
        keywords: ["cards", "matching", "pairs", "concentration", "classic"],
    },

    // Speed Arena (9)
    {
        href: "/speed/typing",
        title: "Typing Speed (WPM)",
        arena: "Speed",
        plainSummary: "Measure your real typing speed and accuracy with 15s, 30s, or 60s Prose, Quote, or Code tests.",
        duration: "15–60 sec",
        controls: "Keyboard",
        goalIds: ["speed-math", "quick-check"],
        steps: [
            "Pick 15s, 30s, or 60s and Prose, Quotes, or Code",
            "Start typing — the timer begins on your first key",
            "Review WPM, accuracy %, and error spots",
        ],
        featured: true,
        keywords: ["typing", "wpm", "keyboard", "code", "quotes", "monkeytype", "speed"],
    },
    {
        href: "/speed/mental-math-sprint",
        title: "120s Mental Math Sprint",
        arena: "Speed",
        plainSummary: "Fast auto-advancing arithmetic sprint (Zetamac style): type the answer and jump straight to the next.",
        duration: "2 min",
        controls: "Keyboard",
        goalIds: ["speed-math", "quick-check"],
        steps: [
            "Choose Standard (classic) or Quant difficulty",
            "Type the answer — no need to press Enter",
            "Solve as many equations as you can in 120s",
        ],
        featured: true,
        keywords: ["math", "zetamac", "mental math", "arithmetic", "quant", "interview", "sprint"],
    },
    {
        href: "/speed/click",
        title: "Click Speed (CPS)",
        arena: "Speed",
        plainSummary: "Click or tap the pad as fast as you can for 5 or 10 seconds to find your clicks per second.",
        duration: "10 sec",
        controls: "Tap or Click",
        goalIds: ["speed-math", "quick-check"],
        steps: [
            "Pick a 1s, 5s, 10s, or 30s test window",
            "Click or tap rapidly as soon as you begin",
            "See your exact clicks-per-second (CPS)",
        ],
        keywords: ["cps", "click", "clicks per second", "mouse", "tap", "fast"],
    },
    {
        href: "/speed/schulte-table",
        title: "Schulte Table",
        arena: "Speed",
        plainSummary: "Find and tap numbers 1 through 25 in order on a 5×5 grid to train fast reading scan.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["speed-math", "memory-focus"],
        steps: [
            "Keep eyes near the center of the 5×5 grid",
            "Tap numbers 1, 2, 3... up to 25 in order",
            "Lower total seconds means faster eye scanning",
        ],
        featured: true,
        keywords: ["schulte", "reading", "scanning", "eyes", "numbers", "focus"],
    },
    {
        href: "/speed/math",
        title: "Speed Math",
        arena: "Speed",
        plainSummary: "Answer quick addition, subtraction, and multiplication problems before the bar drains.",
        duration: "1 min",
        controls: "Tap or Keys",
        goalIds: ["speed-math"],
        steps: [
            "Pick an operation level and press Start",
            "Solve each quick equation before time runs out",
            "Chain correct streaks for higher scores",
        ],
        keywords: ["math", "arithmetic", "numbers", "drill", "school"],
    },
    {
        href: "/speed/words",
        title: "Word Typing Sprint",
        arena: "Speed",
        plainSummary: "Type incoming words quickly and cleanly to practice burst typing accuracy.",
        duration: "1 min",
        controls: "Keyboard",
        goalIds: ["speed-math"],
        steps: [
            "Focus the input box and press Start",
            "Type each prompted word cleanly",
            "Track words cleared per minute",
        ],
        keywords: ["word", "typing", "spelling", "keyboard", "sprint"],
    },
    {
        href: "/speed/grid",
        title: "Grid Speed Clear",
        arena: "Speed",
        plainSummary: "Spot and click every active tile across the board as rapidly as possible.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["speed-math"],
        steps: [
            "Start the countdown on the grid",
            "Tap highlighted squares without missing",
            "Clear targets fast to raise your pace",
        ],
        keywords: ["grid", "speed", "tiles", "click"],
    },
    {
        href: "/speed/number-rush",
        title: "Number Rush",
        arena: "Speed",
        plainSummary: "Locate scattered numbers across the screen and tap them in ascending order.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["speed-math"],
        steps: [
            "Scan the scattered number tiles",
            "Tap them from lowest to highest in order",
            "Beat your previous completion time",
        ],
        keywords: ["numbers", "rush", "order", "scan", "fast"],
    },
    {
        href: "/speed/quick-sort",
        title: "Quick Sort",
        arena: "Speed",
        plainSummary: "Sort each falling item to the Left or Right bin based on its category before time runs out.",
        duration: "1 min",
        controls: "Tap or Keys",
        goalIds: ["speed-math", "memory-focus"],
        steps: [
            "Check the Left and Right category labels",
            "Swipe or press arrow keys to sort each card",
            "Stay accurate as speed increases",
        ],
        keywords: ["sort", "categorize", "decision", "fast", "arrows"],
    },

    // Accuracy Arena (9)
    {
        href: "/accuracy/hearing-test",
        title: "Hearing & Pitch Ear Test",
        arena: "Audio Lab",
        plainSummary: "Safely test the highest sound frequency you can hear (8–19 kHz) and spot tiny pitch changes.",
        duration: "2 min",
        controls: "Audio + Tap",
        goalIds: ["quick-check"],
        steps: [
            "Set volume low-to-medium (headphones help)",
            "Tap 'I Can Hear It' during the frequency sweep",
            "Try Pitch Lab to judge if Tone B is higher or lower",
        ],
        featured: true,
        keywords: ["hearing", "ears", "sound", "pitch", "frequency", "khz", "music", "audio"],
    },
    {
        href: "/accuracy/precision-click",
        title: "Precision Click",
        arena: "Accuracy",
        plainSummary: "Click tiny drifting targets dead-center to measure steady mouse and touch control.",
        duration: "1 min",
        controls: "Mouse / Touch",
        goalIds: ["speed-math"],
        steps: [
            "Aim for the center of each small target",
            "Click cleanly without rushing misses",
            "Review hit accuracy and pixel precision",
        ],
        keywords: ["precision", "mouse", "aim", "small targets", "control"],
    },
    {
        href: "/accuracy/angle-estimation",
        title: "Angle Estimation",
        arena: "Accuracy",
        plainSummary: "Look at an angle on screen and guess its exact measurement in degrees.",
        duration: "1 min",
        controls: "Tap or Keys",
        goalIds: ["study-labs"],
        steps: [
            "Inspect the drawn geometric angle",
            "Enter or slide your best degree estimate",
            "See how close (in °) your eye came",
        ],
        keywords: ["angle", "degrees", "geometry", "visual", "estimate"],
    },
    {
        href: "/accuracy/color-match",
        title: "RGB Color Match",
        arena: "Accuracy",
        plainSummary: "Study a color swatch, then adjust sliders from memory to recreate the exact shade.",
        duration: "1–2 min",
        controls: "Mouse / Touch",
        goalIds: ["quick-check"],
        steps: [
            "Study the target color swatch carefully",
            "Tune the color sliders to match it",
            "See your exact color accuracy percentage",
        ],
        keywords: ["color", "rgb", "design", "artist", "swatch", "match"],
    },
    {
        href: "/accuracy/color-blindness",
        title: "Color Vision Plates",
        arena: "Accuracy",
        plainSummary: "Read hidden numbers inside colorful dot patterns (Ishihara-style practice check).",
        duration: "1 min",
        controls: "Tap or Keys",
        goalIds: ["quick-check"],
        steps: [
            "Look closely at the colored dot circle",
            "Select or type the number you spot inside",
            "Finish all plates to see your score",
        ],
        keywords: ["color blind", "vision", "eyes", "ishihara", "plates", "dots"],
    },
    {
        href: "/accuracy/mental-rotation",
        title: "Mental Rotation",
        arena: "Accuracy",
        plainSummary: "Compare two turned shapes and decide if they are the same object or a mirror flip.",
        duration: "1–2 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus", "study-labs"],
        steps: [
            "Look at the two rotated figures side by side",
            "Mentally spin one to line up with the other",
            "Tap Same or Mirrored to lock your answer",
        ],
        keywords: ["rotation", "3d", "spatial", "shapes", "iq", "mirror"],
    },
    {
        href: "/accuracy/pattern-matching",
        title: "Pattern Matching",
        arena: "Accuracy",
        plainSummary: "Spot the visual rule in a grid of shapes and choose the missing piece that fits.",
        duration: "2 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus"],
        steps: [
            "Look across rows and columns for the rule",
            "Compare the choices below the matrix",
            "Tap the tile that completes the pattern",
        ],
        keywords: ["pattern", "matrix", "logic", "iq", "shapes"],
    },
    {
        href: "/accuracy/data",
        title: "Data Entry Accuracy",
        arena: "Accuracy",
        plainSummary: "Type codes, IDs, and alphanumeric strings accurately — great practice for office speed.",
        duration: "1–2 min",
        controls: "Keyboard",
        goalIds: ["speed-math", "study-labs"],
        steps: [
            "Read the displayed code or ID carefully",
            "Type every character and symbol accurately",
            "Review your error rate and keystrokes/hr",
        ],
        keywords: ["data entry", "typing", "office", "codes", "accuracy"],
    },
    {
        href: "/accuracy/image-recognition",
        title: "Visual Detail Spotter",
        arena: "Accuracy",
        plainSummary: "Identify rotated or subtly altered visuals quickly to sharpen visual inspection.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus"],
        steps: [
            "Inspect the target visual prompt",
            "Select the exact matching image below",
            "Keep accuracy high as visuals get trickier",
        ],
        keywords: ["visual", "image", "spot", "detail", "eyes"],
    },

    // Gaming Arena (7)
    {
        href: "/gaming/aim",
        title: "Aim Trainer",
        arena: "Gaming",
        plainSummary: "Click 30 appearing targets cleanly to warm up mouse speed and hand-eye accuracy.",
        duration: "30 sec",
        controls: "Mouse / Touch",
        goalIds: ["speed-math", "quick-check"],
        steps: [
            "Click the first bullseye to start the timer",
            "Snap cleanly to each target as it spawns",
            "Check your average ms per hit and accuracy",
        ],
        featured: true,
        keywords: ["aim", "fps", "mouse", "targets", "gaming", "warmup"],
    },
    {
        href: "/gaming/flick-shot",
        title: "Flick Shot",
        arena: "Gaming",
        plainSummary: "Return to center, then snap-click outer targets while avoiding red decoy bombs.",
        duration: "1 min",
        controls: "Mouse / Touch",
        goalIds: ["speed-math"],
        steps: [
            "Click the center anchor to spawn a target",
            "Flick out to strike valid targets fast",
            "Skip red decoy bombs to keep your combo",
        ],
        keywords: ["flick", "fps", "aim", "mouse", "gaming"],
    },
    {
        href: "/gaming/target-tracking",
        title: "Target Tracking",
        arena: "Gaming",
        plainSummary: "Hold your pointer smoothly over a moving target as it changes speed and direction.",
        duration: "30 sec",
        controls: "Mouse / Touch",
        goalIds: ["speed-math"],
        steps: [
            "Place your cursor over the moving target",
            "Follow its path smoothly without overshooting",
            "See what percentage of time you stayed locked on",
        ],
        keywords: ["tracking", "smooth", "aim", "mouse", "fps"],
    },
    {
        href: "/gaming/reaction",
        title: "Directional Parry",
        arena: "Gaming",
        plainSummary: "Block incoming attacks from Left, Right, Up, or Down right before they land.",
        duration: "1 min",
        controls: "Tap or Keys",
        goalIds: ["play-friends"],
        steps: [
            "Watch which direction the attack comes from",
            "Tap the matching shield button in time",
            "Chain perfect parries to raise speed",
        ],
        keywords: ["rpg", "parry", "block", "combat", "reflex", "gaming"],
    },
    {
        href: "/gaming/endless-dodge",
        title: "Endless Dodge",
        arena: "Gaming",
        plainSummary: "Steer your marker smoothly around incoming projectiles and survive as long as you can.",
        duration: "Open play",
        controls: "Mouse / Touch",
        goalIds: ["play-friends"],
        steps: [
            "Move your pointer or finger to steer",
            "Weave around incoming projectiles and pulses",
            "Survive longer to climb the speed tiers",
        ],
        keywords: ["dodge", "arcade", "survive", "mouse", "game"],
    },
    {
        href: "/gaming/stroop-drop",
        title: "Stroop Drop",
        arena: "Gaming",
        plainSummary: "Click the ink color of falling words before they reach the bottom of the screen.",
        duration: "1 min",
        controls: "Tap or Click",
        goalIds: ["memory-focus", "play-friends"],
        steps: [
            "Watch colored words drop from the top",
            "Tap the button matching the INK color, not the word",
            "Clear words before they hit the floor",
        ],
        keywords: ["stroop", "falling", "color", "arcade", "focus"],
    },
    {
        href: "/gaming/rhythm-tap",
        title: "Rhythm Tap",
        arena: "Gaming",
        plainSummary: "Hit falling beat bars right as they cross the bottom line to test musical timing.",
        duration: "1 min",
        controls: "Tap or Keys",
        goalIds: ["play-friends"],
        steps: [
            "Watch bars fall down the rhythm lanes",
            "Tap the lane or key right on the hit line",
            "Build a combo for Perfect timing hits",
        ],
        keywords: ["rhythm", "music", "beat", "timing", "tap"],
    },

    // Student & Work Suite (7)
    {
        href: "/productivity/graphing-calculator",
        title: "Graphing Calculator",
        arena: "Study Tool",
        plainSummary: "Plot math functions like sin(x) or x^2, inspect coordinates, and run scientific math.",
        duration: "Utility",
        controls: "Tap or Keys",
        goalIds: ["study-labs"],
        steps: [
            "Type equations like sin(x) or x^2 - 4",
            "Hover or tap the graph to inspect coordinates",
            "Zoom, pan, or add multiple curves at once",
        ],
        featured: true,
        keywords: ["graph", "calculator", "math", "desmos", "algebra", "calculus", "homework"],
    },
    {
        href: "/productivity/unit-converter",
        title: "Unit & Formula Solver",
        arena: "Study Tool",
        plainSummary: "Convert length, mass, temperature, energy, and solve physics formulas like Ohm's Law.",
        duration: "Utility",
        controls: "Tap or Keys",
        goalIds: ["study-labs"],
        steps: [
            "Pick a unit type (Length, Temp, Energy, etc.)",
            "Type any value to convert instantly",
            "Switch to Formulas for quick physics math",
        ],
        keywords: ["units", "converter", "metric", "physics", "formula", "ohm"],
    },
    {
        href: "/productivity/gpa-calculator",
        title: "GPA & Final Exam Calc",
        arena: "Study Tool",
        plainSummary: "Calculate your semester 4.0 GPA and see what score you need on your final exam.",
        duration: "Utility",
        controls: "Tap or Keys",
        goalIds: ["study-labs"],
        steps: [
            "Add your classes, credits, and letter grades",
            "See your exact 4.0 GPA update live",
            "Use the Final Exam tab to check needed scores",
        ],
        featured: true,
        keywords: ["gpa", "grade", "college", "school", "final exam", "student"],
    },
    {
        href: "/productivity/flashcards",
        title: "Study Flashcards",
        arena: "Study Tool",
        plainSummary: "Study built-in Physics, CS, and Biology decks or type your own flip cards.",
        duration: "Utility",
        controls: "Tap or Keys",
        goalIds: ["study-labs", "memory-focus"],
        steps: [
            "Pick a starter deck or create your own cards",
            "Tap a card (or press Space) to flip the answer",
            "Mark Easy or Review Again to drill weak spots",
        ],
        featured: true,
        keywords: ["flashcards", "study", "anki", "memorize", "exam", "revision"],
    },
    {
        href: "/productivity/speed-reading",
        title: "Speed Reading Trainer",
        arena: "Study Tool",
        plainSummary: "Read text at adjustable WPM using single-word pacing, then check your comprehension.",
        duration: "2 min",
        controls: "Tap or Click",
        goalIds: ["study-labs", "memory-focus"],
        steps: [
            "Choose a reading pace (250–600 WPM)",
            "Read the paced passage with steady focus",
            "Answer quick quiz questions to verify recall",
        ],
        keywords: ["reading", "speed reading", "rsvp", "wpm", "study", "comprehension"],
    },
    {
        href: "/productivity/ten-key",
        title: "10-Key Numpad Test",
        arena: "Work Tool",
        plainSummary: "Benchmark how fast and cleanly you enter numbers, invoices, and SKUs on a numpad.",
        duration: "1 min",
        controls: "Keyboard",
        goalIds: ["speed-math", "study-labs"],
        steps: [
            "Choose Integers, Currency, or SKU codes",
            "Type numbers on your numpad and press Enter",
            "Get your exact Keystrokes Per Hour (KPH)",
        ],
        keywords: ["10-key", "numpad", "kph", "accounting", "data entry", "numbers"],
    },
    {
        href: "/productivity/focus-sprint",
        title: "Focus Sprint + Soundscape",
        arena: "Focus Tool",
        plainSummary: "Run a 15–25 min Pomodoro study timer with optional Brown Noise, Rain, or Binaural audio.",
        duration: "15–25 min",
        controls: "Audio + Tap",
        goalIds: ["memory-focus", "study-labs"],
        steps: [
            "Pick your sprint length & optional ambient audio",
            "Take a quick 10-second pre-sprint reflex check",
            "Focus deeply, then compare mental fatigue after",
        ],
        featured: true,
        keywords: ["pomodoro", "focus", "timer", "brown noise", "rain", "study", "adhd"],
    },

    // STEM & Physics Lab (4)
    {
        href: "/stem/gravity-lab",
        title: "Gravity & Orbit Lab",
        arena: "Physics Lab",
        plainSummary: "Drop objects on Earth, Moon, or Mars with air drag, or launch planets into orbit.",
        duration: "Open play",
        controls: "Mouse / Touch",
        goalIds: ["study-labs"],
        steps: [
            "Pick a planet (Earth, Moon, Mars, Jupiter)",
            "Adjust mass, drag, or launch velocity",
            "Watch real-time fall speed and orbit paths",
        ],
        featured: true,
        keywords: ["gravity", "physics", "planet", "orbit", "science", "simulation"],
    },
    {
        href: "/stem/laser-reflection",
        title: "Laser Mirror Optics",
        arena: "Physics Lab",
        plainSummary: "Rotate mirrors to bounce a laser beam around obstacles and hit the sensor target.",
        duration: "2 min",
        controls: "Mouse / Touch",
        goalIds: ["study-labs", "daily-puzzles"],
        steps: [
            "Turn the mirrors to steer the live laser beam",
            "See the reflection angle update in real time",
            "Bounce the beam cleanly into the goal sensor",
        ],
        keywords: ["laser", "mirror", "optics", "light", "physics", "puzzle"],
    },
    {
        href: "/stem/projectile-cannon",
        title: "Projectile Cannon Lab",
        arena: "Physics Lab",
        plainSummary: "Dial launch angle, speed, wind, and gravity to land a cannonball right on target.",
        duration: "2 min",
        controls: "Mouse / Touch",
        goalIds: ["study-labs"],
        steps: [
            "Set your launch angle and initial speed",
            "Account for wind and gravity settings",
            "Fire and study the parabolic flight curve",
        ],
        keywords: ["projectile", "cannon", "trajectory", "physics", "parabola"],
    },
    {
        href: "/stem/torque-balance",
        title: "Seesaw Torque Balance",
        arena: "Physics Lab",
        plainSummary: "Place weights along a seesaw beam to make both sides balance perfectly.",
        duration: "1–2 min",
        controls: "Mouse / Touch",
        goalIds: ["study-labs"],
        steps: [
            "Drag or place weights onto the left and right arms",
            "Compare force × distance on each side",
            "Release the support to check if it balances",
        ],
        keywords: ["torque", "seesaw", "lever", "balance", "physics"],
    },

    // 3D Interactive Lab (2)
    {
        href: "/lab-3d/solar-gravity",
        title: "3D Solar Gravity Well",
        arena: "3D Lab",
        plainSummary: "Spin a 3D gravity grid and launch satellites into orbit around a live star.",
        duration: "Open play",
        controls: "Mouse / Touch",
        goalIds: ["study-labs"],
        steps: [
            "Drag to orbit the 3D camera around the star",
            "Launch satellites at custom speeds and angles",
            "Watch spacetime bend and orbits stabilize",
        ],
        keywords: ["3d", "solar", "space", "gravity", "webgl", "planet"],
    },
    {
        href: "/lab-3d/spatial-aim",
        title: "3D Spatial Aim Arena",
        arena: "3D Lab",
        plainSummary: "Click moving 3D targets floating at near, mid, and far depths to test depth judgment.",
        duration: "1 min",
        controls: "Mouse / Touch",
        goalIds: ["speed-math"],
        steps: [
            "Start the 3D depth arena",
            "Click drone targets across near and far planes",
            "Track accuracy across all depth layers",
        ],
        keywords: ["3d", "aim", "spatial", "depth", "webgl", "gaming"],
    },

    // 2-Player Battle Arena (3)
    {
        href: "/multiplayer/reaction-duel",
        title: "2-Player Reaction Duel",
        arena: "2-Player",
        plainSummary: "Face off on one keyboard or touchscreen — first person to tap on green wins the round.",
        duration: "1 min",
        controls: "2 Players",
        goalIds: ["play-friends", "quick-check"],
        steps: [
            "Player 1 uses Left side / A, Player 2 uses Right / L",
            "Wait together for the center signal to turn green",
            "First clean tap scores — best of 5 wins",
        ],
        featured: true,
        keywords: ["2 player", "multiplayer", "duel", "friends", "reaction", "versus"],
    },
    {
        href: "/multiplayer/math-tug-of-war",
        title: "Math Tug-of-War (2P)",
        arena: "2-Player",
        plainSummary: "Two players race to solve quick math equations — every right answer pulls the rope your way.",
        duration: "2 min",
        controls: "2 Players",
        goalIds: ["play-friends", "speed-math"],
        steps: [
            "Each player takes one side of the screen",
            "Answer your arithmetic prompt faster than your rival",
            "Pull the center marker across your goal line",
        ],
        featured: true,
        keywords: ["2 player", "math", "tug of war", "friends", "classroom", "versus"],
    },
    {
        href: "/multiplayer/cannon-battle",
        title: "Gravity Cannon Battle (2P)",
        arena: "2-Player",
        plainSummary: "Take turns aiming cannons over mountains while adjusting for changing wind.",
        duration: "3–5 min",
        controls: "2 Players",
        goalIds: ["play-friends"],
        steps: [
            "Adjust your cannon's angle and firing power",
            "Check the wind indicator before you shoot",
            "Land direct hits to defeat your rival's base",
        ],
        keywords: ["2 player", "cannon", "artillery", "friends", "turn based", "game"],
    },
    {
        href: "/puzzles/nonogram",
        title: "Daily Nonogram",
        arena: "Puzzles",
        plainSummary: "Fill picture grid squares using consecutive row and column length clues.",
        duration: "2–4 min",
        controls: "Tap or Keys",
        goalIds: ["daily-puzzles"],
        steps: [
            "Check row and column run lengths",
            "Mark forced filled cells and crossed empties",
            "Complete the verified unique grid",
        ],
        featured: true,
        keywords: ["nonogram", "picross", "logic puzzle", "daily puzzle"],
    },
    {
        href: "/puzzles/sudoku",
        title: "Classic 9×9 Sudoku",
        arena: "Puzzles",
        plainSummary: "Place digits 1–9 once in every row, column, and 3×3 box with pencil notes.",
        duration: "3–6 min",
        controls: "Tap or Keys",
        goalIds: ["daily-puzzles"],
        steps: [
            "Select an empty square",
            "Use Pencil Notes or digits 1–9",
            "Finish every row, column, and 3×3 box",
        ],
        featured: true,
        keywords: ["sudoku", "9x9 sudoku", "number grid", "daily puzzle"],
    },
    {
        href: "/puzzles/word-search",
        title: "Native Word Search",
        arena: "Puzzles",
        plainSummary: "Find curated native-language theme words hidden across straight paths.",
        duration: "2–3 min",
        controls: "Tap or Keys",
        goalIds: ["daily-puzzles"],
        steps: [
            "Pick your preferred language theme",
            "Drag or tap start and end letters",
            "Uncover every listed word on the board",
        ],
        featured: true,
        keywords: ["word search", "multilingual", "vocabulary", "daily puzzle"],
    },
    {
        href: "/puzzles/kakuro",
        title: "Daily Kakuro",
        arena: "Puzzles",
        plainSummary: "Fill crossing horizontal and vertical runs with unique digits matching each sum.",
        duration: "3–5 min",
        controls: "Tap or Keys",
        goalIds: ["daily-puzzles"],
        steps: [
            "Read across and down sum clues",
            "Use unique digits 1–9 per run",
            "Match every crossing sum cleanly",
        ],
        keywords: ["kakuro", "cross sums", "math puzzle"],
    },
    {
        href: "/puzzles/hashi",
        title: "Hashi Bridges",
        arena: "Puzzles",
        plainSummary: "Connect numbered islands into one single network without crossing bridges.",
        duration: "2–4 min",
        controls: "Tap or Click",
        goalIds: ["daily-puzzles"],
        steps: [
            "Tap an island and select an adjacent neighbor",
            "Cycle single or double horizontal and vertical bridges",
            "Match every island count in one connected graph",
        ],
        keywords: ["hashi", "bridges", "graph puzzle"],
    },
    {
        href: "/puzzles/minesweeper",
        title: "Daily Minesweeper",
        arena: "Puzzles",
        plainSummary: "Clear all safe cells using adjacent mine numbers in Classic or No-Guess mode.",
        duration: "2–4 min",
        controls: "Tap or Keys",
        goalIds: ["daily-puzzles"],
        steps: [
            "Tap to reveal a safe area",
            "Toggle Flag mode or press F on suspected mines",
            "Uncover every non-mine square to win",
        ],
        keywords: ["minesweeper", "no-guess", "deduction puzzle"],
    },
    {
        href: "/puzzles/anagram",
        title: "Daily Word Scramble",
        arena: "Puzzles",
        plainSummary: "Reorder scrambled native letter tiles into a valid clue-matching word.",
        duration: "1–2 min",
        controls: "Tap or Keys",
        goalIds: ["daily-puzzles"],
        steps: [
            "Read the clue and scrambled tiles",
            "Tap letters or type your answer",
            "Match any accepted valid word from the letters",
        ],
        keywords: ["anagram", "word scramble", "native vocabulary"],
    },
];

const CLARITY_BY_HREF = new Map<string, ToolClarityGuide>(
    TOOL_CLARITY_LIST.map((entry) => [entry.href, entry])
);

const KNOWN_LOCALES = new Set([
    "en",
    "es",
    "fr",
    "de",
    "pt",
    "it",
    "nl",
    "pl",
    "ru",
    "ja",
    "ko",
    "zh",
    "hi",
    "ar",
    "tr",
    "vi",
    "id",
    "th",
]);

/**
 * Strips optional locale prefix (e.g. `/es/reflex/reaction`) and trailing slash
 * so lookups always resolve to the canonical route key.
 */
export function normalizeToolHref(rawHref: string): string {
    const trimmed = rawHref.trim().replace(/\/+$/, "") || "/";
    const segments = trimmed.split("/").filter(Boolean);
    if (segments.length >= 2 && KNOWN_LOCALES.has(segments[0])) {
        return `/${segments.slice(1).join("/")}`;
    }
    return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export function getToolClarity(href: string): ToolClarityGuide {
    const normalized = normalizeToolHref(href);
    const exact = CLARITY_BY_HREF.get(normalized);
    if (exact) return exact;

    // Graceful fallback if ever called on an unknown route
    const fallbackTitle = normalized
        .split("/")
        .filter(Boolean)
        .pop()
        ?.replace(/-/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase()) || "Interactive Tool";

    return {
        href: normalized,
        title: fallbackTitle,
        arena: "Interactive Tool",
        plainSummary: "Open this interactive browser tool to test your skill with instant local feedback.",
        duration: "1–2 min",
        controls: "Tap or Click",
        goalIds: ["quick-check"],
        steps: [
            "Open the tool and read the short prompt",
            "Complete the interactive round",
            "Review your instant score locally",
        ],
        keywords: [],
    };
}

export function getGoalMeta(goalId: UserGoalId): UserGoalMeta {
    return USER_GOALS.find((g) => g.id === goalId) ?? USER_GOALS[0];
}

const POPULAR_STARTER_ORDER = [
    "/cognitive-profile",
    "/reflex/reaction",
    "/puzzles/mini-crossword",
    "/speed/typing",
    "/speed/mental-math-sprint",
    "/accuracy/hearing-test",
    "/puzzles/connections",
    "/memory/sequence",
    "/productivity/graphing-calculator",
    "/classics/wordle",
    "/productivity/focus-sprint",
    "/multiplayer/reaction-duel",
];

export function getToolsForGoal(goalId: UserGoalId | "popular"): ToolClarityGuide[] {
    if (goalId === "popular") {
        const orderIndex = new Map(POPULAR_STARTER_ORDER.map((href, idx) => [href, idx]));
        return TOOL_CLARITY_LIST.filter((tool) => tool.featured).sort((a, b) => {
            const ia = orderIndex.has(a.href) ? (orderIndex.get(a.href) as number) : 999;
            const ib = orderIndex.has(b.href) ? (orderIndex.get(b.href) as number) : 999;
            return ia - ib;
        });
    }
    return TOOL_CLARITY_LIST.filter((tool) => tool.goalIds.includes(goalId)).sort((a, b) => {
        const aFeat = a.featured ? 0 : 1;
        const bFeat = b.featured ? 0 : 1;
        return aFeat - bFeat;
    });
}

function matchesControlFilter(tool: ToolClarityGuide, filter: ControlQuickFilter): boolean {
    if (filter === "all") return true;
    if (filter === "tap") {
        return (
            tool.controls === "Tap or Click" ||
            tool.controls === "Tap or Keys" ||
            tool.controls === "Mouse / Touch"
        );
    }
    if (filter === "keyboard") {
        return tool.controls === "Keyboard" || tool.controls === "Tap or Keys";
    }
    if (filter === "audio") {
        return tool.controls === "Audio + Tap";
    }
    if (filter === "two-player") {
        return tool.controls === "2 Players";
    }
    return true;
}

function matchesDurationFilter(tool: ToolClarityGuide, filter: DurationQuickFilter): boolean {
    if (filter === "all") return true;
    if (filter === "quick") {
        return (
            tool.duration.includes("sec") ||
            tool.duration === "1 min" ||
            tool.duration === "1–2 min"
        );
    }
    if (filter === "utility") {
        return tool.duration === "Utility";
    }
    return true;
}

export function searchToolsPlainEnglish(
    query: string,
    opts?: {
        goalId?: UserGoalId | "all" | "popular";
        controlFilter?: ControlQuickFilter;
        durationFilter?: DurationQuickFilter;
    }
): ToolClarityGuide[] {
    const q = query.trim().toLowerCase();
    const goalId = opts?.goalId ?? "all";
    const controlFilter = opts?.controlFilter ?? "all";
    const durationFilter = opts?.durationFilter ?? "all";

    let pool: ToolClarityGuide[];
    if (q.length > 0 || goalId === "all") {
        // When a user actively types a keyword, search across all tools so they never hit a false dead-end
        pool = TOOL_CLARITY_LIST;
    } else if (goalId === "popular") {
        pool = getToolsForGoal("popular");
    } else {
        pool = getToolsForGoal(goalId);
    }

    return pool.filter((tool) => {
        if (!matchesControlFilter(tool, controlFilter)) return false;
        if (!matchesDurationFilter(tool, durationFilter)) return false;
        if (!q) return true;

        const haystack = [
            tool.title,
            tool.arena,
            tool.plainSummary,
            tool.duration,
            tool.controls,
            ...tool.steps,
            ...tool.keywords,
        ]
            .join(" ")
            .toLowerCase();

        return q.split(/\s+/).every((token) => haystack.includes(token));
    });
}
