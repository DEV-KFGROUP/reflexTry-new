"use client";

import { ToolIcon } from "@/components/ToolIcon";
import { GameProgressFeedback } from "@/components/GameProgressFeedback";
import { ShareCard } from "@/components/ShareCard";
import { useGameTimers } from "@/hooks/useGameTimers";
import { useLatestCallback } from "@/hooks/useLatestCallback";
import { useToolProgress } from "@/hooks/useToolProgress";
import { useTranslation } from "@/lib/i18n/context";
import { getTodayKey } from "@/lib/puzzles/core";
import {
  MATH_RULE_VERSION,
  generateMathProblemForState,
  normalizeMathInput,
  type MathDiffId,
  type MathPlayMode,
  type MathProblem,
} from "@/lib/speed/math-engine";
import { safeStorage } from "@/utils/safeStorage";
import { useGameSound } from "@/hooks/useGameSound";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Calculator,
  Calendar,
  Flame,
  Grid2x2,
  Infinity as InfinityIcon,
  Play,
  RotateCcw,
  Shield,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const DIFF_GRADIENT: Record<string, string> = {
  beginner: "linear-gradient(135deg, #047857, #065f46)",
  easy: "linear-gradient(135deg, #0369a1, #075985)",
  normal: "linear-gradient(135deg, #1E40AF, #1E3A8A)",
  hard: "linear-gradient(135deg, #b45309, #92400e)",
  professional: "linear-gradient(135deg, #161614, #2C2B27)",
};

type DiffId = MathDiffId;

interface DiffConfig {
  id: DiffId;
  label: string;
  description: string;
  timeLimitSec: number;
  maxMistakes: number;
  icon: React.ElementType;
  textColor: string;
  borderColor: string;
}

const DIFFICULTIES: Record<DiffId, DiffConfig> = {
  beginner: {
    id: "beginner",
    label: "Beginner",
    description: "Addition & Subtraction · Numbers 1-10 · 45s timer · 5 lives",
    timeLimitSec: 45,
    maxMistakes: 5,
    icon: Shield,
    textColor: "text-emerald-600",
    borderColor: "border-emerald-400",
  },
  easy: {
    id: "easy",
    label: "Easy",
    description: "Addition, Subtraction & Multiplication · Numbers 1-12 · 45s · 3 lives",
    timeLimitSec: 45,
    maxMistakes: 3,
    icon: Star,
    textColor: "text-sky-600",
    borderColor: "border-sky-400",
  },
  normal: {
    id: "normal",
    label: "Normal",
    description: "All operators including Division · Numbers 1-20 · 60s · 3 lives",
    timeLimitSec: 60,
    maxMistakes: 3,
    icon: Zap,
    textColor: "text-[#1E40AF]",
    borderColor: "border-[#1E40AF]",
  },
  hard: {
    id: "hard",
    label: "Hard",
    description: "Double operands (e.g. (a + b) * c) · Numbers 1-30 · 60s · 3 lives",
    timeLimitSec: 60,
    maxMistakes: 3,
    icon: Flame,
    textColor: "text-orange-600",
    borderColor: "border-orange-400",
  },
  professional: {
    id: "professional",
    label: "Professional",
    description: "Algebra equations - Solve for X! (e.g. 3x + 5 = 17) · 60s · 3 lives",
    timeLimitSec: 60,
    maxMistakes: 3,
    icon: Brain,
    textColor: "text-rose-600",
    borderColor: "border-rose-500",
  },
};

const DIFF_ORDER: DiffId[] = ["beginner", "easy", "normal", "hard", "professional"];
const TABLES_LIST = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

interface MistakeRecord {
  prompt: string;
  given: string;
  expected: number;
  hint?: string;
}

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
  const desc = t(`priorityGames.speedMath.diff_${diffKey}`, d.description);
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
              {t("stats.best", "Best")}: {highScore} {t("game.pts", "pts")}
            </p>
          )}
        </div>
      </div>
    </motion.button>
  );
}

export default function MathGame() {
  const { t, getLocalizedHref } = useTranslation();
  const { setInterval, clearInterval, cancelTimers } = useGameTimers();
  const { play } = useGameSound();

  const [gameState, setGameState] = useState<"idle" | "playing" | "gameover">("idle");
  const [playMode, setPlayMode] = useState<MathPlayMode>("daily");
  const [diffId, setDiffId] = useState<DiffId>("normal");
  const [selectedTable, setSelectedTable] = useState<number | "mixed">("mixed");
  const [tablesUntimed, setTablesUntimed] = useState(true);
  const [tablesIncludeDiv, setTablesIncludeDiv] = useState(false);

  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [hitsCount, setHitsCount] = useState(0);
  const [missesCount, setMissesCount] = useState(0);
  const [muted, setMuted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const [currentProblem, setCurrentProblem] = useState<MathProblem>({
    prompt: "",
    answer: 0,
  });
  const [questionIndex, setQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [mistakes, setMistakes] = useState<MistakeRecord[]>([]);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  const [practiceHighScores, setPracticeHighScores] = useState<Record<DiffId, number>>({
    beginner: 0,
    easy: 0,
    normal: 0,
    hard: 0,
    professional: 0,
  });
  const [dailyBestToday, setDailyBestToday] = useState<number>(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = useRef<number>(0);
  const expiredRef = useRef<boolean>(false);
  const lastSubmittedQuestionRef = useRef<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const diff = DIFFICULTIES[diffId];
  const todayKey = getTodayKey();
  const isUntimed = playMode === "tables" && tablesUntimed;

  const playSound = useLatestCallback((type: Parameters<typeof play>[0]) => {
    if (!muted) play(type);
  });

  useEffect(() => {
    const saved: Record<DiffId, number> = {
      beginner: 0,
      easy: 0,
      normal: 0,
      hard: 0,
      professional: 0,
    };
    DIFF_ORDER.forEach((k) => {
      const v = safeStorage.getItem(`reflextry_v2_math-hs-${k}`);
      if (v !== null && Number.isFinite(Number(v))) saved[k] = Number(v);
    });
    setPracticeHighScores(saved);
  }, []);

  useEffect(() => {
    const dailyVal = safeStorage.getItem(
      `reflextry_v2_math-daily-${todayKey}-${diffId}`
    );
    setDailyBestToday(
      dailyVal !== null && Number.isFinite(Number(dailyVal)) ? Number(dailyVal) : 0
    );
  }, [todayKey, diffId]);

  const loadProblemAt = useCallback(
    (idx: number) => {
      const next = generateMathProblemForState({
        diffId,
        mode: playMode,
        questionIndex: idx,
        dateKey: todayKey,
        tableOptions: {
          selectedTable,
          includeDivision: tablesIncludeDiv,
        },
      });
      setCurrentProblem(next);
      setQuestionIndex(idx);
      setUserAnswer("");
    },
    [diffId, playMode, todayKey, selectedTable, tablesIncludeDiv]
  );

  const finishRound = useLatestCallback((finalScore: number, completedNormal: boolean) => {
    if (timerRef.current) clearInterval(timerRef.current);
    expiredRef.current = true;
    const elapsed = Math.max(
      0,
      Math.round((performance.now() - startedAtRef.current) / 1000)
    );
    setElapsedSec(isUntimed ? elapsed : Math.min(diff.timeLimitSec, elapsed));
    if (playMode === "daily" && finalScore > dailyBestToday) {
      setDailyBestToday(finalScore);
      safeStorage.setItem(
        `reflextry_v2_math-daily-${todayKey}-${diffId}`,
        String(finalScore)
      );
    }
    playSound(completedNormal ? "levelUp" : "error");
    setGameState("gameover");
  });

  const startGame = useCallback(() => {
    cancelTimers();
    expiredRef.current = false;
    lastSubmittedQuestionRef.current = -1;
    startedAtRef.current = performance.now();

    setScore(0);
    setHitsCount(0);
    setMissesCount(0);
    setElapsedSec(0);
    setMistakes([]);
    setLastFeedback(null);
    setTimeLeft(isUntimed ? 0 : diff.timeLimitSec);
    setGameState("playing");
    loadProblemAt(0);
    playSound("start");

    if (timerRef.current) clearInterval(timerRef.current);
    if (isUntimed) {
      timerRef.current = setInterval(() => {
        const secs = Math.floor((performance.now() - startedAtRef.current) / 1000);
        setTimeLeft(secs);
      }, 200);
    } else {
      const deadline = startedAtRef.current + diff.timeLimitSec * 1000;
      timerRef.current = setInterval(() => {
        const remaining = Math.max(0, (deadline - performance.now()) / 1000);
        setTimeLeft(Math.ceil(remaining));
        if (remaining <= 0) {
          finishRound(score, true);
        }
      }, 50);
    }

    setTimeout(() => inputRef.current?.focus(), 60);
  }, [
    cancelTimers,
    clearInterval,
    diff.timeLimitSec,
    isUntimed,
    loadProblemAt,
    playSound,
    score,
    setInterval,
    finishRound,
  ]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (gameState !== "playing" || expiredRef.current) return;
    if (!isUntimed && timeLeft <= 0) return;

    const num = normalizeMathInput(userAnswer);
    if (num === null) {
      setLastFeedback("Enter a valid integer answer.");
      return;
    }

    if (lastSubmittedQuestionRef.current === questionIndex && num === currentProblem.answer) {
      return;
    }

    setLastFeedback(null);
    const nextIdx = questionIndex + 1;

    if (num === currentProblem.answer) {
      lastSubmittedQuestionRef.current = questionIndex;
      const nextScore = score + 100;
      setHitsCount((h) => h + 1);
      setScore(nextScore);
      playSound("success");
      if (playMode === "tables" && nextIdx >= 12) {
        finishRound(nextScore, true);
        return;
      }
      loadProblemAt(nextIdx);
    } else {
      const nextMisses = missesCount + 1;
      setMissesCount(nextMisses);
      setMistakes((prev) => [
        ...prev,
        {
          prompt: currentProblem.prompt,
          given: userAnswer.trim() || "—",
          expected: currentProblem.answer,
          hint: currentProblem.hint,
        },
      ]);
      playSound("error");
      setUserAnswer("");

      if (playMode === "tables") {
        setLastFeedback(
          currentProblem.hint ||
            `${currentProblem.prompt} = ${currentProblem.answer}`
        );
        if (nextIdx >= 12) {
          finishRound(score, false);
          return;
        }
        loadProblemAt(nextIdx);
        return;
      }

      if (nextMisses >= diff.maxMistakes) {
        finishRound(score, false);
      } else {
        // Advance daily challenge sequence consistently on mistake too
        lastSubmittedQuestionRef.current = questionIndex;
        loadProblemAt(nextIdx);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [clearInterval]);

  const appendKeypad = (token: string) => {
    if (gameState !== "playing" || expiredRef.current) return;
    if (token === "DEL") {
      setUserAnswer((prev) => prev.slice(0, -1));
      return;
    }
    if (token === "-") {
      setUserAnswer((prev) => (prev.startsWith("-") ? prev.slice(1) : `-${prev}`));
      return;
    }
    setUserAnswer((prev) => (prev.length < 8 ? `${prev}${token}` : prev));
  };

  const totalAttempts = hitsCount + missesCount;
  const accuracyText =
    totalAttempts > 0 ? `${Math.round((hitsCount / totalAttempts) * 100)}%` : "—";

  const progress = useToolProgress({
    toolId: "math-speed",
    phase: gameState,
    difficulty: diffId,
    value: score,
    unit: "pts",
    higherIsBetter: true,
    terminal: ["gameover"],
    idle: ["idle"],
    recordKey: "reflextry_v2_math-hs-",
    setHighScores: setPracticeHighScores,
    cancelTimers,
    reset: () => setGameState("idle"),
    eligible: playMode === "practice",
  });

  const activeBest =
    playMode === "daily" ? dailyBestToday : practiceHighScores[diffId];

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
            <ToolIcon toolId="/speed/math" variant="3d-pedestal" size="md" interactive />
            <div className="text-left">
              <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#161614]">
                {playMode === "daily"
                  ? "Daily Mental Math Challenge — 60 Seconds"
                  : t(
                      "priorityGames.speedMath.title",
                      "Mental Math Speed Test: How Many Can You Solve in 60 Seconds?"
                    )}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <p className="text-xs font-mono font-medium text-[#57554E] uppercase tracking-[0.14em]">
                  {t("priorityGames.speedMath.subtitle", "TIMED ARITHMETIC PRACTICE")} ·{" "}
                  v{MATH_RULE_VERSION}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Mode Switcher Bar: Daily / Practice / Multiplication Tables (T01 + T10) */}
        <div
          className="w-full flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E6E3DB] rounded-2xl p-2.5 shadow-xs"
          role="tablist"
          aria-label="Math training mode"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {
                  id: "daily",
                  label: `${t("ui.daily", "Daily")} (${todayKey})`,
                  icon: Calendar,
                },
                {
                  id: "practice",
                  label: t("ui.practice", "Practice"),
                  icon: Zap,
                },
                {
                  id: "tables",
                  label: "Tables (2–12)",
                  icon: Grid2x2,
                },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const active = playMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  disabled={gameState === "playing"}
                  onClick={() => {
                    setPlayMode(m.id);
                    setGameState("idle");
                  }}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                    active
                      ? "bg-[#161614] text-[#FAF9F6]"
                      : "bg-[#FAF9F6] text-[#57554E] border border-[#E6E3DB] hover:text-[#161614]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          <Link
            href={getLocalizedHref("/speed/mental-math-sprint")}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 text-xs font-semibold text-[#1E40AF] hover:underline"
          >
            <span>Try 120s Continuous Sprint</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Main Layout */}
        <div className="game-columns w-full grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">
          {/* LEFT PANEL */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="game-settings flex flex-col gap-4"
          >
            {playMode === "tables" ? (
              <div className="surface-elevated rounded-2xl p-4 space-y-4">
                <div className="text-xs font-mono font-semibold text-[#57554E] uppercase tracking-widest">
                  Multiplication Tables (2–12)
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    disabled={gameState === "playing"}
                    onClick={() => setSelectedTable("mixed")}
                    className={`col-span-4 min-h-[40px] rounded-xl text-xs font-mono font-bold border transition-colors cursor-pointer ${
                      selectedTable === "mixed"
                        ? "bg-[#161614] text-white border-[#161614]"
                        : "bg-white text-[#161614] border-[#E6E3DB]"
                    }`}
                  >
                    Mixed Tables (2–12)
                  </button>
                  {TABLES_LIST.map((num) => (
                    <button
                      key={num}
                      type="button"
                      disabled={gameState === "playing"}
                      onClick={() => setSelectedTable(num)}
                      className={`min-h-[40px] rounded-xl text-xs font-mono font-bold border transition-colors cursor-pointer ${
                        selectedTable === num
                          ? "bg-[#1E40AF] text-white border-[#1E40AF]"
                          : "bg-white text-[#161614] border-[#E6E3DB] hover:bg-[#FAF9F6]"
                      }`}
                    >
                      ×{num}
                    </button>
                  ))}
                </div>

                <div className="space-y-2 pt-2 border-t border-[#E6E3DB]">
                  <button
                    type="button"
                    disabled={gameState === "playing"}
                    aria-pressed={tablesUntimed}
                    onClick={() => setTablesUntimed((v) => !v)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E6E3DB] bg-[#FAF9F6] flex items-center justify-between text-xs font-semibold text-[#161614] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <InfinityIcon className="w-3.5 h-3.5 text-[#1E40AF]" />
                      {t("ui.untimed", "Untimed")}
                    </span>
                    <span className="font-mono text-[11px]">
                      {tablesUntimed ? "ON" : "60s TIMED"}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={gameState === "playing"}
                    aria-pressed={tablesIncludeDiv}
                    onClick={() => setTablesIncludeDiv((v) => !v)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E6E3DB] bg-[#FAF9F6] flex items-center justify-between text-xs font-semibold text-[#161614] cursor-pointer"
                  >
                    <span>Inverse Division (÷)</span>
                    <span className="font-mono text-[11px]">
                      {tablesIncludeDiv ? "INCLUDED" : "OFF"}
                    </span>
                  </button>
                </div>
              </div>
            ) : (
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
                      highScore={
                        playMode === "daily"
                          ? key === diffId
                            ? dailyBestToday
                            : 0
                          : practiceHighScores[key]
                      }
                      disabled={gameState === "playing"}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Stats Panel */}
            <div className="game-stats surface-elevated rounded-2xl p-4">
              <div className="text-xs font-mono font-semibold text-[#57554E] uppercase tracking-widest mb-3">
                {t("game.sessionStats", "Session Stats")}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3">
                  <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">
                    {t("ui.correct", "Correct")}
                  </div>
                  <div className="text-xl font-mono font-bold text-[#161614] mt-0.5 tabular-nums">
                    {hitsCount} / {totalAttempts}
                  </div>
                </div>
                <div className="bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3">
                  <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">
                    {t("ui.accuracy", "Accuracy")}
                  </div>
                  <div className="text-xl font-mono font-bold text-[#161614] mt-0.5 tabular-nums">
                    {accuracyText}
                  </div>
                </div>
                <div className="bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3">
                  <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">
                    {playMode === "tables"
                      ? "Progress"
                      : t("game.remainingLives", "Remaining Lives")}
                  </div>
                  <div className="text-sm font-mono font-bold text-red-600 mt-1.5 tabular-nums">
                    {playMode === "tables"
                      ? `${Math.min(12, questionIndex + (gameState === "gameover" ? 0 : 1))}/12`
                      : `${Math.max(0, diff.maxMistakes - missesCount)} ❤️`}
                  </div>
                </div>
                <div className="bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3">
                  <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">
                    {isUntimed
                      ? t("ui.time", "Time")
                      : t("stats.timeleft", "Time Left")}
                  </div>
                  <div
                    className={`text-xl font-mono font-bold mt-0.5 tabular-nums ${
                      !isUntimed && timeLeft <= 5 ? "text-red-500" : "text-[#161614]"
                    }`}
                  >
                    {timeLeft}s
                  </div>
                </div>
              </div>

              {playMode !== "tables" && activeBest > 0 && (
                <div className="mt-3 bg-[#F3F1EB] border border-[#E6E3DB] rounded-xl p-3 flex items-center gap-2">
                  <Trophy className={`w-4 h-4 ${diff.textColor}`} />
                  <div>
                    <div className="text-[11px] font-mono font-medium text-[#57554E] uppercase tracking-wider">
                      {playMode === "daily" ? `Daily Best (${todayKey})` : t("ui.personalBest", "Personal best")}
                    </div>
                    <div className={`text-sm font-mono font-bold ${diff.textColor}`}>
                      {activeBest} {t("game.pts", "pts")}
                    </div>
                  </div>
                </div>
              )}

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

          {/* RIGHT PANEL: Console */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="game-arena flex flex-col gap-4"
          >
            <div className="relative surface-elevated rounded-2xl overflow-hidden">
              <div className="absolute top-4 left-6 sm:left-10 text-[10px] font-mono text-[#78756C] tracking-widest hidden sm:block">
                {playMode === "tables"
                  ? `TABLES ${selectedTable === "mixed" ? "2–12" : `×${selectedTable}`}`
                  : `${playMode.toUpperCase()} · ${t(
                      `game.diff${diffId.charAt(0).toUpperCase()}${diffId.slice(1)}`,
                      diff.label
                    )}`}
              </div>
              <div className="absolute top-4 right-6 sm:right-10 text-[10px] font-mono text-[#78756C] tracking-widest hidden sm:block">
                {playMode === "daily" ? todayKey : t("priorityGames.speedMath.engineLabel", "MATH TIMER READY")}
              </div>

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
                      <div className="game-start-icon relative w-16 h-16 mx-auto flex items-center justify-center">
                        <div className="w-16 h-16 rounded-2xl bg-[#FAF9F6] border border-[#E6E3DB] shadow-xs flex items-center justify-center">
                          <Calculator className="w-10 h-10 text-[#1E40AF]" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <h2 className="text-xl md:text-2xl font-mono font-bold text-[#161614] uppercase tracking-wider">
                          {playMode === "daily"
                            ? `Daily Math · ${todayKey}`
                            : playMode === "tables"
                              ? "Multiplication Table Practice"
                              : t("priorityGames.speedMath.cardTitle", "Speed Math")}
                        </h2>
                        <p className="text-xs text-[#57554E] max-w-sm mx-auto leading-relaxed">
                          {playMode === "daily"
                            ? `Fixed question sequence across every language for ${todayKey}. ${diff.timeLimitSec} seconds · ${diff.maxMistakes} lives.`
                            : playMode === "tables"
                              ? "12 focused multiplication questions (plus optional inverse division) with worked breakdown examples when missed."
                              : t(
                                  "priorityGames.speedMath.desc",
                                  "Solve timed arithmetic problems accurately before the clock or your lives run out."
                                )}
                        </p>
                        <div className="mt-2 rounded-xl bg-[#FAF9F6] border border-[#E6E3DB] px-3 py-2 text-[11px] font-mono text-[#57554E]">
                          Worked example: 19 × 21 = (20 − 1)(20 + 1) = 400 − 1 = 399
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ translateY: -2 }}
                        whileTap={{ translateY: 6 }}
                        onClick={startGame}
                        className="relative group cursor-pointer focus:outline-none select-none"
                      >
                        <div
                          className="relative px-10 py-4 rounded-xl text-white font-mono font-bold tracking-widest text-sm flex items-center justify-center gap-2 shadow-lg min-h-[48px]"
                          style={{ background: DIFF_GRADIENT[diffId] }}
                        >
                          <Play className="w-4 h-4 fill-current" />
                          {t("ui.start", "Start")}
                        </div>
                      </motion.button>
                    </motion.div>
                  )}

                  {gameState === "playing" && (
                    <motion.div
                      key="playing"
                      initial={false}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0 } }}
                      className="space-y-5 text-center w-full max-w-sm"
                    >
                      <div className="bg-[#FAF9F6] border border-[#E6E3DB] rounded-3xl p-6 py-8 shadow-inner relative overflow-hidden flex flex-col items-center justify-center min-h-[140px]">
                        <motion.div
                          key={`${questionIndex}-${currentProblem.prompt}`}
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="text-4xl md:text-5xl font-bold text-[#161614] font-mono tracking-wider select-none tabular-nums"
                        >
                          {currentProblem.prompt}
                        </motion.div>
                        {lastFeedback && (
                          <p
                            role="status"
                            className="mt-3 text-xs font-mono text-[#B42318] bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1"
                          >
                            {lastFeedback}
                          </p>
                        )}
                      </div>

                      <form onSubmit={handleSubmit} className="space-y-4">
                        <input
                          ref={inputRef}
                          type="text"
                          inputMode="numeric"
                          aria-label="Numeric answer"
                          value={userAnswer}
                          onChange={(e) => setUserAnswer(e.target.value)}
                          className="w-full bg-white border border-[#D8D4C9] text-center text-3xl py-3 text-[#161614] outline-none focus:border-[#1E40AF] focus:ring-2 focus:ring-[#1E40AF]/15 font-mono rounded-2xl shadow-inner tabular-nums"
                          autoFocus
                          placeholder={t(
                            "priorityGames.speedMath.answerPlaceholder",
                            "Type answer..."
                          )}
                        />

                        {/* Thumb-friendly on-screen keypad */}
                        <div className="grid grid-cols-3 gap-2" aria-label="Numeric keypad">
                          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "-", "0", "DEL"].map(
                            (key) => (
                              <button
                                key={key}
                                type="button"
                                onClick={() => appendKeypad(key)}
                                className="min-h-[44px] rounded-xl border border-[#E6E3DB] bg-[#FAF9F6] hover:bg-[#F3F1EB] font-mono font-bold text-base text-[#161614] transition-colors cursor-pointer touch-manipulation"
                              >
                                {key === "DEL" ? "⌫" : key === "-" ? "±" : key}
                              </button>
                            )
                          )}
                        </div>

                        <button
                          type="submit"
                          className="w-full min-h-[48px] rounded-2xl bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-mono font-bold text-xs tracking-widest flex items-center justify-center shadow-md cursor-pointer transition-colors"
                        >
                          {t("priorityGames.speedMath.submitBtn", "SUBMIT ANSWER")}
                        </button>
                      </form>
                    </motion.div>
                  )}

                  {gameState === "gameover" && (
                    <motion.div
                      key="gameover"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0 } }}
                      className="flex flex-col items-center justify-center text-center space-y-5 w-full max-w-md"
                    >
                      <div className="relative w-14 h-14 mx-auto flex items-center justify-center bg-emerald-50 border border-emerald-200 rounded-2xl">
                        <Trophy className="w-7 h-7 text-emerald-600" />
                      </div>
                      <div className="space-y-1">
                        <div className="text-2xl font-mono font-black text-emerald-700 tracking-wider">
                          {t("ui.complete", "Complete")}
                        </div>
                        <p className="text-xs font-mono text-[#78756C]">
                          {playMode === "tables"
                            ? `Multiplication Tables (${selectedTable === "mixed" ? "2–12" : `×${selectedTable}`})`
                            : `${playMode === "daily" ? `Daily (${todayKey})` : "Practice"} · ${t(
                                `game.diff${diffId.charAt(0).toUpperCase()}${diffId.slice(1)}`,
                                diff.label
                              )}`}
                        </p>
                      </div>

                      <div className="bg-[#FAF9F6] border border-[#E6E3DB] rounded-xl p-4 shadow-sm w-full grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                        <div>
                          <div className="text-[11px] font-mono text-[#57554E] uppercase">
                            {t("ui.correct", "Correct")}
                          </div>
                          <div className="text-xl text-[#1E40AF] font-mono font-black tabular-nums">
                            {hitsCount}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] font-mono text-[#57554E] uppercase">
                            Attempts
                          </div>
                          <div className="text-xl text-[#161614] font-mono font-bold tabular-nums">
                            {totalAttempts}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] font-mono text-[#57554E] uppercase">
                            {t("ui.accuracy", "Accuracy")}
                          </div>
                          <div className="text-xl text-[#161614] font-mono font-bold tabular-nums">
                            {accuracyText}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] font-mono text-[#57554E] uppercase">
                            {t("ui.time", "Time")}
                          </div>
                          <div className="text-xl text-[#161614] font-mono font-bold tabular-nums">
                            {elapsedSec}s
                          </div>
                        </div>
                      </div>

                      {mistakes.length > 0 && (
                        <div className="w-full text-left bg-[#FAF9F6] border border-[#E6E3DB] rounded-xl p-3.5 space-y-2 max-h-44 overflow-y-auto">
                          <div className="text-[11px] font-mono font-bold uppercase text-[#57554E]">
                            Review ({mistakes.length})
                          </div>
                          {mistakes.map((m, idx) => (
                            <div
                              key={idx}
                              className="text-xs border-b border-[#E6E3DB] last:border-b-0 pb-1.5 last:pb-0"
                            >
                              <div className="font-mono font-semibold text-[#161614]">
                                {m.prompt} = {m.expected}{" "}
                                <span className="text-[#B42318]">(entered {m.given})</span>
                              </div>
                              {m.hint && (
                                <div className="text-[11px] text-[#57554E] mt-0.5">{m.hint}</div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <ShareCard
                        title={
                          playMode === "tables"
                            ? "Multiplication Tables"
                            : "Daily Mental Math"
                        }
                        modeLabel={
                          playMode === "daily"
                            ? t("ui.daily", "Daily")
                            : playMode === "tables"
                              ? `Tables ${selectedTable}`
                              : t("ui.practice", "Practice")
                        }
                        dateOrLevelLabel={playMode === "daily" ? todayKey : diff.label}
                        metrics={[
                          { label: t("ui.correct", "Correct"), value: `${hitsCount}/${totalAttempts}` },
                          { label: t("ui.accuracy", "Accuracy"), value: accuracyText },
                          { label: t("ui.time", "Time"), value: `${elapsedSec}s` },
                        ]}
                        path="/speed/math"
                        verified={totalAttempts >= 0}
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
                            setScore(0);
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
                  onClick={() => finishRound(score, false)}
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
