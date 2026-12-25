"use client";

import { ToolIcon } from "@/components/ToolIcon";
import { GameProgressFeedback } from "@/components/GameProgressFeedback";
import { ShareCard } from "@/components/ShareCard";
import { useGameTimers } from "@/hooks/useGameTimers";
import { useLatestCallback } from "@/hooks/useLatestCallback";
import { useToolProgress } from "@/hooks/useToolProgress";
import { useTranslation } from "@/lib/i18n/context";
import { SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/config";
import {
  TYPING_LOCALES,
  computeTypingMetrics,
  segmentGraphemes,
} from "@/lib/typing/native-passages";
import { safeStorage } from "@/utils/safeStorage";
import { useGameSound } from "@/hooks/useGameSound";
import { AnimatePresence, motion } from "framer-motion";
import {
  Brain,
  Contrast,
  Flame,
  Globe2,
  Keyboard,
  Play,
  RotateCcw,
  Shield,
  Star,
  Trophy,
  Type,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const DIFF_GRADIENT: Record<string, string> = {
  beginner: "linear-gradient(135deg, #047857, #065f46)",
  easy: "linear-gradient(135deg, #0369a1, #075985)",
  normal: "linear-gradient(135deg, #1E40AF, #1E3A8A)",
  hard: "linear-gradient(135deg, #b45309, #92400e)",
  professional: "linear-gradient(135deg, #161614, #2C2B27)",
};

type DiffId = "beginner" | "easy" | "normal" | "hard" | "professional";

interface DiffConfig {
  id: DiffId;
  label: string;
  description: string;
  maxErrors: number;
  timeLimitSec: number;
  texts: string[];
  icon: React.ElementType;
  textColor: string;
  borderColor: string;
}

const DIFFICULTIES: Record<DiffId, DiffConfig> = {
  beginner: {
    id: "beginner",
    label: "Beginner",
    description: "Lowercase only · Short phrases · 60s duration · No strike limits",
    maxErrors: 999,
    timeLimitSec: 60,
    texts: [
      "the quick brown fox jumps over the lazy dog",
      "pack my box with five dozen liquor jugs",
      "we prompt the system with simple words to type fast",
    ],
    icon: Shield,
    textColor: "text-emerald-600",
    borderColor: "border-emerald-400",
  },
  easy: {
    id: "easy",
    label: "Easy",
    description: "Basic sentences · Standard punctuation · 60s duration · No strike limits",
    maxErrors: 999,
    timeLimitSec: 60,
    texts: [
      "Typing is a practical skill that rewards steady focus. Short daily rounds build comfortable speed.",
      "Focus on keeping your hands relaxed and comfortable while following the prompt carefully.",
    ],
    icon: Star,
    textColor: "text-sky-600",
    borderColor: "border-sky-400",
  },
  normal: {
    id: "normal",
    label: "Normal",
    description: "Article paragraphs · Full punctuation & mixed case · 60s · 10 errors max",
    maxErrors: 10,
    timeLimitSec: 60,
    texts: [
      "Clean touch typing depends on steady rhythm and accurate keystrokes before chasing speed across unfamiliar text.",
      "Compare sessions using the same passage language, duration, and keyboard layout so your numbers remain directly comparable.",
    ],
    icon: Zap,
    textColor: "text-[#1E40AF]",
    borderColor: "border-[#1E40AF]",
  },
  hard: {
    id: "hard",
    label: "Hard",
    description: "Technical coding snippets · Semicolons, brackets, camelCase · 5 errors max",
    maxErrors: 5,
    timeLimitSec: 60,
    texts: [
      "const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => { setInput(e.target.value); };",
      "function generateStats(hits: number, misses: number) { const ratio = hits / (hits + misses); return Math.round(ratio * 100); }",
    ],
    icon: Flame,
    textColor: "text-orange-600",
    borderColor: "border-orange-400",
  },
  professional: {
    id: "professional",
    label: "Professional",
    description: "Symbols & brackets precision · 45s duration · 3 errors max",
    maxErrors: 3,
    timeLimitSec: 45,
    texts: [
      "zX8#mK(a1$ &P@q9!{eR[u5] - 4Y%vT_7wB! sQ2@jL#9fV%5hN",
      "kL[90]$pQ_3#aF%7vC!2&xM*8(rW)4_eT+6=yU{1}pD",
    ],
    icon: Brain,
    textColor: "text-rose-600",
    borderColor: "border-rose-500",
  },
};

const DIFF_ORDER: DiffId[] = ["beginner", "easy", "normal", "hard", "professional"];
type TypingDuration = 15 | 30 | 60;
type PromptMode = "prose" | "quote" | "code";
const TYPING_DURATIONS: TypingDuration[] = [15, 30, 60];

const CODE_SNIPPETS: string[] = [
  "export function clamp(val: number, min: number, max: number): number { return Math.max(min, Math.min(max, val)); }",
  "const scores = results.filter((r) => r.accuracy >= 95).map((r) => Math.round(r.wpm)).sort((a, b) => b - a);",
  "async function fetchMetrics(url: string) { const res = await fetch(url); if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); }",
];

function DifficultyCard({
  diffKey,
  selected,
  onSelect,
  highScore,
  disabled,
}: {
  diffKey: DiffId;
  selected: boolean;
  onSelect: () => void;
  highScore: number;
  disabled: boolean;
}) {
  const { t } = useTranslation();
  const d = DIFFICULTIES[diffKey];
  const Icon = d.icon;
  const label = t(`game.diff${diffKey.charAt(0).toUpperCase()}${diffKey.slice(1)}`, d.label);
  const desc = t(`priorityGames.typing.diff_${diffKey}`, d.description);
  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.02, y: -2 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      disabled={disabled}
      aria-pressed={selected}
      onClick={disabled ? undefined : onSelect}
      className={`relative w-full text-left rounded-2xl border-2 p-3 transition-all focus:outline-none overflow-hidden ${
        disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
      } ${
        selected
          ? `${d.borderColor} bg-white shadow-lg`
          : "border-[#E6E3DB] bg-white/70 hover:border-[#D8D4C9]"
      }`}
    >
      {selected && (
        <div
          className="absolute inset-0 opacity-5"
          style={{ background: DIFF_GRADIENT[diffKey] }}
        />
      )}
      <div className="relative z-10 flex items-start gap-3">
        <div
          className="difficulty-icon w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: DIFF_GRADIENT[diffKey] }}
        >
          <Icon className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono font-bold text-xs text-[#161614]">{label}</span>
            {selected && (
              <span
                className="text-[10px] font-mono px-2 py-0.5 rounded-full text-white"
                style={{ background: DIFF_GRADIENT[diffKey] }}
              >
                {t("game.active", "ACTIVE")}
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#57554E] mt-0.5 leading-tight">{desc}</p>
          {highScore > 0 && (
            <p className={`text-[11px] font-mono font-bold mt-1 ${d.textColor}`}>
              {t("stats.best", "Best")}: {highScore} WPM
            </p>
          )}
        </div>
      </div>
    </motion.button>
  );
}

export default function TypingGame() {
  const { t, locale } = useTranslation();
  const { setTimeout, setInterval, clearInterval, cancelTimers } = useGameTimers();
  const { play } = useGameSound();

  const [gameState, setGameState] = useState<"idle" | "playing" | "finished">("idle");
  const [diffId, setDiffId] = useState<DiffId>("normal");
  const [durationSec, setDurationSec] = useState<TypingDuration>(60);
  const [promptMode, setPromptMode] = useState<PromptMode>("prose");
  const [passageLocale, setPassageLocale] = useState<Locale>(
    TYPING_LOCALES[locale] ? locale : "en"
  );
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  const [text, setText] = useState("");
  const [input, setInput] = useState("");
  const [startTime, setStartTime] = useState(0);
  const [wpm, setWpm] = useState(0);
  const [rawWpm, setRawWpm] = useState(0);
  const [cpm, setCpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [errorCount, setErrorCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [muted, setMuted] = useState(false);

  const isComposingRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const diff = DIFFICULTIES[diffId];
  const corpus = TYPING_LOCALES[passageLocale] || TYPING_LOCALES.en;

  const [highScores, setHighScores] = useState<Record<DiffId, number>>({
    beginner: 0,
    easy: 0,
    normal: 0,
    hard: 0,
    professional: 0,
  });

  const playSound = useLatestCallback((type: Parameters<typeof play>[0]) => {
    if (!muted) play(type);
  });

  useEffect(() => {
    if (gameState === "idle" && TYPING_LOCALES[locale]) {
      setPassageLocale(locale);
    }
  }, [locale, gameState]);

  useEffect(() => {
    const saved: Record<DiffId, number> = {
      beginner: 0,
      easy: 0,
      normal: 0,
      hard: 0,
      professional: 0,
    };
    DIFF_ORDER.forEach((k) => {
      const v = safeStorage.getItem(`reflextry_v2_typing-hs-${k}`);
      if (v !== null && Number.isFinite(Number(v))) saved[k] = Number(v);
    });
    setHighScores(saved);
  }, []);

  const targetSegments = useMemo(
    () => segmentGraphemes(text, passageLocale),
    [text, passageLocale]
  );
  const inputSegments = useMemo(
    () => segmentGraphemes(input, passageLocale),
    [input, passageLocale]
  );

  const finishGame = useLatestCallback((overrideTyped?: string) => {
    clearInterval(timerRef.current);
    const typedText = overrideTyped !== undefined ? overrideTyped : input;
    const elapsedMs = startTime ? performance.now() - startTime : durationSec * 1000;
    const metrics = computeTypingMetrics({
      target: text,
      typed: typedText,
      elapsedMs,
      locale: passageLocale,
    });
    setWpm(metrics.wpm);
    setRawWpm(metrics.rawWpm);
    setCpm(metrics.cpm);
    setAccuracy(metrics.accuracy);
    setErrorCount(metrics.errors);
    playSound("success");
    setGameState("finished");
  });

  const startGame = useCallback(() => {
    cancelTimers();
    const d = DIFFICULTIES[diffId];
    const activeCorpus = TYPING_LOCALES[passageLocale] || TYPING_LOCALES.en;

    let selectedPrompt: string;
    if (promptMode === "code") {
      selectedPrompt = CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)];
    } else if (promptMode === "quote") {
      const daySeed = new Date().getDate();
      selectedPrompt =
        activeCorpus.quotes[daySeed % activeCorpus.quotes.length] ||
        activeCorpus.prose[0];
    } else if (passageLocale === "en" && (diffId === "hard" || diffId === "professional")) {
      selectedPrompt = d.texts[Math.floor(Math.random() * d.texts.length)];
    } else {
      selectedPrompt =
        activeCorpus.prose[Math.floor(Math.random() * activeCorpus.prose.length)];
    }

    setText(selectedPrompt);
    setInput("");
    setWpm(0);
    setRawWpm(0);
    setCpm(0);
    setAccuracy(100);
    setErrorCount(0);
    setTimeLeft(durationSec);
    setGameState("playing");
    setStartTime(0);
    playSound("start");

    setTimeout(() => inputRef.current?.focus(), 100);
  }, [cancelTimers, diffId, durationSec, passageLocale, promptMode, playSound, setTimeout]);

  const evaluateTypedValue = useLatestCallback((val: string, composing: boolean) => {
    if (gameState !== "playing") return;

    const currentStart =
      startTime ||
      (() => {
        const started = performance.now();
        setStartTime(started);
        const deadline = started + durationSec * 1000;
        timerRef.current = setInterval(() => {
          const remaining = Math.max(
            0,
            Math.ceil((deadline - performance.now()) / 1000)
          );
          setTimeLeft(remaining);
          if (remaining <= 0) finishGame();
        }, 100);
        return started;
      })();

    if (composing) {
      return;
    }

    const metrics = computeTypingMetrics({
      target: text,
      typed: val,
      elapsedMs: performance.now() - currentStart,
      locale: passageLocale,
    });
    setWpm(metrics.wpm);
    setRawWpm(metrics.rawWpm);
    setCpm(metrics.cpm);
    setErrorCount(metrics.errors);
    setAccuracy(metrics.accuracy);

    if (metrics.errors > diff.maxErrors) {
      if (timerRef.current) clearInterval(timerRef.current);
      playSound("error");
      setGameState("finished");
      return;
    }

    if (val.normalize("NFC") === text.normalize("NFC")) {
      finishGame(val);
    }
  });

  const handleInput = useLatestCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (gameState !== "playing") return;
    const val = e.target.value;
    if (val.length > input.length) {
      playSound("click");
    }
    setInput(val);
    evaluateTypedValue(val, isComposingRef.current);
  });

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [clearInterval]);

  const primaryMetric = corpus.usesCpmPrimary ? cpm : wpm;
  const primaryUnitLabel = corpus.usesCpmPrimary ? "CPM" : "WPM";

  const progress = useToolProgress({
    toolId: "typing-speed",
    phase: gameState,
    difficulty: diffId,
    value: wpm,
    unit: "wpm",
    higherIsBetter: true,
    terminal: ["finished"],
    idle: ["idle"],
    recordKey: "reflextry_v2_typing-hs-",
    setHighScores,
    cancelTimers,
    reset: () => setGameState("idle"),
    eligible: passageLocale === "en",
  });

  return (
    <div
      data-idle={gameState === "idle"}
      className="game-tool w-full bg-[#FAF9F6] text-[#161614] font-sans relative overflow-hidden py-4 px-2 sm:px-4 lg:px-6 mb-4"
    >
      <GameProgressFeedback result={progress} />

      <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center space-y-6 pt-0">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center w-full"
        >
          <div className="inline-flex items-center justify-center gap-4 mb-1">
            <ToolIcon toolId="/speed/typing" variant="3d-pedestal" size="md" interactive />
            <div className="text-left">
              <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#161614]">
                {t("priorityGames.typing.title", "Typing Speed Test")}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-xs font-mono font-medium text-[#57554E] uppercase tracking-[0.14em]">
                  {t("priorityGames.typing.subtitle", "WPM & ACCURACY TEST")}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Main Layout */}
        <div className="game-columns w-full grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">
          {/* LEFT PANEL */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="game-settings flex flex-col gap-4"
          >
            {/* Native Passage Language Selector */}
            <div className="surface-elevated rounded-2xl p-4 space-y-2.5">
              <label
                htmlFor="typing-language-select"
                className="flex items-center gap-1.5 text-xs font-mono font-semibold text-[#57554E] uppercase tracking-widest"
              >
                <Globe2 className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
                <span>Passage Language</span>
              </label>
              <select
                id="typing-language-select"
                disabled={gameState === "playing"}
                value={passageLocale}
                onChange={(e) => setPassageLocale(e.target.value as Locale)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#D8D4C9] bg-white text-sm font-medium text-[#161614] disabled:opacity-60"
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <option key={loc} value={loc}>
                    {TYPING_LOCALES[loc].label} ({loc})
                  </option>
                ))}
              </select>
              {corpus.imeNote && (
                <p className="text-[11px] text-[#57554E] leading-relaxed">
                  {corpus.imeNote}
                </p>
              )}
            </div>

            {/* Difficulty Selector */}
            <div className="game-difficulty surface-elevated rounded-2xl p-4">
              <div className="text-xs font-mono font-semibold text-[#57554E] uppercase tracking-widest mb-3">
                {t("game.difficultyLevel", "Difficulty Level")}
              </div>
              <div className="flex flex-col gap-2">
                {DIFF_ORDER.map((key) => (
                  <DifficultyCard
                    key={key}
                    diffKey={key}
                    selected={diffId === key}
                    onSelect={() => {
                      if (gameState !== "playing") setDiffId(key);
                    }}
                    highScore={highScores[key]}
                    disabled={gameState === "playing"}
                  />
                ))}
              </div>
            </div>

            {/* Stats Panel */}
            <div className="game-stats surface-elevated rounded-2xl p-4">
              <div className="text-xs font-mono font-semibold text-[#57554E] uppercase tracking-widest mb-3">
                {t("game.sessionStats", "Session Stats")}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3">
                  <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">
                    {primaryUnitLabel}
                  </div>
                  <div className="text-xl font-mono font-bold text-[#161614] mt-0.5 tabular-nums">
                    {primaryMetric}
                  </div>
                </div>
                <div className="bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3">
                  <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">
                    {t("ui.accuracy", "Accuracy")}
                  </div>
                  <div className="text-xl font-mono font-bold text-[#161614] mt-0.5 tabular-nums">
                    {accuracy}%
                  </div>
                </div>
                <div className="bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3">
                  <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">
                    {t("priorityGames.typing.strikesLabel", "Errors")}
                  </div>
                  <div className="text-sm font-mono font-bold text-red-600 mt-1.5 tabular-nums">
                    {diff.maxErrors === 999 ? errorCount : `${errorCount}/${diff.maxErrors}`}
                  </div>
                </div>
                <div className="bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3">
                  <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">
                    {t("stats.timeleft", "Time Left")}
                  </div>
                  <div
                    className={`text-xl font-mono font-bold mt-0.5 tabular-nums ${
                      timeLeft <= 5 ? "text-red-500" : "text-[#161614]"
                    }`}
                  >
                    {timeLeft}s
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className={`mt-3 w-full min-h-[44px] p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  muted
                    ? "bg-red-50 border-red-200 text-red-600"
                    : "bg-[#FAF9F6] border-[#E6E3DB] text-[#78756C] hover:border-[#D8D4C9] hover:text-[#1E40AF]"
                }`}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span className="text-xs font-mono font-medium uppercase tracking-widest">
                  {muted ? t("game.unmute", "Unmute") : t("game.soundOn", "Sound On")}
                </span>
              </button>
            </div>
          </motion.div>

          {/* RIGHT PANEL */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="game-arena flex flex-col gap-4"
          >
            {/* Controls Bar */}
            <div className="surface-elevated rounded-2xl p-3.5 bg-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5" role="group" aria-label="Test duration">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#78756C] mr-1">
                  {t("ui.time", "Time")}:
                </span>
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
                    className={`cursor-pointer min-h-[40px] px-3 rounded-lg font-mono text-xs font-semibold transition-colors disabled:opacity-50 ${
                      durationSec === sec
                        ? "bg-[#161614] text-[#FAF9F6]"
                        : "bg-[#FAF9F6] border border-[#E6E3DB] text-[#57554E]"
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5" role="group" aria-label="Typing text mode">
                {(
                  [
                    { id: "prose", label: t("priorityGames.typing.proseLabel", "Prose") },
                    { id: "quote", label: t("priorityGames.typing.quoteLabel", "Daily Quote") },
                    { id: "code", label: t("priorityGames.typing.codeLabel", "Code") },
                  ] as { id: PromptMode; label: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    disabled={gameState === "playing"}
                    data-testid={`typing-mode-${m.id}`}
                    onClick={() => setPromptMode(m.id)}
                    className={`cursor-pointer min-h-[40px] px-3 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 ${
                      promptMode === m.id
                        ? "bg-[#1E40AF] text-white"
                        : "bg-[#FAF9F6] border border-[#E6E3DB] text-[#57554E]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={largeText}
                  onClick={() => setLargeText((v) => !v)}
                  className={`min-h-[40px] px-2.5 rounded-lg border text-xs font-mono font-semibold flex items-center gap-1 cursor-pointer ${
                    largeText
                      ? "bg-[#161614] text-white border-[#161614]"
                      : "bg-[#FAF9F6] text-[#57554E] border-[#E6E3DB]"
                  }`}
                >
                  <Type className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{largeText ? "Large" : "Std"}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={highContrast}
                  onClick={() => setHighContrast((v) => !v)}
                  className={`min-h-[40px] px-2.5 rounded-lg border text-xs font-mono font-semibold flex items-center gap-1 cursor-pointer ${
                    highContrast
                      ? "bg-[#161614] text-white border-[#161614]"
                      : "bg-[#FAF9F6] text-[#57554E] border-[#E6E3DB]"
                  }`}
                >
                  <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Contrast</span>
                </button>
              </div>
            </div>

            <div className="relative surface-elevated rounded-2xl overflow-hidden">
              <div className="p-6 md:p-8 min-h-[480px] flex flex-col items-center justify-center relative z-10">
                <AnimatePresence mode="wait">
                  {gameState === "idle" && (
                    <motion.div
                      key="select"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0 } }}
                      className="flex flex-col items-center justify-center space-y-6 text-center w-full max-w-md"
                    >
                      <div className="game-start-icon w-16 h-16 rounded-2xl bg-[#FAF9F6] border border-[#E6E3DB] shadow-xs flex items-center justify-center">
                        <Keyboard className="w-10 h-10 text-[#1E40AF]" />
                      </div>
                      <div className="space-y-2">
                        <h2 className="text-xl md:text-2xl font-mono font-bold text-[#161614] uppercase tracking-wider">
                          {corpus.label} ·{" "}
                          {t("priorityGames.typing.cardTitle", "Typing Speed Test")}
                        </h2>
                        <p className="text-xs text-[#57554E] max-w-sm mx-auto leading-relaxed">
                          {t(
                            "priorityGames.typing.desc",
                            "Choose a duration and passage type, then type cleanly to measure WPM/CPM and accuracy."
                          )}
                        </p>
                        <p className="text-[11px] font-mono text-[#57554E]">
                          Formula: WPM = (correct characters ÷ 5) ÷ minutes · CPM = correct characters ÷ minutes
                        </p>
                      </div>
                      <motion.button
                        whileHover={{ translateY: -2 }}
                        whileTap={{ translateY: 6 }}
                        onClick={startGame}
                        className="px-10 py-4 rounded-xl text-white font-mono font-bold tracking-widest text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer min-h-[48px]"
                        style={{ background: DIFF_GRADIENT[diffId] }}
                      >
                        <Play className="w-4 h-4 fill-current" />
                        {t("ui.start", "Start")}
                      </motion.button>
                    </motion.div>
                  )}

                  {gameState === "playing" && (
                    <motion.div
                      key="playing"
                      initial={false}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0 } }}
                      className="w-full relative space-y-5 text-left"
                    >
                      <div
                        onClick={() => inputRef.current?.focus()}
                        className={`relative p-6 md:p-8 rounded-3xl shadow-inner min-h-[220px] flex items-center cursor-text border ${
                          highContrast
                            ? "bg-[#0B1020] border-[#34435D]"
                            : "bg-[#FAF9F6] border-[#D8D4C9]"
                        }`}
                      >
                        <div
                          lang={passageLocale}
                          className={`pointer-events-none select-none font-mono leading-relaxed break-words w-full ${
                            largeText ? "text-xl md:text-2xl" : "text-lg md:text-xl"
                          }`}
                        >
                          {targetSegments.map((char, i) => {
                            let segClass = highContrast
                              ? "text-[#AAB7CD]"
                              : "text-slate-400";
                            if (i < inputSegments.length) {
                              segClass =
                                inputSegments[i] === char
                                  ? highContrast
                                    ? "text-[#C5F536] font-bold"
                                    : "text-[#161614] font-bold"
                                  : highContrast
                                    ? "text-[#FF8A91] underline font-bold bg-[#FF8A91]/20"
                                    : "text-red-600 border-b-2 border-red-500 font-bold bg-red-50";
                            } else if (i === inputSegments.length) {
                              segClass = highContrast
                                ? "text-[#6EA8FF] border-b-2 border-[#6EA8FF] font-bold"
                                : "text-[#1E40AF] border-b-2 border-[#1E40AF] font-bold bg-blue-50";
                            }
                            return (
                              <span key={i} className={segClass}>
                                {char === " " ? "\u00A0" : char}
                              </span>
                            );
                          })}
                        </div>
                        <textarea
                          ref={inputRef}
                          lang={passageLocale}
                          aria-label="Type passage here"
                          autoCapitalize="off"
                          autoCorrect="off"
                          spellCheck={false}
                          onPaste={(event) => event.preventDefault()}
                          onCompositionStart={() => {
                            isComposingRef.current = true;
                          }}
                          onCompositionEnd={(e) => {
                            isComposingRef.current = false;
                            const val = e.currentTarget.value;
                            setInput(val);
                            evaluateTypedValue(val, false);
                          }}
                          value={input}
                          onChange={handleInput}
                          className="absolute inset-0 opacity-0 cursor-text resize-none w-full h-full font-mono text-lg"
                          autoFocus
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#57554E]">
                        <span>
                          {t("priorityGames.typing.clickToType", "[ CLICK BOX TO TYPE ]")}
                        </span>
                        <span>
                          Raw: {rawWpm} WPM · CPM: {cpm}
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {gameState === "finished" && (
                    <motion.div
                      key="finished"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center text-center space-y-5 w-full max-w-md mx-auto"
                    >
                      <div className="w-14 h-14 mx-auto flex items-center justify-center bg-emerald-50 border border-emerald-200 rounded-2xl">
                        <Trophy className="w-7 h-7 text-emerald-600" />
                      </div>
                      <div className="space-y-1">
                        <div className="text-2xl font-mono font-black text-emerald-700 tracking-wider">
                          {t("ui.complete", "Complete")}
                        </div>
                        <p className="text-xs font-mono text-[#78756C]">
                          {corpus.label} · {promptMode} · {durationSec}s · {diff.label}
                        </p>
                      </div>

                      <div className="bg-[#FAF9F6] border border-[#E6E3DB] rounded-xl p-4 shadow-sm w-full grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                        <div>
                          <div className="text-[11px] font-mono text-[#57554E] uppercase">
                            WPM
                          </div>
                          <div className="text-xl text-[#1E40AF] font-mono font-black tabular-nums">
                            {wpm}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] font-mono text-[#57554E] uppercase">
                            CPM
                          </div>
                          <div className="text-xl text-[#161614] font-mono font-bold tabular-nums">
                            {cpm}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] font-mono text-[#57554E] uppercase">
                            Raw
                          </div>
                          <div className="text-xl text-[#57554E] font-mono font-bold tabular-nums">
                            {rawWpm}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] font-mono text-[#57554E] uppercase">
                            {t("ui.accuracy", "Accuracy")}
                          </div>
                          <div className="text-xl text-[#161614] font-mono font-bold tabular-nums">
                            {accuracy}%
                          </div>
                        </div>
                      </div>

                      <p className="text-[11px] font-mono text-[#57554E]">
                        Personal bests compare identical language, text mode, duration, and difficulty settings.
                      </p>

                      <ShareCard
                        title={`Typing (${corpus.label})`}
                        modeLabel={`${promptMode} · ${durationSec}s`}
                        dateOrLevelLabel={diff.label}
                        metrics={[
                          { label: primaryUnitLabel, value: String(primaryMetric) },
                          { label: t("ui.accuracy", "Accuracy"), value: `${accuracy}%` },
                          { label: "Errors", value: String(errorCount) },
                        ]}
                        path="/speed/typing"
                        verified={true}
                        className="w-full text-left"
                      />

                      <div className="flex gap-3 w-full justify-center">
                        <button
                          type="button"
                          onClick={startGame}
                          className="flex-1 min-h-[44px] py-3 rounded-xl bg-[#161614] text-white font-mono font-bold tracking-wider text-xs flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          {t("ui.playAgain", "Play again")}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setGameState("idle");
                            setInput("");
                          }}
                          className="flex-1 min-h-[44px] py-3 rounded-xl border border-[#D8D4C9] bg-white text-[#161614] font-mono font-bold tracking-wider text-xs cursor-pointer"
                        >
                          {t("game.selectLevel", "Select Level")}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {gameState === "playing" && (
              <div className="flex justify-end">
                <button
                  onClickCapture={() =>
                    window.dispatchEvent(new Event("game_abort_requested"))
                  }
                  onClick={() => finishGame()}
                  className="text-xs font-mono font-medium text-[#57554E] hover:text-red-500 transition-colors cursor-pointer"
                >
                  {t("game.endRound", "End round")} ×
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
