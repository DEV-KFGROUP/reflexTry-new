/**
 * Generates 88 unique 3D-look H5-gaming style `.webp` thumbnails (`640x400`)
 * in `public/images/tools/<slug>.webp` using Sharp (SVG -> WebP rasterization).
 */
import sharp from "sharp";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";

const OUT_DIR = path.resolve("public/images/tools");
await mkdir(OUT_DIR, { recursive: true });

const ARENA_THEMES = {
  puzzles: { bg1: "#1E1B4B", bg2: "#312E81", glow: "#6366F1", accent: "#F59E0B", badge: "LOGIC & WORD" },
  classics: { bg1: "#0F172A", bg2: "#1E293B", glow: "#3B82F6", accent: "#10B981", badge: "ARCADE CLASSIC" },
  reflex: { bg1: "#451A03", bg2: "#78350F", glow: "#F59E0B", accent: "#10B981", badge: "REFLEX ms" },
  memory: { bg1: "#1E1B4B", bg2: "#1E3A8A", glow: "#3B82F6", accent: "#38BDF8", badge: "WORKING MEMORY" },
  speed: { bg1: "#022C22", bg2: "#064E3B", glow: "#10B981", accent: "#FBBF24", badge: "SPEED & WPM" },
  accuracy: { bg1: "#064E3B", bg2: "#0F766E", glow: "#14B8A6", accent: "#FDE047", badge: "PRECISION TEST" },
  gaming: { bg1: "#4C0519", bg2: "#881337", glow: "#F43F5E", accent: "#FBBF24", badge: "AIM & GAMING" },
  productivity: { bg1: "#0F172A", bg2: "#134E4A", glow: "#0D9488", accent: "#60A5FA", badge: "STUDY & WORK" },
  stem: { bg1: "#172554", bg2: "#1E3A8A", glow: "#38BDF8", accent: "#F59E0B", badge: "STEM PHYSICS" },
  "lab-3d": { bg1: "#082F49", bg2: "#0C4A6E", glow: "#0EA5E9", accent: "#FDE047", badge: "3D INTERACTIVE" },
  multiplayer: { bg1: "#431407", bg2: "#1E3A8A", glow: "#F97316", accent: "#60A5FA", badge: "2-PLAYER VS" },
};

const ALL_TOOLS = [
  // Puzzles (19)
  { slug: "puzzles-nonogram", arena: "puzzles", title: "Nonogram", sub: "5×5 & 10×10 Clues", kind: "nonogram" },
  { slug: "puzzles-sudoku", arena: "puzzles", title: "9×9 Sudoku", sub: "1–9 Logic Grid", kind: "sudoku9" },
  { slug: "puzzles-word-search", arena: "puzzles", title: "Word Search", sub: "16 Languages", kind: "wordsearch" },
  { slug: "puzzles-queens", arena: "puzzles", title: "Queens", sub: "One Per Region", kind: "queens" },
  { slug: "puzzles-tango", arena: "puzzles", title: "Tango", sub: "Sun & Moon", kind: "tango" },
  { slug: "puzzles-zip", arena: "puzzles", title: "Zip Path", sub: "1→2→3 Trail", kind: "zip" },
  { slug: "puzzles-mini-sudoku", arena: "puzzles", title: "Mini Sudoku", sub: "6×6 Grid", kind: "minisudoku" },
  { slug: "puzzles-patches", arena: "puzzles", title: "Patches", sub: "Area Rectangles", kind: "patches" },
  { slug: "puzzles-kakuro", arena: "puzzles", title: "Kakuro", sub: "Cross Sums", kind: "kakuro" },
  { slug: "puzzles-hashi", arena: "puzzles", title: "Hashi Bridges", sub: "Connect Islands", kind: "hashi" },
  { slug: "puzzles-minesweeper", arena: "puzzles", title: "Minesweeper", sub: "No-Guess Mode", kind: "minesweeper" },
  { slug: "puzzles-anagram", arena: "puzzles", title: "Word Scramble", sub: "Reorder Tiles", kind: "anagram" },
  { slug: "puzzles-sumbreak", arena: "puzzles", title: "Sumbreak", sub: "Merge Blocks", kind: "sumbreak" },
  { slug: "puzzles-wend", arena: "puzzles", title: "Wend", sub: "Word Weave", kind: "wend" },
  { slug: "puzzles-pinpoint", arena: "puzzles", title: "Pinpoint", sub: "5-Clue Link", kind: "pinpoint" },
  { slug: "puzzles-crossclimb", arena: "puzzles", title: "Crossclimb", sub: "Word Ladder", kind: "crossclimb" },
  { slug: "puzzles-mini-crossword", arena: "puzzles", title: "5×5 Crossword", sub: "Daily Mini", kind: "crossword" },
  { slug: "puzzles-connections", arena: "puzzles", title: "Connections", sub: "4×4 Groups", kind: "connections" },
  { slug: "puzzles-print", arena: "puzzles", title: "Print Packs", sub: "A4 & Letter PDF", kind: "print" },

  // Classics (3)
  { slug: "classics-wordle", arena: "classics", title: "Wordle", sub: "5-Letter Guess", kind: "wordle" },
  { slug: "classics-tetris", arena: "classics", title: "Tetris", sub: "60fps SRS", kind: "tetris" },
  { slug: "classics-chess", arena: "classics", title: "Chess vs AI", sub: "8×8 Board", kind: "chess" },

  // Reflex (13)
  { slug: "reflex-reaction", arena: "reflex", title: "Reaction ms", sub: "Tap on Green", kind: "reaction" },
  { slug: "reflex-sound", arena: "reflex", title: "Sound Reflex", sub: "Audio Cue", kind: "soundwave" },
  { slug: "reflex-time-perception", arena: "reflex", title: "Time Estimate", sub: "Internal Clock", kind: "clock" },
  { slug: "reflex-go-no-go", arena: "reflex", title: "Go / No-Go", sub: "Green vs Red", kind: "gonogo" },
  { slug: "reflex-flanker", arena: "reflex", title: "Flanker Arrows", sub: "Center Focus", kind: "flanker" },
  { slug: "reflex-choice-reaction", arena: "reflex", title: "Choice Tap", sub: "4 Lit Pads", kind: "choice" },
  { slug: "reflex-grid", arena: "reflex", title: "Grid Shot", sub: "Rapid Matrix", kind: "gridtarget" },
  { slug: "reflex-peripheral", arena: "reflex", title: "Peripheral", sub: "Side Targets", kind: "peripheral" },
  { slug: "reflex-direction", arena: "reflex", title: "Direction Keys", sub: "Arrow Speed", kind: "dpad" },
  { slug: "reflex-multi-stimulus", arena: "reflex", title: "Multi Stimulus", sub: "Rule Filter", kind: "multishape" },
  { slug: "reflex-sequence-reaction", arena: "reflex", title: "Combo Sequence", sub: "1→2→3→4", kind: "seqnodes" },
  { slug: "reflex-whack-a-mole", arena: "reflex", title: "Target Pop", sub: "Strike Fast", kind: "mole" },
  { slug: "reflex-color-switch", arena: "reflex", title: "Color Switch", sub: "Stroop Flash", kind: "colorswitch" },

  // Memory (12)
  { slug: "memory-sequence", arena: "memory", title: "Sequence", sub: "Repeat Order", kind: "memseq" },
  { slug: "memory-chimp-test", arena: "memory", title: "Chimp Test", sub: "1..9 Masked", kind: "chimp" },
  { slug: "memory-verbal-memory", arena: "memory", title: "Verbal Memory", sub: "Seen / New", kind: "verbal" },
  { slug: "memory-n-back", arena: "memory", title: "Dual N-Back", sub: "N Steps Ago", kind: "nback" },
  { slug: "memory-object-tracking", arena: "memory", title: "Object Track", sub: "Follow Orbs", kind: "tracking" },
  { slug: "memory-number", arena: "memory", title: "Number Recall", sub: "Digit Span", kind: "digits" },
  { slug: "memory-visual", arena: "memory", title: "Visual Grid", sub: "Tile Positions", kind: "visualgrid" },
  { slug: "memory-color", arena: "memory", title: "Color Memory", sub: "Match Hues", kind: "colorpads" },
  { slug: "memory-shape", arena: "memory", title: "Shape Recall", sub: "Geometry Match", kind: "shapes" },
  { slug: "memory-symbol", arena: "memory", title: "Symbol Chain", sub: "Order Glyphs", kind: "symbols" },
  { slug: "memory-word-recall", arena: "memory", title: "Word Recall", sub: "Free Recall", kind: "wordstack" },
  { slug: "memory-card-match", arena: "memory", title: "Card Pairs", sub: "Flip & Match", kind: "cards" },

  // Speed (9)
  { slug: "speed-math", arena: "speed", title: "Daily Math", sub: "60s & Tables", kind: "mathcards" },
  { slug: "speed-mental-math-sprint", arena: "speed", title: "Math Sprint", sub: "120s Quant", kind: "sprintmath" },
  { slug: "speed-typing", arena: "speed", title: "Typing WPM", sub: "16 Languages", kind: "keyboard" },
  { slug: "speed-click", arena: "speed", title: "CPS Click", sub: "Clicks / Sec", kind: "cpsdome" },
  { slug: "speed-schulte-table", arena: "speed", title: "Schulte Table", sub: "1→25 Scan", kind: "schulte" },
  { slug: "speed-words", arena: "speed", title: "Word Typing", sub: "Word Stream", kind: "wordtype" },
  { slug: "speed-grid", arena: "speed", title: "Grid Clear", sub: "Clear Board", kind: "gridclear" },
  { slug: "speed-number-rush", arena: "speed", title: "Number Rush", sub: "Ascend Tap", kind: "numrush" },
  { slug: "speed-quick-sort", arena: "speed", title: "Quick Sort", sub: "Left vs Right", kind: "quicksort" },

  // Accuracy (9)
  { slug: "accuracy-precision-click", arena: "accuracy", title: "Precision Aim", sub: "Micro Targets", kind: "bullseye" },
  { slug: "accuracy-color-blindness", arena: "accuracy", title: "Color Vision", sub: "Dot Plates", kind: "ishihara" },
  { slug: "accuracy-color-match", arena: "accuracy", title: "Color Match", sub: "RGB Tuner", kind: "rgbmatch" },
  { slug: "accuracy-hearing-test", arena: "accuracy", title: "Hearing & Pitch", sub: "Audio Sweep", kind: "hearing" },
  { slug: "accuracy-angle-estimation", arena: "accuracy", title: "Angle Gauge", sub: "Estimate Deg", kind: "protractor" },
  { slug: "accuracy-mental-rotation", arena: "accuracy", title: "3D Rotation", sub: "Same or Mirror", kind: "polycube" },
  { slug: "accuracy-pattern-matching", arena: "accuracy", title: "Pattern Match", sub: "Matrix Logic", kind: "patternmatrix" },
  { slug: "accuracy-image-recognition", arena: "accuracy", title: "Spot Target", sub: "Visual Match", kind: "magnify" },
  { slug: "accuracy-data", arena: "accuracy", title: "Data Entry", sub: "Exact Strings", kind: "dataentry" },

  // Gaming (7)
  { slug: "gaming-aim", arena: "gaming", title: "Aim Trainer", sub: "3D Spheres", kind: "aimspheres" },
  { slug: "gaming-flick-shot", arena: "gaming", title: "Flick Shot", sub: "Snap Vector", kind: "flick" },
  { slug: "gaming-target-tracking", arena: "gaming", title: "Smooth Track", sub: "Lock Target", kind: "beziertrack" },
  { slug: "gaming-endless-dodge", arena: "gaming", title: "Endless Dodge", sub: "Evade Pulse", kind: "dodge" },
  { slug: "gaming-rhythm-tap", arena: "gaming", title: "Rhythm Lanes", sub: "Hit Beat Gems", kind: "rhythm" },
  { slug: "gaming-reaction", arena: "gaming", title: "RPG Parry", sub: "4-Way Shield", kind: "rpgparry" },
  { slug: "gaming-stroop-drop", arena: "gaming", title: "Stroop Drop", sub: "Catch Ink Hue", kind: "stroopdrop" },

  // Productivity (7)
  { slug: "productivity-graphing-calculator", arena: "productivity", title: "Graph Calc", sub: "y = f(x)", kind: "graphcalc" },
  { slug: "productivity-unit-converter", arena: "productivity", title: "Unit Solver", sub: "Physics Units", kind: "units" },
  { slug: "productivity-gpa-calculator", arena: "productivity", title: "GPA & Grades", sub: "Exam Weight", kind: "gpa" },
  { slug: "productivity-flashcards", arena: "productivity", title: "Flashcards", sub: "Study Decks", kind: "flashcards" },
  { slug: "productivity-speed-reading", arena: "productivity", title: "Speed Read", sub: "RSVP Pacer", kind: "rsvp" },
  { slug: "productivity-ten-key", arena: "productivity", title: "10-Key Pad", sub: "KPH Speed", kind: "tenkey" },
  { slug: "productivity-focus-sprint", arena: "productivity", title: "Focus Sprint", sub: "Pomodoro + RT", kind: "pomodoro" },

  // STEM (4)
  { slug: "stem-gravity-lab", arena: "stem", title: "Gravity Orbit", sub: "Orbital Drag", kind: "gravity" },
  { slug: "stem-laser-reflection", arena: "stem", title: "Laser Mirrors", sub: "Optics Beam", kind: "laser" },
  { slug: "stem-projectile-cannon", arena: "stem", title: "Projectile", sub: "Parabolic Arc", kind: "cannon" },
  { slug: "stem-torque-balance", arena: "stem", title: "Torque Beam", sub: "Pivot Mass", kind: "torque" },

  // Lab 3D (2)
  { slug: "lab-3d-solar-gravity", arena: "lab-3d", title: "Solar Well 3D", sub: "3D Gravity", kind: "solar3d" },
  { slug: "lab-3d-spatial-aim", arena: "lab-3d", title: "Spatial Aim 3D", sub: "Depth Drones", kind: "spatial3d" },

  // Multiplayer (3)
  { slug: "multiplayer-reaction-duel", arena: "multiplayer", title: "Reaction Duel", sub: "P1 vs P2", kind: "duel" },
  { slug: "multiplayer-math-tug-of-war", arena: "multiplayer", title: "Math Tug 2P", sub: "Team Pull", kind: "tugwar" },
  { slug: "multiplayer-cannon-battle", arena: "multiplayer", title: "Cannon 2P", sub: "Artillery", kind: "cannon2p" },
];

// Reusable 3D extruded tile helper
function cube3d(x, y, w, h, d, topFill, sideFill, bottomFill, stroke = "rgba(255,255,255,0.22)", label = "", labelColor = "#FFFFFF", fontSize = 20) {
  return `
    <g>
      <polygon points="${x},${y + h} ${x + d * 0.6},${y + h + d * 0.5} ${x + w + d * 0.6},${y + h + d * 0.5} ${x + w},${y + h}" fill="${bottomFill}"/>
      <polygon points="${x + w},${y} ${x + w + d * 0.6},${y + d * 0.5} ${x + w + d * 0.6},${y + h + d * 0.5} ${x + w},${y + h}" fill="${sideFill}"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${topFill}" stroke="${stroke}" stroke-width="1.5"/>
      <rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="4" rx="2" fill="rgba(255,255,255,0.28)"/>
      ${label ? `<text x="${x + w / 2}" y="${y + h / 2 + fontSize * 0.35}" text-anchor="middle" fill="${labelColor}" font-family="ui-monospace, Menlo, monospace" font-weight="800" font-size="${fontSize}">${label}</text>` : ""}
    </g>
  `;
}

function boardBase(cx = 390, cy = 195, w = 260, h = 185, top = "#0F172A", edge = "#020617", rim = "rgba(255,255,255,0.25)") {
  const x = cx - w / 2;
  const y = cy - h / 2;
  return `
    <ellipse cx="${cx + 8}" cy="${y + h + 28}" rx="${w * 0.55}" ry="18" fill="rgba(0,0,0,0.45)" filter="url(#softShadow)"/>
    <rect x="${x}" y="${y + 14}" width="${w}" height="${h}" rx="18" fill="${edge}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${top}" stroke="${rim}" stroke-width="2"/>
    <rect x="${x + 6}" y="${y + 3}" width="${w - 12}" height="5" rx="2.5" fill="rgba(255,255,255,0.18)"/>
  `;
}

function renderScene(tool) {
  const t = ARENA_THEMES[tool.arena];
  switch (tool.kind) {
    case "nonogram": {
      const pattern = [
        [0,1,0,1,0],
        [1,1,1,1,1],
        [1,1,1,1,1],
        [0,1,1,1,0],
        [0,0,1,0,0],
      ];
      let cells = "";
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const px = 315 + c * 36;
          const py = 108 + r * 36;
          const filled = pattern[r][c] === 1;
          cells += cube3d(px, py, 30, 30, 7, filled ? "#38BDF8" : "#F8FAFC", filled ? "#0284C7" : "#CBD5E1", filled ? "#0369A1" : "#94A3B8", "rgba(15,23,42,0.18)", filled ? "" : "×", "#64748B", 16);
        }
      }
      return `${boardBase(405, 198, 250, 224, "#1E293B", "#0F172A")}
        ${[2, 4, 4, 4, 2].map((n, c) => `<text x="${330 + c * 36}" y="99" text-anchor="middle" fill="#C5F536" font-family="monospace" font-weight="800" font-size="14">${n}</text>`).join("")}
        <text x="303" y="130" fill="#F8FAFC" font-family="monospace" font-weight="800" font-size="13" text-anchor="end">1 1</text>
        <text x="303" y="166" fill="#F8FAFC" font-family="monospace" font-weight="800" font-size="13" text-anchor="end">5</text>
        <text x="303" y="202" fill="#F8FAFC" font-family="monospace" font-weight="800" font-size="13" text-anchor="end">5</text>
        <text x="303" y="238" fill="#F8FAFC" font-family="monospace" font-weight="800" font-size="13" text-anchor="end">3</text>
        <text x="303" y="274" fill="#F8FAFC" font-family="monospace" font-weight="800" font-size="13" text-anchor="end">1</text>
        ${cells}`;
    }

    case "sudoku9":
    case "minisudoku": {
      const n = tool.kind === "sudoku9" ? 4 : 3;
      const sample = tool.kind === "sudoku9"
        ? [["5","3","","7"],["6","","1","9"],["","9","8",""],["8","","","3"]]
        : [["1","4","2"],["3","","5"],["6","2",""]];
      let cells = "";
      const cw = tool.kind === "sudoku9" ? 46 : 60;
      const sx = 405 - (n * (cw + 4)) / 2;
      const sy = 198 - (n * (cw + 4)) / 2;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const val = sample[r][c];
          const isHighlight = (r === 1 && c === 1);
          const bg = isHighlight ? "#C5F536" : val ? "#FFFFFF" : "#E2E8F0";
          const side = isHighlight ? "#84CC16" : "#CBD5E1";
          const bot = isHighlight ? "#65A30D" : "#94A3B8";
          cells += cube3d(sx + c * (cw + 5), sy + r * (cw + 5), cw, cw, 8, bg, side, bot, "#1E293B", isHighlight ? "4" : val, isHighlight ? "#161614" : "#1E40AF", 22);
        }
      }
      return `${boardBase(408, 200, 240, 232, "#1E293B", "#0F172A")}${cells}`;
    }

    case "queens": {
      const regions = ["#93C5FD","#FDE68A","#86EFAC","#FBCFE8","#C4B5FD"];
      let cells = "";
      const qPos = new Set(["0-1","1-3","2-0","3-2"]);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const hasQ = qPos.has(`${r}-${c}`);
          const col = regions[(r + c * 2) % regions.length];
          cells += cube3d(306 + c * 50, 102 + r * 48, 44, 42, 7, col, "#64748B", "#475569", "#1E293B", hasQ ? "♛" : "·", "#161614", hasQ ? 26 : 18);
        }
      }
      return `${boardBase(408, 198, 246, 224, "#1E293B", "#0F172A")}${cells}`;
    }

    case "tango": {
      let cells = "";
      const syms = [["☀","☾","☀","☾"],["☾","☀","☾","☀"],["☀","☾","☀","☾"],["☾","☀","☾","☀"]];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const isSun = syms[r][c] === "☀";
          cells += cube3d(306 + c * 50, 102 + r * 48, 44, 42, 7, isSun ? "#FEF3C7" : "#DBEAFE", isSun ? "#F59E0B" : "#3B82F6", isSun ? "#B45309" : "#1D4ED8", "#1E293B", syms[r][c], isSun ? "#B45309" : "#1E40AF", 24);
        }
      }
      return `${boardBase(408, 198, 246, 224, "#0F172A", "#020617")}${cells}
        <circle cx="353" cy="123" r="11" fill="#161614" stroke="#FFF" stroke-width="2"/><text x="353" y="127" text-anchor="middle" fill="#FFF" font-weight="800" font-size="13">=</text>
        <circle cx="403" cy="219" r="11" fill="#161614" stroke="#FFF" stroke-width="2"/><text x="403" y="223" text-anchor="middle" fill="#FFF" font-weight="800" font-size="13">×</text>`;
    }

    case "zip":
    case "hashi":
    case "seqnodes": {
      const nodes = tool.kind === "hashi"
        ? [{x:310,y:125,l:"3"},{x:410,y:125,l:"4"},{x:500,y:125,l:"2"},{x:310,y:245,l:"2"},{x:410,y:245,l:"5"},{x:500,y:245,l:"3"}]
        : [{x:315,y:120,l:"1"},{x:420,y:120,l:"2"},{x:500,y:190,l:"3"},{x:415,y:260,l:"4"},{x:315,y:255,l:"5"}];
      const edges = tool.kind === "hashi"
        ? `<line x1="310" y1="120" x2="410" y2="120" stroke="#38BDF8" stroke-width="6"/><line x1="310" y1="131" x2="410" y2="131" stroke="#38BDF8" stroke-width="6"/><line x1="410" y1="125" x2="500" y2="125" stroke="#38BDF8" stroke-width="7"/><line x1="410" y1="125" x2="410" y2="245" stroke="#38BDF8" stroke-width="7"/><line x1="310" y1="245" x2="410" y2="245" stroke="#38BDF8" stroke-width="7"/>`
        : `<path d="M315 120 L420 120 L500 190 L415 260 L315 255" fill="none" stroke="${t.accent}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
      return `${boardBase(408, 198, 260, 214, "#0F172A", "#020617")}
        ${edges}
        ${nodes.map(n => `
          <circle cx="${n.x}" cy="${n.y + 5}" r="22" fill="#020617"/>
          <circle cx="${n.x}" cy="${n.y}" r="22" fill="#FFFFFF" stroke="${t.glow}" stroke-width="4"/>
          <text x="${n.x}" y="${n.y + 7}" text-anchor="middle" fill="#0F172A" font-family="monospace" font-weight="900" font-size="20">${n.l}</text>
        `).join("")}`;
    }

    case "kakuro":
    case "patches":
    case "sumbreak": {
      if (tool.kind === "sumbreak") {
        return `${boardBase(408, 198, 240, 220, "#1E293B", "#0F172A")}
          ${cube3d(306, 108, 92, 82, 10, "#FBBF24", "#D97706", "#B45309", "#FFF", "16", "#161614", 30)}
          ${cube3d(412, 108, 92, 82, 10, "#F87171", "#DC2626", "#991B1B", "#FFF", "32", "#FFF", 30)}
          ${cube3d(306, 202, 92, 82, 10, "#60A5FA", "#2563EB", "#1E40AF", "#FFF", "8", "#FFF", 30)}
          ${cube3d(412, 202, 92, 82, 10, "#C5F536", "#84CC16", "#4D7C0F", "#FFF", "64", "#161614", 30)}`;
      }
      if (tool.kind === "patches") {
        return `${boardBase(408, 198, 250, 215, "#FFFFFF", "#CBD5E1")}
          ${cube3d(300, 105, 118, 86, 8, "#DBEAFE", "#93C5FD", "#3B82F6", "#1E40AF", "6", "#1E40AF", 28)}
          ${cube3d(428, 105, 86, 184, 8, "#DCFCE7", "#86EFAC", "#22C55E", "#047857", "8", "#047857", 28)}
          ${cube3d(300, 201, 118, 88, 8, "#FEF3C7", "#FDE68A", "#F59E0B", "#B45309", "4", "#B45309", 28)}`;
      }
      return `${boardBase(408, 198, 240, 220, "#0F172A", "#020617")}
        <rect x="304" y="108" width="60" height="58" fill="#1E293B" stroke="#475569"/>
        <line x1="304" y1="108" x2="364" y2="166" stroke="#64748B" stroke-width="2"/>
        <text x="348" y="128" fill="#C5F536" font-family="monospace" font-weight="800" font-size="14" text-anchor="end">4</text>
        <text x="314" y="158" fill="#FFFFFF" font-family="monospace" font-weight="800" font-size="14">9</text>
        ${cube3d(372, 108, 60, 56, 7, "#FFFFFF", "#CBD5E1", "#94A3B8", "#334155", "1", "#1E40AF", 24)}
        ${cube3d(440, 108, 60, 56, 7, "#FFFFFF", "#CBD5E1", "#94A3B8", "#334155", "3", "#1E40AF", 24)}
        ${cube3d(372, 174, 60, 56, 7, "#FEF3C7", "#FDE68A", "#F59E0B", "#334155", "8", "#B45309", 24)}
        ${cube3d(440, 174, 60, 56, 7, "#FFFFFF", "#CBD5E1", "#94A3B8", "#334155", "2", "#1E40AF", 24)}`;
    }

    case "minesweeper": {
      let grid = "";
      const labels = [["1","🚩","2"],["0","1","1"],["💣","2","0"]];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const val = labels[r][c];
          const isMine = val === "💣";
          const isFlag = val === "🚩";
          const bg = isMine ? "#EF4444" : isFlag ? "#FDE047" : "#F8FAFC";
          grid += cube3d(316 + c * 62, 106 + r * 60, 54, 52, 8, bg, "#CBD5E1", "#94A3B8", "#1E293B", val === "0" ? "" : val, isMine ? "#FFF" : "#1E40AF", 24);
        }
      }
      return `${boardBase(408, 198, 240, 224, "#1E293B", "#0F172A")}${grid}`;
    }

    case "wordsearch":
    case "wordle":
    case "anagram":
    case "crossword":
    case "wend":
    case "connections":
    case "crossclimb":
    case "pinpoint": {
      if (tool.kind === "wordle") {
        const tiles = [["W","#16A34A"],["O","#16A34A"],["R","#EAB308"],["D","#475569"],["S","#16A34A"]];
        return `${boardBase(408, 198, 290, 170, "#1E293B", "#0F172A")}
          ${tiles.map(([ch, bg], i) => cube3d(280 + i * 51, 130, 44, 54, 9, bg, "#334155", "#0F172A", "rgba(255,255,255,0.28)", ch, "#FFF", 26)).join("")}
          ${tiles.map(([,], i) => cube3d(280 + i * 51, 198, 44, 48, 8, "#334155", "#1E293B", "#020617", "rgba(255,255,255,0.18)", ["B","R","A","I","N"][i], "#CBD5E1", 22)).join("")}`;
      }
      if (tool.kind === "connections") {
        const bars = [
          { y: 112, c1: "#FACC15", c2: "#CA8A04", text: "CLOUD · RAIN · WIND · MIST" },
          { y: 158, c1: "#4ADE80", c2: "#16A34A", text: "BOOK · PEN · DESK · LAMP" },
          { y: 204, c1: "#60A5FA", c2: "#2563EB", text: "CARD · DICE · CHIP · PAWN" },
          { y: 250, c1: "#C084FC", c2: "#7E22CE", text: "FIRE · STAR · RING · GOLD" },
        ];
        return `${boardBase(408, 198, 285, 224, "#0F172A", "#020617")}
          ${bars.map(b => cube3d(284, b.y, 244, 38, 6, b.c1, b.c2, "#0F172A", "rgba(255,255,255,0.3)", b.text, "#0F172A", 12)).join("")}`;
      }
      const letters = tool.kind === "wordsearch" ? ["S","E","A","R","C","H"] : tool.kind === "anagram" ? ["T","I","L","E","S"] : ["L","O","G","I","C"];
      return `${boardBase(408, 198, 280, 195, "#1E293B", "#0F172A")}
        ${letters.map((ch, i) => cube3d(285 + i * 44, 150 + ((i % 2) * 16), 38, 48, 8, i % 2 === 0 ? "#FDE047" : "#F8FAFC", "#CBD5E1", "#64748B", "#0F172A", ch, "#0F172A", 22)).join("")}`;
    }

    case "print": {
      return `
        <g transform="translate(275,92) rotate(-6)">
          <rect x="18" y="14" width="180" height="220" rx="12" fill="#94A3B8"/>
          <rect x="10" y="7" width="180" height="220" rx="12" fill="#E2E8F0"/>
          <rect x="0" y="0" width="180" height="220" rx="12" fill="#FFFFFF" stroke="#1E293B" stroke-width="3"/>
          <rect x="24" y="24" width="132" height="16" rx="4" fill="#1E40AF"/>
          <rect x="24" y="54" width="132" height="110" rx="6" fill="#F1F5F9" stroke="#334155" stroke-width="2"/>
          <line x1="68" y1="54" x2="68" y2="164" stroke="#94A3B8" stroke-width="2"/>
          <line x1="112" y1="54" x2="112" y2="164" stroke="#94A3B8" stroke-width="2"/>
          <line x1="24" y1="90" x2="156" y2="90" stroke="#94A3B8" stroke-width="2"/>
          <line x1="24" y1="126" x2="156" y2="126" stroke="#94A3B8" stroke-width="2"/>
          <text x="90" y="198" text-anchor="middle" fill="#0F172A" font-family="monospace" font-weight="900" font-size="18">A4 / LETTER</text>
        </g>`;
    }

    case "tetris": {
      return `${boardBase(408, 198, 220, 236, "#0F172A", "#020617")}
        ${cube3d(344, 108, 34, 34, 8, "#38BDF8", "#0284C7", "#0369A1")}
        ${cube3d(382, 108, 34, 34, 8, "#38BDF8", "#0284C7", "#0369A1")}
        ${cube3d(420, 108, 34, 34, 8, "#38BDF8", "#0284C7", "#0369A1")}
        ${cube3d(382, 146, 34, 34, 8, "#38BDF8", "#0284C7", "#0369A1")}
        ${cube3d(325, 222, 34, 34, 8, "#F59E0B", "#D97706", "#92400E")}
        ${cube3d(363, 222, 34, 34, 8, "#F59E0B", "#D97706", "#92400E")}
        ${cube3d(401, 222, 34, 34, 8, "#22C55E", "#16A34A", "#14532D")}
        ${cube3d(439, 222, 34, 34, 8, "#EF4444", "#DC2626", "#991B1B")}`;
    }

    case "chess": {
      let sq = "";
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const dark = (r + c) % 2 === 1;
          sq += `<rect x="${316 + c * 46}" y="${108 + r * 44}" width="46" height="44" fill="${dark ? "#334155" : "#F8FAFC"}"/>`;
        }
      }
      return `${boardBase(408, 198, 224, 214, "#1E293B", "#020617")}
        ${sq}
        <text x="385" y="182" text-anchor="middle" fill="#F59E0B" font-size="52" font-weight="900">♞</text>
        <text x="431" y="236" text-anchor="middle" fill="#1E40AF" font-size="50" font-weight="900">♚</text>`;
    }

    case "reaction":
    case "gonogo":
    case "choice":
    case "cpsdome":
    case "mole": {
      if (tool.kind === "gonogo") {
        return `
          ${cube3d(265, 118, 128, 152, 16, "#10B981", "#059669", "#047857", "#ECFDF5", "GO!", "#FFF", 28)}
          ${cube3d(418, 118, 128, 152, 16, "#EF4444", "#DC2626", "#991B1B", "#FEF2F2", "STOP", "#FFF", 24)}`;
      }
      if (tool.kind === "choice") {
        return `${boardBase(408, 198, 250, 216, "#0F172A", "#020617")}
          ${cube3d(302, 108, 96, 82, 10, "#C5F536", "#84CC16", "#4D7C0F", "#FFF", "NOW!", "#161614", 22)}
          ${cube3d(414, 108, 96, 82, 10, "#334155", "#1E293B", "#0F172A")}
          ${cube3d(302, 202, 96, 82, 10, "#334155", "#1E293B", "#0F172A")}
          ${cube3d(414, 202, 96, 82, 10, "#38BDF8", "#0284C7", "#0369A1")}`;
      }
      const badge = tool.kind === "cpsdome" ? "12.8 CPS" : tool.kind === "mole" ? "STRIKE!" : "182 ms";
      return `${boardBase(408, 198, 260, 200, "#10B981", "#065F46", "#A7F3D0")}
        <circle cx="408" cy="192" r="70" fill="rgba(255,255,255,0.18)" stroke="#FFFFFF" stroke-width="4"/>
        <text x="408" y="201" text-anchor="middle" fill="#FFFFFF" font-family="monospace" font-weight="900" font-size="26">${badge}</text>`;
    }

    case "soundwave":
    case "hearing": {
      const bars = [32, 68, 108, 86, 134, 96, 58, 114, 72, 38];
      return `${boardBase(408, 198, 286, 190, "#0F172A", "#020617")}
        ${bars.map((bh, i) => cube3d(286 + i * 24, 198 - bh / 2, 16, bh, 6, i % 2 === 0 ? "#38BDF8" : "#C5F536", "#0284C7", "#0369A1")).join("")}`;
    }

    case "clock":
    case "pomodoro": {
      const label = tool.kind === "pomodoro" ? "25:00" : "5.00s";
      return `
        <circle cx="408" cy="204" r="96" fill="#020617"/>
        <circle cx="408" cy="194" r="96" fill="#0F172A" stroke="${t.accent}" stroke-width="8"/>
        <circle cx="408" cy="194" r="76" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="4" stroke-dasharray="6 6"/>
        <line x1="408" y1="194" x2="408" y2="136" stroke="#C5F536" stroke-width="6" stroke-linecap="round"/>
        <line x1="408" y1="194" x2="448" y2="194" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
        <text x="408" y="246" text-anchor="middle" fill="#FFFFFF" font-family="monospace" font-weight="900" font-size="22">${label}</text>`;
    }

    case "flanker": {
      return `${boardBase(408, 198, 300, 146, "#0F172A", "#020617")}
        ${["←","←","→","←","←"].map((arr, i) => cube3d(272 + i * 54, 158, 46, 68, 8, i === 2 ? "#C5F536" : "#334155", "#1E293B", "#020617", "#FFF", arr, i === 2 ? "#161614" : "#E2E8F0", 28)).join("")}`;
    }

    case "mathcards":
    case "sprintmath": {
      const eq = tool.kind === "sprintmath" ? "19×21" : "24+18";
      return `${boardBase(408, 198, 280, 196, "#0F172A", "#020617")}
        ${cube3d(292, 118, 228, 72, 10, "#FFFFFF", "#CBD5E1", "#94A3B8", "#1E40AF", `${eq} = ?`, "#0F172A", 32)}
        ${cube3d(292, 206, 68, 52, 8, "#C5F536", "#84CC16", "#4D7C0F", "#0F172A", "60s", "#161614", 18)}
        ${cube3d(372, 206, 68, 52, 8, "#38BDF8", "#0284C7", "#0369A1", "#0F172A", "399", "#FFF", 18)}
        ${cube3d(452, 206, 68, 52, 8, "#F59E0B", "#D97706", "#B45309", "#0F172A", "3♥", "#FFF", 18)}`;
    }

    case "keyboard":
    case "tenkey":
    case "wordtype":
    case "dataentry": {
      const row1 = tool.kind === "tenkey" ? ["7","8","9"] : ["Q","W","E","R"];
      const row2 = tool.kind === "tenkey" ? ["4","5","6"] : ["A","S","D","F"];
      return `${boardBase(408, 198, 260, 196, "#0F172A", "#020617")}
        ${row1.map((k, i) => cube3d(296 + i * 54, 122, 46, 46, 8, i === 1 ? "#C5F536" : "#F8FAFC", "#CBD5E1", "#64748B", "#0F172A", k, "#0F172A", 22)).join("")}
        ${row2.map((k, i) => cube3d(308 + i * 54, 182, 46, 46, 8, "#F8FAFC", "#CBD5E1", "#64748B", "#0F172A", k, "#0F172A", 22)).join("")}
        <text x="408" y="268" text-anchor="middle" fill="#38BDF8" font-family="monospace" font-weight="900" font-size="18">${tool.kind === "tenkey" ? "KPH SPEED" : "84 WPM · 99%"}</text>`;
    }

    case "schulte":
    case "numrush":
    case "digits": {
      const nums = [["7","2","9"],["4","1","6"],["8","3","5"]];
      return `${boardBase(408, 198, 232, 224, "#0F172A", "#020617")}
        ${nums.map((row, r) => row.map((n, c) => cube3d(316 + c * 60, 108 + r * 58, 52, 50, 8, n === "1" ? "#C5F536" : "#F8FAFC", "#CBD5E1", "#64748B", "#0F172A", n, "#0F172A", 24)).join("")).join("")}`;
    }

    case "bullseye":
    case "aimspheres":
    case "flick":
    case "gridtarget":
    case "peripheral": {
      return `
        <circle cx="408" cy="204" r="96" fill="rgba(0,0,0,0.4)"/>
        <circle cx="408" cy="196" r="94" fill="#FFFFFF" stroke="#0F172A" stroke-width="5"/>
        <circle cx="408" cy="196" r="68" fill="#EF4444"/>
        <circle cx="408" cy="196" r="42" fill="#FFFFFF"/>
        <circle cx="408" cy="196" r="20" fill="#1E40AF"/>
        <line x1="296" y1="196" x2="520" y2="196" stroke="rgba(15,23,42,0.45)" stroke-width="2" stroke-dasharray="6 5"/>
        <line x1="408" y1="84" x2="408" y2="308" stroke="rgba(15,23,42,0.45)" stroke-width="2" stroke-dasharray="6 5"/>`;
    }

    case "ishihara": {
      const dots = [
        [360,150,16,"#F97316"],[400,136,18,"#EA580C"],[440,152,15,"#F97316"],
        [345,190,17,"#84CC16"],[388,184,19,"#EA580C"],[432,188,16,"#22C55E"],
        [362,226,16,"#22C55E"],[405,234,19,"#F97316"],[448,224,15,"#84CC16"],
        [390,262,15,"#22C55E"],[426,256,14,"#4ADE80"]
      ];
      return `<circle cx="406" cy="202" r="96" fill="#0F172A"/>
        <circle cx="406" cy="196" r="92" fill="#FEF3C7" stroke="#CBD5E1" stroke-width="4"/>
        ${dots.map(([x,y,r,c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("")}
        <text x="406" y="212" text-anchor="middle" fill="#B91C1C" font-family="monospace" font-weight="900" font-size="48">74</text>`;
    }

    case "rgbmatch":
    case "colorpads":
    case "colorswitch": {
      return `
        ${cube3d(280, 114, 114, 76, 10, "#EF4444", "#DC2626", "#991B1B")}
        ${cube3d(412, 114, 114, 76, 10, "#3B82F6", "#2563EB", "#1E40AF")}
        ${cube3d(280, 206, 114, 76, 10, "#10B981", "#059669", "#047857")}
        ${cube3d(412, 206, 114, 76, 10, "#FBBF24", "#D97706", "#B45309")}`;
    }

    case "memseq":
    case "chimp":
    case "visualgrid":
    case "nback":
    case "cards": {
      const cells = [[1,0,1],[0,1,0],[1,1,0]];
      return `${boardBase(408, 198, 232, 224, "#0F172A", "#020617")}
        ${cells.map((row, r) => row.map((on, c) => cube3d(316 + c * 60, 108 + r * 58, 52, 50, 8, on ? "#38BDF8" : "#334155", on ? "#0284C7" : "#1E293B", "#020617", "rgba(255,255,255,0.22)", tool.kind === "chimp" && on ? String(r * 3 + c + 1) : "", "#FFFFFF", 22)).join("")).join("")}`;
    }

    case "gravity":
    case "solar3d":
    case "beziertrack":
    case "tracking": {
      return `
        <ellipse cx="408" cy="200" rx="145" ry="52" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="3" transform="rotate(-14 408 200)"/>
        <ellipse cx="408" cy="200" rx="98" ry="34" fill="none" stroke="#38BDF8" stroke-width="4" stroke-dasharray="10 6" transform="rotate(16 408 200)"/>
        <circle cx="408" cy="200" r="34" fill="#F59E0B" stroke="#FEF08A" stroke-width="4"/>
        <circle cx="518" cy="176" r="14" fill="#38BDF8" stroke="#FFF" stroke-width="3"/>
        <circle cx="310" cy="222" r="11" fill="#C5F536" stroke="#FFF" stroke-width="2"/>`;
    }

    case "laser": {
      return `${boardBase(408, 198, 270, 210, "#0F172A", "#020617")}
        <polyline points="296,260 408,136 516,240" fill="none" stroke="#C5F536" stroke-width="7" stroke-linecap="round"/>
        <line x1="380" y1="126" x2="436" y2="146" stroke="#38BDF8" stroke-width="8" stroke-linecap="round"/>
        <circle cx="516" cy="240" r="16" fill="#10B981" stroke="#FFF" stroke-width="3"/>`;
    }

    case "cannon":
    case "cannon2p": {
      return `${boardBase(408, 198, 286, 200, "#0F172A", "#020617")}
        <path d="M294 252 Q408 90 522 252" fill="none" stroke="#FBBF24" stroke-width="5" stroke-dasharray="10 8"/>
        <circle cx="294" cy="252" r="18" fill="#38BDF8"/>
        <circle cx="522" cy="252" r="18" fill="#EF4444"/>`;
    }

    case "torque": {
      return `${boardBase(408, 198, 280, 190, "#0F172A", "#020617")}
        <polygon points="384,254 432,254 408,214" fill="#94A3B8"/>
        <line x1="294" y1="210" x2="522" y2="210" stroke="#F8FAFC" stroke-width="10" stroke-linecap="round"/>
        ${cube3d(304, 160, 44, 42, 8, "#38BDF8", "#0284C7", "#0369A1", "#FFF", "5kg", "#FFF", 13)}
        ${cube3d(464, 160, 44, 42, 8, "#F59E0B", "#D97706", "#B45309", "#FFF", "5kg", "#FFF", 13)}`;
    }

    case "graphcalc":
    case "units":
    case "gpa":
    case "rsvp":
    case "flashcards": {
      return `${boardBase(408, 198, 270, 204, "#0F172A", "#020617")}
        <line x1="286" y1="198" x2="530" y2="198" stroke="#475569" stroke-width="2"/>
        <line x1="408" y1="108" x2="408" y2="288" stroke="#475569" stroke-width="2"/>
        <path d="M294 248 C340 124, 380 264, 424 198 C460 144, 494 128, 524 156" fill="none" stroke="#C5F536" stroke-width="6" stroke-linecap="round"/>
        <circle cx="424" cy="198" r="7" fill="#38BDF8" stroke="#FFF" stroke-width="2"/>`;
    }

    case "duel":
    case "tugwar": {
      return `
        ${cube3d(262, 120, 126, 152, 14, "#2563EB", "#1D4ED8", "#1E3A8A", "#FFF", "P1", "#FFF", 34)}
        <text x="408" y="206" text-anchor="middle" fill="#FDE047" font-family="monospace" font-weight="900" font-size="24">VS</text>
        ${cube3d(428, 120, 126, 152, 14, "#F59E0B", "#D97706", "#B45309", "#FFF", "P2", "#161614", 34)}`;
    }

    case "aimspheres":
      return `${boardBase(408, 198, 286, 204, "#0F172A", "#020617")}
        <circle cx="330" cy="146" r="24" fill="#F43F5E" stroke="#FFF" stroke-width="3"/>
        <circle cx="430" cy="184" r="32" fill="#EF4444" stroke="#FFF" stroke-width="3"/>
        <circle cx="494" cy="134" r="18" fill="#FBBF24" stroke="#FFF" stroke-width="3"/>
        <line x1="408" y1="184" x2="452" y2="184" stroke="#C5F536" stroke-width="3"/>
        <line x1="430" y1="162" x2="430" y2="206" stroke="#C5F536" stroke-width="3"/>`;

    case "flick":
      return `${boardBase(408, 198, 286, 204, "#0F172A", "#020617")}
        <line x1="312" y1="248" x2="494" y2="132" stroke="#C5F536" stroke-width="5" stroke-dasharray="10 6"/>
        <circle cx="312" cy="248" r="18" fill="#38BDF8" stroke="#FFF" stroke-width="3"/>
        <circle cx="494" cy="132" r="28" fill="#F43F5E" stroke="#FFF" stroke-width="4"/>`;

    case "gridtarget":
    case "gridclear": {
      const lit = tool.kind === "gridclear" ? new Set([0,1,3,5,6,8]) : new Set([2,4,7]);
      let out = "";
      for (let i = 0; i < 9; i++) {
        const r = Math.floor(i / 3), c = i % 3;
        const on = lit.has(i);
        out += cube3d(316 + c * 62, 108 + r * 58, 54, 50, 8, on ? t.accent : "#1E293B", "#0F172A", "#020617", "rgba(255,255,255,0.2)", on ? "✓" : "", "#161614", 20);
      }
      return `${boardBase(408, 198, 240, 224, "#0F172A", "#020617")}${out}`;
    }

    case "peripheral":
      return `${boardBase(408, 198, 290, 204, "#0F172A", "#020617")}
        <line x1="392" y1="198" x2="424" y2="198" stroke="#94A3B8" stroke-width="4"/>
        <line x1="408" y1="182" x2="408" y2="214" stroke="#94A3B8" stroke-width="4"/>
        <circle cx="294" cy="132" r="24" fill="#C5F536" stroke="#FFF" stroke-width="3"/>
        <circle cx="518" cy="248" r="18" fill="rgba(255,255,255,0.16)" stroke="#38BDF8" stroke-width="2" stroke-dasharray="4 4"/>`;

    case "dpad":
    case "rpgparry": {
      const col = tool.kind === "rpgparry" ? "#F43F5E" : "#F59E0B";
      return `${boardBase(408, 198, 250, 214, "#0F172A", "#020617")}
        ${cube3d(382, 108, 50, 46, 8, col, "#B45309", "#78350F", "#FFF", "↑", "#FFF", 24)}
        ${cube3d(322, 162, 50, 46, 8, "#334155", "#1E293B", "#020617", "#FFF", "←", "#FFF", 24)}
        ${cube3d(442, 162, 50, 46, 8, "#334155", "#1E293B", "#020617", "#FFF", "→", "#FFF", 24)}
        ${cube3d(382, 216, 50, 46, 8, "#334155", "#1E293B", "#020617", "#FFF", "↓", "#FFF", 24)}`;
    }

    case "rhythm":
      return `${boardBase(408, 198, 270, 220, "#0F172A", "#020617")}
        ${[0,1,2,3].map(i => `<line x1="${314 + i * 62}" y1="104" x2="${314 + i * 62}" y2="288" stroke="#334155" stroke-width="4"/>`).join("")}
        <line x1="286" y1="252" x2="530" y2="252" stroke="#C5F536" stroke-width="5"/>
        ${cube3d(296, 128, 36, 28, 6, "#F43F5E", "#BE123C", "#881337")}
        ${cube3d(358, 188, 36, 28, 6, "#38BDF8", "#0284C7", "#0369A1")}
        ${cube3d(420, 236, 36, 28, 6, "#C5F536", "#84CC16", "#4D7C0F")}
        ${cube3d(482, 152, 36, 28, 6, "#FBBF24", "#D97706", "#B45309")}`;

    case "dodge":
      return `${boardBase(408, 198, 276, 210, "#0F172A", "#020617")}
        <circle cx="408" cy="202" r="24" fill="#38BDF8" stroke="#FFF" stroke-width="4"/>
        <circle cx="310" cy="134" r="14" fill="#F43F5E"/>
        <circle cx="512" cy="148" r="14" fill="#F43F5E"/>
        <circle cx="332" cy="264" r="14" fill="#F59E0B"/>
        <circle cx="496" cy="262" r="34" fill="none" stroke="#F43F5E" stroke-width="4" stroke-dasharray="8 6"/>`;

    case "stroopdrop":
      return `${boardBase(408, 198, 270, 216, "#0F172A", "#020617")}
        ${cube3d(330, 114, 156, 52, 9, "#FFFFFF", "#CBD5E1", "#64748B", "#0F172A", "BLUE", "#EF4444", 26)}
        ${cube3d(292, 224, 68, 44, 7, "#EF4444", "#DC2626", "#991B1B", "#FFF", "RED", "#FFF", 13)}
        ${cube3d(374, 224, 68, 44, 7, "#3B82F6", "#2563EB", "#1E40AF", "#FFF", "BLUE", "#FFF", 13)}
        ${cube3d(456, 224, 68, 44, 7, "#10B981", "#059669", "#047857", "#FFF", "GREEN", "#FFF", 12)}`;

    case "multishape":
    case "shapes":
    case "symbols":
      return `${boardBase(408, 198, 280, 198, "#0F172A", "#020617")}
        ${cube3d(284, 134, 72, 116, 10, "#1E293B", "#0F172A", "#020617", "#38BDF8", "▲", "#38BDF8", 38)}
        ${cube3d(372, 134, 72, 116, 10, "#1E293B", "#0F172A", "#020617", "#C5F536", "★", "#C5F536", 38)}
        ${cube3d(460, 134, 72, 116, 10, "#1E293B", "#0F172A", "#020617", "#F59E0B", "◆", "#F59E0B", 38)}`;

    case "verbal":
    case "wordstack":
      return `${boardBase(408, 198, 280, 200, "#0F172A", "#020617")}
        ${cube3d(300, 114, 216, 68, 10, "#FFFFFF", "#CBD5E1", "#64748B", "#1E40AF", tool.kind === "verbal" ? "LANTERN" : "RIVER · CLOUD", "#0F172A", 22)}
        ${cube3d(300, 204, 102, 54, 8, "#38BDF8", "#0284C7", "#0369A1", "#FFF", "SEEN", "#FFF", 18)}
        ${cube3d(414, 204, 102, 54, 8, "#C5F536", "#84CC16", "#4D7C0F", "#161614", "NEW", "#161614", 18)}`;

    case "protractor":
      return `${boardBase(408, 198, 270, 206, "#0F172A", "#020617")}
        <path d="M312 252 A96 96 0 0 1 504 252 Z" fill="rgba(56,189,248,0.18)" stroke="#38BDF8" stroke-width="4"/>
        <line x1="408" y1="252" x2="486" y2="162" stroke="#C5F536" stroke-width="6" stroke-linecap="round"/>
        <text x="408" y="232" text-anchor="middle" fill="#FFFFFF" font-family="monospace" font-weight="900" font-size="24">42°</text>`;

    case "polycube":
      return `${boardBase(408, 198, 280, 200, "#0F172A", "#020617")}
        ${cube3d(292, 162, 42, 42, 10, "#38BDF8", "#0284C7", "#0369A1")}
        ${cube3d(334, 162, 42, 42, 10, "#38BDF8", "#0284C7", "#0369A1")}
        ${cube3d(334, 120, 42, 42, 10, "#38BDF8", "#0284C7", "#0369A1")}
        <text x="408" y="190" text-anchor="middle" fill="#C5F536" font-weight="900" font-size="28">↻</text>
        ${cube3d(442, 140, 42, 42, 10, "#F59E0B", "#D97706", "#B45309")}
        ${cube3d(442, 182, 42, 42, 10, "#F59E0B", "#D97706", "#B45309")}
        ${cube3d(484, 182, 42, 42, 10, "#F59E0B", "#D97706", "#B45309")}`;

    case "patternmatrix":
    case "magnify":
      return `${boardBase(408, 198, 250, 214, "#0F172A", "#020617")}
        ${cube3d(306, 114, 56, 52, 7, "#38BDF8", "#0284C7", "#0369A1", "#FFF", "●", "#FFF", 22)}
        ${cube3d(374, 114, 56, 52, 7, "#38BDF8", "#0284C7", "#0369A1", "#FFF", "▲", "#FFF", 22)}
        ${cube3d(442, 114, 56, 52, 7, "#C5F536", "#84CC16", "#4D7C0F", "#161614", "?", "#161614", 24)}
        <circle cx="445" cy="230" r="32" fill="rgba(56,189,248,0.22)" stroke="#FFFFFF" stroke-width="5"/>
        <line x1="468" y1="252" x2="496" y2="278" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>`;

    case "quicksort":
      return `${boardBase(408, 198, 286, 198, "#0F172A", "#020617")}
        ${cube3d(282, 148, 92, 92, 10, "#10B981", "#059669", "#047857", "#FFF", "← A", "#FFF", 24)}
        ${cube3d(442, 148, 92, 92, 10, "#F59E0B", "#D97706", "#B45309", "#FFF", "B →", "#161614", 24)}`;

    case "units":
      return `${boardBase(408, 198, 286, 192, "#0F172A", "#020617")}
        ${cube3d(282, 144, 100, 92, 10, "#38BDF8", "#0284C7", "#0369A1", "#FFF", "1 km", "#FFF", 22)}
        <text x="408" y="198" text-anchor="middle" fill="#C5F536" font-weight="900" font-size="28">⇄</text>
        ${cube3d(434, 144, 100, 92, 10, "#F8FAFC", "#CBD5E1", "#64748B", "#0F172A", "1000 m", "#0F172A", 18)}`;

    case "gpa":
      return `${boardBase(408, 198, 276, 204, "#0F172A", "#020617")}
        ${cube3d(296, 190, 44, 80, 8, "#38BDF8", "#0284C7", "#0369A1")}
        ${cube3d(356, 152, 44, 118, 8, "#10B981", "#059669", "#047857")}
        ${cube3d(416, 122, 44, 148, 8, "#C5F536", "#84CC16", "#4D7C0F")}
        <text x="498" y="168" text-anchor="middle" fill="#FFFFFF" font-family="monospace" font-weight="900" font-size="24">3.9</text>
        <text x="498" y="192" text-anchor="middle" fill="#C5F536" font-family="monospace" font-weight="800" font-size="14">GPA</text>`;

    case "flashcards":
      return `
        <g transform="translate(292,102)">
          <rect x="20" y="18" width="210" height="150" rx="16" fill="#0284C7"/>
          <rect x="10" y="9" width="210" height="150" rx="16" fill="#38BDF8"/>
          <rect x="0" y="0" width="210" height="150" rx="16" fill="#FFFFFF" stroke="#0F172A" stroke-width="4"/>
          <text x="105" y="64" text-anchor="middle" fill="#1E40AF" font-family="monospace" font-weight="900" font-size="20">Q: Formula?</text>
          <text x="105" y="106" text-anchor="middle" fill="#475569" font-family="monospace" font-weight="700" font-size="16">Flip Card ↻</text>
        </g>`;

    case "rsvp":
      return `${boardBase(408, 198, 290, 174, "#0F172A", "#020617")}
        <text x="408" y="206" text-anchor="middle" fill="#FFFFFF" font-family="monospace" font-weight="900" font-size="34">FOC<tspan fill="#F43F5E">U</tspan>S</text>
        <text x="408" y="252" text-anchor="middle" fill="#C5F536" font-family="monospace" font-weight="800" font-size="16">320 WPM RSVP</text>`;

    case "solar3d":
      return `
        <ellipse cx="408" cy="206" rx="156" ry="56" fill="rgba(14,165,233,0.16)" stroke="#38BDF8" stroke-width="3"/>
        <ellipse cx="408" cy="206" rx="108" ry="38" fill="none" stroke="#60A5FA" stroke-width="3" stroke-dasharray="6 4"/>
        <circle cx="408" cy="196" r="38" fill="#F59E0B" stroke="#FEF08A" stroke-width="5"/>
        <circle cx="520" cy="186" r="14" fill="#38BDF8" stroke="#FFF" stroke-width="3"/>
        <circle cx="322" cy="222" r="10" fill="#10B981" stroke="#FFF" stroke-width="2"/>`;

    case "spatial3d":
      return `${boardBase(408, 198, 290, 210, "#082F49", "#020617")}
        <rect x="290" y="114" width="236" height="168" rx="10" fill="none" stroke="rgba(56,189,248,0.35)" stroke-width="2"/>
        <rect x="330" y="142" width="156" height="112" rx="8" fill="none" stroke="rgba(56,189,248,0.55)" stroke-width="2"/>
        <circle cx="330" cy="144" r="14" fill="#C5F536" stroke="#FFF" stroke-width="2"/>
        <circle cx="430" cy="196" r="26" fill="#F43F5E" stroke="#FFF" stroke-width="4"/>
        <circle cx="496" cy="242" r="18" fill="#38BDF8" stroke="#FFF" stroke-width="3"/>`;
  }
}

function escapeXml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildThumbnailSvg(tool) {
  const theme = ARENA_THEMES[tool.arena];
  const scene = renderScene(tool);

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <defs>
        <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${theme.bg1}"/>
          <stop offset="100%" stop-color="${theme.bg2}"/>
        </linearGradient>
        <radialGradient id="spotlight" cx="65%" cy="48%" r="55%">
          <stop offset="0%" stop-color="${theme.glow}" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="${theme.bg1}" stop-opacity="0"/>
        </radialGradient>
        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8"/>
        </filter>
      </defs>

      <!-- H5 Studio Arena Backdrop -->
      <rect width="640" height="400" fill="url(#bgGrad)"/>
      <rect width="640" height="400" fill="url(#spotlight)"/>

      <!-- Subtle Perspective Dot Grid -->
      <g opacity="0.16" fill="#FFFFFF">
        ${Array.from({ length: 8 }, (_, r) =>
          Array.from({ length: 12 }, (_, c) => `<circle cx="${30 + c * 54}" cy="${30 + r * 50}" r="1.8"/>`).join("")
        ).join("")}
      </g>

      <!-- Right Stage: 3D Gameplay Scene -->
      ${scene}

      <!-- Left Stage: Clear Game Identity Plate -->
      <rect x="28" y="34" width="166" height="30" rx="15" fill="rgba(15,23,42,0.72)" stroke="${theme.glow}" stroke-width="1.5"/>
      <text x="111" y="54" text-anchor="middle" fill="#F8FAFC" font-family="ui-monospace, Menlo, monospace" font-weight="800" font-size="12" letter-spacing="1">${escapeXml(theme.badge)}</text>

      <rect x="28" y="290" width="234" height="78" rx="16" fill="rgba(15,23,42,0.82)" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
      <text x="44" y="325" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="22">${escapeXml(tool.title)}</text>
      <text x="44" y="350" fill="#C5F536" font-family="ui-monospace, Menlo, monospace" font-weight="700" font-size="14">${escapeXml(tool.sub)}</text>
    </svg>
  `;
}

let totalBytes = 0;
for (const tool of ALL_TOOLS) {
  const svg = buildThumbnailSvg(tool);
  const outPath = path.join(OUT_DIR, `${tool.slug}.webp`);
  await sharp(Buffer.from(svg))
    .webp({ quality: 86, effort: 5 })
    .toFile(outPath);
  const info = await stat(outPath);
  totalBytes += info.size;
}

console.log(`Generated ${ALL_TOOLS.length} 3D WebP thumbnails in ${OUT_DIR} (${Math.round(totalBytes / 1024)} KB total)`);
