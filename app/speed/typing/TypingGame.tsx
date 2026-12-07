"use client";

import { ToolIcon } from "@/components/ToolIcon";
import { GameProgressFeedback } from "@/components/GameProgressFeedback";
import { useGameTimers } from "@/hooks/useGameTimers";
import { useLatestCallback } from "@/hooks/useLatestCallback";
import { useToolProgress } from "@/hooks/useToolProgress";
import { safeStorage } from "@/utils/safeStorage";

import { useGameSound } from "@/hooks/useGameSound";
import { AnimatePresence, motion } from "framer-motion";
import { Brain, Flame, Keyboard, Play, RotateCcw, Shield, Star, Trophy, Volume2, VolumeX, Zap } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

/* ─────────────────────────────────────────────
   INLINE GRADIENT MAP (avoids Tailwind purging)
───────────────────────────────────────────── */
const DIFF_GRADIENT: Record<string, string> = {
  beginner:     "linear-gradient(135deg, #047857, #065f46)",
  easy:         "linear-gradient(135deg, #0369a1, #075985)",
  normal:       "linear-gradient(135deg, #1E40AF, #1E3A8A)",
  hard:         "linear-gradient(135deg, #b45309, #92400e)",
  professional: "linear-gradient(135deg, #161614, #2C2B27)",
};

/* ─────────────────────────────────────────────
   DIFFICULTY CONFIG
───────────────────────────────────────────── */
type DiffId = "beginner" | "easy" | "normal" | "hard" | "professional";

interface DiffConfig {
  id: DiffId;
  label: string;
  description: string;
  maxErrors: number; // Max error strikes allowed
  timeLimitSec: number;
  texts: string[];
  icon: React.ElementType;
  textColor: string;
  borderColor: string;
}

const DIFFICULTIES: Record<DiffId, DiffConfig> = {
  beginner: {
    id: "beginner", label: "Beginner", description: "Lowercase only · Short phrases · 60s duration · No strike limits",
    maxErrors: 999, timeLimitSec: 60,
    texts: [
      "the quick brown fox jumps over the lazy dog",
      "pack my box with five dozen liquor jugs",
      "we prompt the system with simple words to type fast",
    ],
    icon: Shield, textColor: "text-emerald-600", borderColor: "border-emerald-400",
  },
  easy: {
    id: "easy", label: "Easy", description: "Basic sentences · Standard punctuation · 60s duration · No strike limits",
    maxErrors: 999, timeLimitSec: 60,
    texts: [
      "Typing is a valuable skill that increases efficiency. Daily practice makes your fingers fly across the keys.",
      "Focus on keeping your hands relaxed and comfortable. Good typing posture prevents fatigue during long sessions.",
      "Simple sentences are easy to type. Always look at the screen, not at your keyboard keys.",
    ],
    icon: Star, textColor: "text-sky-600", borderColor: "border-sky-400",
  },
  normal: {
    id: "normal", label: "Normal", description: "Article paragraphs · Full punctuation & mixed case · 60s duration · 10 errors max",
    maxErrors: 10, timeLimitSec: 60,
    texts: [
      "In a world dominated by software systems, professional touch typing is a crucial capability. Programmers, writers, and digital creators all benefit significantly from high words per minute performance benchmarks.",
      "The Stroop effect is a demonstration of cognitive interference where a delay in the reaction time of a task occurs due to mismatched stimulus properties, such as a color word printed in a conflicting ink tone.",
      "Hand-eye motor coordination is the ability of the vision system to coordinate the information received through the eyes to control, guide, and direct the hands in the accomplishment of a given task.",
    ],
    icon: Zap, textColor: "text-[#1E40AF]", borderColor: "border-[#1E40AF]",
  },
  hard: {
    id: "hard", label: "Hard", description: "Technical coding snippets · Semicolons, brackets, camelCase syntax · 5 errors max",
    maxErrors: 5, timeLimitSec: 60,
    texts: [
      "const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => { setInput(e.target.value); };",
      "<div className=\"flex gap-4 p-5 bg-slate-900 border border-slate-800 rounded-xl shadow-lg relative\" />",
      "function generateStats(hits: number, misses: number) { const ratio = hits / (hits + misses); return Math.round(ratio * 100); }",
    ],
    icon: Flame, textColor: "text-orange-600", borderColor: "border-orange-400",
  },
  professional: {
    id: "professional", label: "Professional", description: "Cyber Cipher Chaos · Brackets, numbers, punctuation symbols · 3 errors max",
    maxErrors: 3, timeLimitSec: 45,
    texts: [
      "zX8#mK(a1$ &P@q9!{eR[u5] - 4Y%vT_7wB! sQ2@jL#9fV%5hN",
      "kL[90]$pQ_3#aF%7vC!2&xM*8(rW)4_eT+6=yU{1}pD",
      "7*xY(9#aL@2%jF_4&pK!8)rW-6+uQ{5}[8]vC/3_sD",
    ],
    icon: Brain, textColor: "text-rose-600", borderColor: "border-rose-500",
  },
};

const DIFF_ORDER: DiffId[] = ["beginner", "easy", "normal", "hard", "professional"];

type TypingDuration = 15 | 30 | 60;
type PromptMode = "prose" | "quote" | "code";

const TYPING_DURATIONS: TypingDuration[] = [15, 30, 60];

const DAILY_QUOTES: string[] = [
  "Simplicity is about subtracting the obvious and adding the meaningful. Focus your attention on one keystroke at a time.",
  "We are what we repeatedly do. Excellence, then, is not an act, but a habit practiced daily with calm precision.",
  "Clarity of thought shows up first in clarity of pace. Slow down enough to stay accurate, and speed follows naturally.",
  "The secret of getting ahead is getting started. Break complex tasks into small manageable blocks and finish each one cleanly.",
  "Attention is the rarest and purest form of generosity. Guard your deep work window as carefully as your finest craft.",
];

const CODE_SNIPPETS: string[] = [
  "export function clamp(val: number, min: number, max: number): number { return Math.max(min, Math.min(max, val)); }",
  "const scores = results.filter((r) => r.accuracy >= 95).map((r) => Math.round(r.wpm)).sort((a, b) => b - a);",
  "async function fetchMetrics(url: string) { const res = await fetch(url); if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); }",
  "interface Benchmark { id: string; wpm: number; accuracy: number; timestamp: number; } const best: Benchmark = { id: 'daily', wpm: 92, accuracy: 99, timestamp: Date.now() };",
];

/* ─────────────────────────────────────────────
   DIFFICULTY CARD
───────────────────────────────────────────── */
function DifficultyCard({
  diffKey, selected, onSelect, highScore, disabled,
}: {
  diffKey: DiffId; selected: boolean; onSelect: () => void; highScore: number; disabled: boolean;
}) {
  const d = DIFFICULTIES[diffKey];
  const Icon = d.icon;
  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.02, y: -2 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      disabled={disabled}
      aria-pressed={selected}
      onClick={disabled ? undefined : onSelect}
      className={`relative w-full text-left rounded-2xl border-2 p-3 transition-all focus:outline-none overflow-hidden ${
        disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
      } ${selected ? `${d.borderColor} bg-white shadow-lg` : "border-[#E6E3DB] bg-white/70 hover:border-[#D8D4C9]"}`}
    >
      {selected && (
        <div className="absolute inset-0 opacity-5" style={{ background: DIFF_GRADIENT[diffKey] }} />
      )}
      <div className="relative z-10 flex items-start gap-3">
        <div className="difficulty-icon w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: DIFF_GRADIENT[diffKey] }}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono font-bold text-xs text-[#161614]">{d.label}</span>
            {selected && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full text-white" style={{ background: DIFF_GRADIENT[diffKey] }}>
                ACTIVE
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#57554E] mt-0.5 leading-tight">{d.description}</p>
          {highScore > 0 && (
            <p className={`text-[11px] font-mono font-bold mt-1 ${d.textColor}`}>Best: {highScore} WPM</p>
          )}
        </div>
      </div>
    </motion.button>
  );
}

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
export default function TypingGame() {
  const { setTimeout, setInterval, clearInterval, cancelTimers } = useGameTimers();

    const { play } = useGameSound();

  const [gameState, setGameState] = useState<"idle" | "playing" | "finished">("idle");
  const [diffId, setDiffId] = useState<DiffId>("normal");
  const [durationSec, setDurationSec] = useState<TypingDuration>(60);
  const [promptMode, setPromptMode] = useState<PromptMode>("prose");
  const [text, setText] = useState("");
  const [input, setInput] = useState("");
  const [startTime, setStartTime] = useState(0);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [errorCount, setErrorCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [muted, setMuted] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const diff = DIFFICULTIES[diffId];

  const [highScores, setHighScores] = useState<Record<DiffId, number>>({
    beginner: 0, easy: 0, normal: 0, hard: 0, professional: 0,
  });

  const playSound = useLatestCallback((type: Parameters<typeof play>[0]) => {
    if (!muted) play(type);
  });

  // Load scores
  useEffect(() => {
    const saved: Record<DiffId, number> = { beginner: 0, easy: 0, normal: 0, hard: 0, professional: 0 };
    DIFF_ORDER.forEach(k => {
      const v = safeStorage.getItem(`reflextry_v2_typing-hs-${k}`);
      if (v !== null && Number.isFinite(Number(v))) saved[k] = Number(v);
    });
    setHighScores(saved);
  }, []);

  const finishGame = useLatestCallback((measuredWpm?: number) => {
    clearInterval(timerRef.current);
    const correct = [...input].filter((char, index) => char === text[index]).length;
    const minutes = startTime ? (performance.now() - startTime) / 60000 : 0;
    setWpm(measuredWpm ?? (minutes > 0 ? Math.round(correct / 5 / minutes) : 0));
    playSound("success");
    setGameState("finished");
  });

  const startGame = useCallback(() => {
    cancelTimers();
    const d = DIFFICULTIES[diffId];
    let randText: string;
    if (promptMode === "quote") {
      const daySeed = new Date().getDate();
      randText = DAILY_QUOTES[daySeed % DAILY_QUOTES.length];
    } else if (promptMode === "code") {
      randText = CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)];
    } else {
      randText = d.texts[Math.floor(Math.random() * d.texts.length)];
    }

    setText(randText);
    setInput("");
    setWpm(0);
    setAccuracy(100);
    setErrorCount(0);
    setTimeLeft(durationSec);
    setGameState("playing");
    setStartTime(0);
    playSound("start");

    setTimeout(() => inputRef.current?.focus(), 100);

  }, [diffId, durationSec, promptMode, playSound]);

  const handleInput = useLatestCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (gameState !== "playing") return;
    const val = e.target.value;
    const currentLength = input.length;

    // Play click audio
    if (val.length > currentLength) {
      playSound("click");
    }

    setInput(val);
    if (!startTime && val.length > 0) {
      const started = performance.now();
      setStartTime(started);
      const deadline = started + durationSec * 1000;
      timerRef.current = setInterval(() => {
        const remaining = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
        setTimeLeft(remaining);
        if (!remaining) finishGame();
      }, 100);
    }

    // Calculate WPM
    const chars = val.length;
    const correctChars = [...val].filter((char, index) => char === text[index]).length;
    const words = correctChars / 5;
    const elapsedMins = startTime ? (performance.now() - startTime) / 60000 : 0;
    let currentWpm = 0;
    if (elapsedMins > 0) {
      currentWpm = Math.round(words / elapsedMins);
      setWpm(currentWpm);
    }

    // Verify errors & Accuracy
    let errors = 0;
    for (let i = 0; i < val.length; i++) {
      if (val[i] !== text[i]) {
        errors++;
      }
    }
    setErrorCount(errors);
    setAccuracy(chars > 0 ? Math.max(0, Math.round(((chars - errors) / chars) * 100)) : 100);

    // Check error strike limits
    if (errors > diff.maxErrors) {
      if (timerRef.current) clearInterval(timerRef.current);
      playSound("error");
      setGameState("finished");
      return;
    }

    // Completion check
    if (val === text) {
      finishGame(currentWpm);
    }
  });

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);


  const progress = useToolProgress({
    toolId: "typing-speed", phase: gameState, difficulty: diffId,
    value: wpm, unit: "wpm", higherIsBetter: true,
    terminal: ["finished"], idle: ["idle"], recordKey: "reflextry_v2_typing-hs-",
    setHighScores, cancelTimers, reset: () => setGameState("idle"),
    eligible: true,
  });

  return (
    <div data-idle={gameState === "idle"} className="game-tool w-full bg-[#FAF9F6] text-[#161614] font-sans relative overflow-hidden py-4 px-2 sm:px-4 lg:px-6 mb-4">
      <GameProgressFeedback result={progress} />

      <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center space-y-6 pt-0">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center w-full">
          <div className="inline-flex items-center justify-center gap-4 mb-1">
            <ToolIcon toolId="/speed/typing" variant="3d-pedestal" size="md" interactive />
            <div className="text-left">
              <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#161614]">Typing Arena</h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-xs font-mono font-medium text-[#57554E] uppercase tracking-[0.2em]">KEYSTROKE LATENCY COUNTER</p>
          </div>
            </div>
          </div>
        </motion.div>

        {/* Main Layout */}
        <div className="game-columns w-full grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">

          {/* ═══ LEFT PANEL ═══ */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="game-settings flex flex-col gap-4">

            {/* Difficulty Selector */}
            <div className="game-difficulty surface-elevated rounded-2xl p-4">
              <div className="text-xs font-mono font-semibold text-[#57554E] uppercase tracking-widest mb-3">Difficulty Level</div>
              <div className="flex flex-col gap-2">
                {DIFF_ORDER.map(key => (
                  <DifficultyCard
                    key={key}
                    diffKey={key}
                    selected={diffId === key}
                    onSelect={() => { if (gameState === "idle" || gameState === "finished") setDiffId(key); }}
                    highScore={highScores[key]}
                    disabled={gameState === "playing"}
                  />
                ))}
              </div>
            </div>

            {/* Stats Panel */}
            <div className="game-stats surface-elevated rounded-2xl p-4">
              <div className="text-xs font-mono font-semibold text-[#57554E] uppercase tracking-widest mb-3">Session Stats</div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3">
                  <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">WPM Rate</div>
                  <div className="text-xl font-mono font-bold text-[#161614] mt-0.5">{wpm}</div>
                </div>
                <div className="bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3">
                  <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">Accuracy</div>
                  <div className="text-xl font-mono font-bold text-[#161614] mt-0.5">{accuracy}%</div>
                </div>
                <div className="bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3">
                  <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">Error Strikes</div>
                  <div className="text-sm font-mono font-bold text-red-500 mt-1.5">
                    {diff.maxErrors === 999 ? "∞" : `${errorCount}/${diff.maxErrors}`}
                  </div>
                </div>
                <div className="bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3">
                  <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">Time Buffer</div>
                  <div className={`text-xl font-mono font-bold mt-0.5 ${timeLeft <= 5 ? "text-red-500" : "text-[#161614]"}`}>
                    {timeLeft}s
                  </div>
                </div>
              </div>

              {/* Best record displayed */}
              {highScores[diffId] > 0 && (
                <div className="mt-3 bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3 flex items-center gap-2">
                  <Trophy className={`w-4 h-4 ${diff.textColor}`} />
                  <div>
                    <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">Best Speed ({diff.label})</div>
                    <div className={`text-sm font-mono font-bold ${diff.textColor}`}>{highScores[diffId]} WPM</div>
                  </div>
                </div>
              )}

              {/* Mute */}
              <button
                onClick={() => setMuted(m => !m)}
                className={`mt-3 w-full p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 ${muted ? "bg-red-50 border-red-200 text-red-600" : "bg-[#FAF9F6] border-[#E6E3DB] text-[#78756C] hover:border-[#D8D4C9] hover:text-[#1E40AF]"}`}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span className="text-xs font-mono font-medium uppercase tracking-widest">{muted ? "Unmute" : "Sound On"}</span>
              </button>
            </div>
          </motion.div>

          {/* ═══ RIGHT PANEL: Game Console ═══ */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="game-arena flex flex-col gap-4">
            {/* Duration (15s / 30s / 60s) & Text Mode (Prose / Daily Quote / Code) Bar */}
            <div className="surface-elevated rounded-2xl p-3.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5" role="group" aria-label="Test duration">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#78756C] mr-1">Time:</span>
                {TYPING_DURATIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    disabled={gameState === "playing"}
                    data-testid={`typing-duration-${sec}`}
                    onClick={() => {
                      setDurationSec(sec);
                      if (gameState !== "playing") setTimeLeft(sec);
                    }}
                    className={`cursor-pointer min-h-[38px] px-3 rounded-lg font-mono text-xs font-semibold transition-colors touch-manipulation disabled:opacity-50 ${
                      durationSec === sec
                        ? "bg-[#161614] text-[#FAF9F6]"
                        : "bg-[#FAF9F6] border border-[#E6E3DB] text-[#57554E] hover:text-[#161614]"
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5" role="group" aria-label="Typing text mode">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#78756C] mr-1">Text:</span>
                {(
                  [
                    { id: "prose", label: "Prose" },
                    { id: "quote", label: "Daily Quote" },
                    { id: "code", label: "Code" },
                  ] as { id: PromptMode; label: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={gameState === "playing"}
                    data-testid={`typing-mode-${m.id}`}
                    onClick={() => setPromptMode(m.id)}
                    className={`cursor-pointer min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors touch-manipulation disabled:opacity-50 ${
                      promptMode === m.id
                        ? "bg-[#1E40AF] text-white"
                        : "bg-[#FAF9F6] border border-[#E6E3DB] text-[#57554E] hover:text-[#161614]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative surface-elevated rounded-2xl overflow-hidden">




              <div className="absolute top-4 left-10 text-[10px] font-mono text-[#78756C] tracking-widest hidden sm:block">
                {diff.label} · {promptMode === "quote" ? "Daily Quote" : promptMode === "code" ? "Code Mode" : "Prose"} · {durationSec}s
              </div>
              <div className="absolute top-4 right-10 text-[10px] font-mono text-[#78756C] tracking-widest hidden sm:block">
                KEYBOARD PROTOCOL: SYNCHRONIZED
              </div>

              <div className="p-6 md:p-8 min-h-[480px] flex flex-col items-center justify-center relative z-10">
                <AnimatePresence mode="wait">

                  {/* ── 1. SELECT SCREEN ── */}
                  {gameState === "idle" && (
                    <motion.div key="select" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0 } }} className="flex flex-col items-center justify-center space-y-8 text-center w-full max-w-md">
                      <div className="game-start-icon relative w-16 h-16 mx-auto flex items-center justify-center">
                        <div className="w-16 h-16 rounded-2xl bg-[#FAF9F6] border border-[#E6E3DB] shadow-xs flex items-center justify-center">
                          <Keyboard className="w-10 h-10 text-[#1E40AF]" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <h2 className="text-xl md:text-2xl font-mono font-bold text-[#161614] uppercase tracking-wider">Keystroke Calibration</h2>
                        <p className="text-xs text-[#57554E] max-w-xs mx-auto leading-relaxed">
                          Measure words per minute typing velocity and letter accuracy. Exceeding strike limits aborts the session.
                        </p>
                        <p className={`game-level-description text-xs font-mono font-semibold ${diff.textColor} mt-1`}>{diff.label}: {diff.description}</p>
                      </div>
                      <motion.button whileHover={{ translateY: -2 }} whileTap={{ translateY: 6 }} onClick={startGame} className="relative group cursor-pointer focus:outline-none select-none">
                        <div className="relative px-10 py-4 rounded-xl text-white font-mono font-bold tracking-widest text-sm flex items-center justify-center gap-2 group-active:translate-y-1.5 shadow-lg" style={{ background: DIFF_GRADIENT[diffId] }}>
                          <Play className="w-4 h-4 fill-current" />
                          Play
                        </div>
                      </motion.button>
                    </motion.div>
                  )}

                  {/* ── 2. PLAYING SCREEN ── */}
                  {gameState === "playing" && (
                    <motion.div
                      key="playing"
                      initial={false}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0 } }}
                      className="w-full relative space-y-6 text-left"
                    >
                      {/* Active Text Area Container */}
                      <div
                        onClick={() => inputRef.current?.focus()}
                        className="relative bg-[#FAF9F6] border border-slate-250 p-6 md:p-8 rounded-3xl shadow-inner min-h-[220px] flex items-center cursor-text"
                      >
                        <div className="pointer-events-none select-none font-mono text-lg md:text-xl leading-relaxed break-words w-full">
                          {text.split("").map((char, i) => {
                            let className = "text-slate-300";
                            if (i < input.length) {
                              className = input[i] === char
                                ? "text-[#161614] font-bold"
                                : "text-red-500 border-b-2 border-red-500 font-bold bg-red-50/50";
                            } else if (i === input.length) {
                              className = "text-[#1E40AF] border-b-2 border-[#1E40AF] font-bold bg-blue-50 animate-pulse";
                            }
                            return (
                              <span key={i} className={className}>
                                {char === " " ? "\u00A0" : char}
                              </span>
                            );
                          })}
                        </div>
                        <textarea
                              autoCapitalize="off" autoCorrect="off" spellCheck={false}
                              onPaste={(event) => event.preventDefault()}
                          ref={inputRef}
                          value={input}
                          onChange={handleInput}
                          className="absolute inset-0 opacity-0 cursor-text resize-none w-full h-full font-mono text-lg"
                          autoFocus
                        />
                      </div>
                      <p className="text-center text-[#57554E] font-mono text-[11px] animate-pulse tracking-widest uppercase">
                        [ CLICK BOX TO FOCUS KEYBOARD INPUT ]
                      </p>
                    </motion.div>
                  )}

                  {/* ── 3. FINISHED SCREEN ── */}
                  {gameState === "finished" && (
                    <motion.div key="finished" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center text-center space-y-6 w-full max-w-sm mx-auto">
                      <div className="relative w-16 h-16 mx-auto flex items-center justify-center bg-emerald-50 border border-emerald-200 rounded-2xl">
                        <Trophy className="w-8 h-8 text-emerald-500" />
                      </div>
                      <div className="space-y-1">
                        <div className="text-2xl font-mono font-black text-emerald-600 tracking-wider">Round complete</div>
                        <p className="text-xs font-mono text-[#78756C]">{diff.label} mode typing completed.</p>
                        {wpm >= highScores[diffId] && wpm > 0 && (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-700 rounded-full px-3 py-1 text-[11px] font-mono font-bold">
                            <Trophy className="w-3.5 h-3.5" />
                            NEW RECORD — {wpm} WPM!
                          </motion.div>
                        )}
                      </div>

                      <div className="bg-[#FAF9F6] border border-[#E6E3DB] rounded-xl p-4 shadow-sm w-full grid grid-cols-2 gap-3 text-left">
                        <div>
                          <div className="text-xs font-mono font-medium text-[#57554E] uppercase mb-1">Keystroke WPM</div>
                          <div className="text-2xl text-[#1E40AF] font-mono font-black">{wpm} WPM</div>
                        </div>
                        <div>
                          <div className="text-xs font-mono font-medium text-[#57554E] uppercase mb-1">Accuracy</div>
                          <div className="text-xl text-[#3F3E39] font-mono font-bold">{accuracy}% ACC</div>
                        </div>
                      </div>

                      <div className="flex gap-3 w-full justify-center">
                        <motion.button whileHover={{ translateY: -2 }} whileTap={{ translateY: 6 }} onClick={startGame} className="relative group cursor-pointer focus:outline-none select-none flex-1">
                          <div className="absolute inset-0 rounded-xl bg-red-700 translate-y-1.5" />
                          <div className="relative py-3 rounded-xl bg-red-500 text-white font-mono font-bold tracking-widest text-xs border border-red-400 group-active:translate-y-1.5 flex items-center justify-center gap-2 shadow-md">
                            <RotateCcw className="w-4 h-4" />
                            Play again
                          </div>
                        </motion.button>
                        <motion.button
                          whileHover={{ translateY: -2 }} whileTap={{ translateY: 6 }}
                          onClick={() => { setGameState("idle"); setInput(""); }}
                          className="relative group cursor-pointer focus:outline-none select-none flex-1"
                        >
                          <div className="absolute inset-0 rounded-xl bg-slate-500 translate-y-1.5" />
                          <div className="relative py-3 rounded-xl bg-slate-600 text-white font-mono font-bold tracking-widest text-xs border border-slate-500 group-active:translate-y-1.5 flex items-center justify-center gap-2 shadow-md">
                            Select Level
                          </div>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>
            </div>

            {/* Abort */}
            {gameState === "playing" && (
              <div className="flex justify-end">
                <button onClickCapture={() => window.dispatchEvent(new Event("game_abort_requested"))}
                  onClick={() => { if (timerRef.current) clearInterval(timerRef.current); setGameState("finished"); }}
                  className="text-xs font-mono font-medium text-[#57554E] hover:text-red-500 transition-colors cursor-pointer"
                >
                  End round ×
                </button>
              </div>
            )}
          </motion.div>
        </div>

        
      </div>
    </div>
  );
}
