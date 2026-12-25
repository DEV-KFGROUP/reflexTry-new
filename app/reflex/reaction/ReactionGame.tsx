"use client";

import { ToolIcon } from "@/components/ToolIcon";
import { GameProgressFeedback } from "@/components/GameProgressFeedback";
import { useGameTimers } from "@/hooks/useGameTimers";
import { useLatestCallback } from "@/hooks/useLatestCallback";
import { useStimulusClock } from "@/hooks/useStimulusClock";
import { useToolProgress } from "@/hooks/useToolProgress";
import { useTranslation } from "@/lib/i18n/context";
import { safeStorage } from "@/utils/safeStorage";
import { useGameSound } from "@/hooks/useGameSound";
import { AnimatePresence, motion } from "framer-motion";
import {
  Brain,
  Flame,
  Play,
  RotateCcw,
  Shield,
  ShieldAlert,
  Star,
  Target,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

/* ─────────────────────────────────────────────
   DIFFICULTY CONFIG (Precision Laboratory Palette)
───────────────────────────────────────────── */
type DiffId = "beginner" | "easy" | "normal" | "hard" | "professional";

interface DiffConfig {
  id: DiffId;
  label: string;
  description: string;
  minDelayMs: number;
  maxDelayMs: number;
  attemptsCount: number;
  earlyClickPenalty: boolean;
  hasFauxSignals: boolean;
  targetMode: "anywhere" | "random-position";
  icon: React.ElementType;
  accentText: string;
  iconBg: string;
  iconFg: string;
}

const DIFFICULTIES: Record<DiffId, DiffConfig> = {
  beginner: {
    id: "beginner",
    label: "Beginner",
    description: "Anywhere tap · Long delay · No penalties",
    minDelayMs: 3000,
    maxDelayMs: 6000,
    attemptsCount: 5,
    earlyClickPenalty: false,
    hasFauxSignals: false,
    targetMode: "anywhere",
    icon: Shield,
    accentText: "text-emerald-700",
    iconBg: "bg-emerald-50 border-emerald-200",
    iconFg: "text-emerald-700",
  },
  easy: {
    id: "easy",
    label: "Easy",
    description: "Anywhere tap · Standard delay · Gentle warning",
    minDelayMs: 2000,
    maxDelayMs: 5000,
    attemptsCount: 5,
    earlyClickPenalty: false,
    hasFauxSignals: false,
    targetMode: "anywhere",
    icon: Star,
    accentText: "text-sky-700",
    iconBg: "bg-sky-50 border-sky-200",
    iconFg: "text-sky-700",
  },
  normal: {
    id: "normal",
    label: "Normal",
    description: "Anywhere tap · Standard timing · Misfires count",
    minDelayMs: 1500,
    maxDelayMs: 4000,
    attemptsCount: 5,
    earlyClickPenalty: true,
    hasFauxSignals: false,
    targetMode: "anywhere",
    icon: Zap,
    accentText: "text-[#1E40AF]",
    iconBg: "bg-blue-50 border-blue-200",
    iconFg: "text-[#1E40AF]",
  },
  hard: {
    id: "hard",
    label: "Hard",
    description: "Faux distractors · Short delay · Misfires count",
    minDelayMs: 1000,
    maxDelayMs: 3000,
    attemptsCount: 5,
    earlyClickPenalty: true,
    hasFauxSignals: true,
    targetMode: "anywhere",
    icon: Flame,
    accentText: "text-amber-700",
    iconBg: "bg-amber-50 border-amber-200",
    iconFg: "text-amber-700",
  },
  professional: {
    id: "professional",
    label: "Professional",
    description: "Dynamic target dot · Faux distractors · Fast",
    minDelayMs: 800,
    maxDelayMs: 2500,
    attemptsCount: 5,
    earlyClickPenalty: true,
    hasFauxSignals: true,
    targetMode: "random-position",
    icon: Brain,
    accentText: "text-rose-700",
    iconBg: "bg-rose-50 border-rose-200",
    iconFg: "text-rose-700",
  },
};

const DIFF_ORDER: DiffId[] = ["beginner", "easy", "normal", "hard", "professional"];

/* ─────────────────────────────────────────────
   ARCHITECTURAL DIFFICULTY SELECTOR ROW
───────────────────────────────────────────── */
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
  const desc = t(`priorityGames.reaction.diff_${diffKey}`, d.description);
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={disabled ? undefined : onSelect}
      className={`relative w-full text-left rounded-xl border px-3 py-2.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] touch-manipulation ${
        disabled ? "opacity-55 cursor-not-allowed" : "cursor-pointer"
      } ${
        selected
          ? "border-[#161614] bg-[#161614] text-[#FAF9F6] shadow-xs"
          : "border-[#E6E3DB] bg-[#FAF9F6] hover:bg-white hover:border-[#D8D4C9] text-[#161614]"
      }`}
    >
      <div className="flex items-center gap-2.5">
        <div
          className={`difficulty-icon w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
            selected ? "bg-white/10 border-white/15 text-[#FAF9F6]" : `${d.iconBg} ${d.iconFg}`
          }`}
        >
          <Icon className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-xs tracking-tight truncate">{label}</span>
            {highScore > 0 && highScore !== 999 ? (
              <span
                className={`text-[11px] font-mono font-semibold tabular-nums shrink-0 ${
                  selected ? "text-[#FAF9F6]/85" : d.accentText
                }`}
              >
                {highScore}ms
              </span>
            ) : selected ? (
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#FAF9F6]/70 shrink-0">
                {t("game.active", "Active")}
              </span>
            ) : null}
          </div>
          <p
            className={`text-[11px] mt-0.5 leading-snug truncate ${
              selected ? "text-[#FAF9F6]/75" : "text-[#57554E]"
            }`}
          >
            {desc}
          </p>
        </div>
      </div>
    </button>
  );
}

/* ─────────────────────────────────────────────
   MAIN BENCHMARK COMPONENT
───────────────────────────────────────────── */
export default function ReactionGame() {
  const { t } = useTranslation();
  const { setTimeout, clearTimeout, cancelTimers } = useGameTimers();
  const { play } = useGameSound();

  const [phase, setPhase] = useState<
    "select" | "idle" | "waiting" | "faux" | "ready" | "early" | "result" | "summary"
  >("select");
  const [diffId, setDiffId] = useState<DiffId>("normal");
  const [currentAttempt, setCurrentAttempt] = useState(1);
  const [attempts, setAttempts] = useState<number[]>([]);
  const [startTime, setStartTime] = useState(0);
  const [reactionTime, setReactionTime] = useState(0);
  const [muted, setMuted] = useState(false);

  const [targetCoords, setTargetCoords] = useState({ top: "50%", left: "50%" });
  const [fauxColor, setFauxColor] = useState("");

  const [highScores, setHighScores] = useState<Record<DiffId, number>>({
    beginner: 999,
    easy: 999,
    normal: 999,
    hard: 999,
    professional: 999,
  });

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stimulusClock = useStimulusClock(currentAttempt, phase === "ready");
  const diff = DIFFICULTIES[diffId];

  const playSound = useLatestCallback((type: Parameters<typeof play>[0]) => {
    if (!muted) play(type);
  });

  useEffect(() => {
    const saved: Record<DiffId, number> = {
      beginner: 999,
      easy: 999,
      normal: 999,
      hard: 999,
      professional: 999,
    };
    DIFF_ORDER.forEach((k) => {
      const v = safeStorage.getItem(`reflextry_v2_reaction-hs-${k}`);
      if (v !== null && Number.isFinite(Number(v))) saved[k] = Number(v);
    });
    setHighScores(saved);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [clearTimeout]);

  const triggerReady = useCallback(() => {
    setPhase("ready");
    setStartTime(performance.now());
    playSound("start");
  }, [playSound]);

  const startWaiting = useCallback(() => {
    const d = DIFFICULTIES[diffId];
    setPhase("waiting");

    if (d.targetMode === "random-position") {
      const randomTop = Math.floor(Math.random() * 61) + 20;
      const randomLeft = Math.floor(Math.random() * 61) + 20;
      setTargetCoords({ top: `${randomTop}%`, left: `${randomLeft}%` });
    } else {
      setTargetCoords({ top: "50%", left: "50%" });
    }

    const delay =
      Math.floor(Math.random() * (d.maxDelayMs - d.minDelayMs + 1)) + d.minDelayMs;
    playSound("hover");

    if (d.hasFauxSignals && Math.random() > 0.5) {
      const fauxDelay = delay / 2;
      timerRef.current = setTimeout(() => {
        setPhase("faux");
        setFauxColor(Math.random() > 0.5 ? "bg-amber-400" : "bg-sky-500");
        playSound("click");

        timerRef.current = setTimeout(() => {
          triggerReady();
        }, delay - fauxDelay);
      }, fauxDelay);
    } else {
      timerRef.current = setTimeout(() => {
        triggerReady();
      }, delay);
    }
  }, [diffId, playSound, setTimeout, triggerReady]);

  const proceedToNext = useCallback(() => {
    const nextAttempt = currentAttempt + 1;
    if (nextAttempt > diff.attemptsCount) {
      setPhase("summary");
    } else {
      setCurrentAttempt(nextAttempt);
      startWaiting();
    }
  }, [currentAttempt, diff, startWaiting]);

  const handlePadClick = useCallback(() => {
    if (phase === "select") {
      setPhase("idle");
      setCurrentAttempt(1);
      setAttempts([]);
      return;
    }

    if (phase === "idle") {
      startWaiting();
      return;
    }

    if (phase === "waiting" || phase === "faux") {
      if (timerRef.current) clearTimeout(timerRef.current);
      playSound("error");
      setPhase("early");
      return;
    }

    if (phase === "ready" && diff.targetMode === "anywhere") {
      const duration = Math.max(1, Math.round(performance.now() - stimulusClock.current));
      setReactionTime(duration);
      setAttempts((prev) => [...prev, duration]);
      playSound("success");
      setPhase("result");
      return;
    }

    if (phase === "early") {
      if (diff.earlyClickPenalty) {
        setAttempts((prev) => [...prev, 1000]);
        proceedToNext();
      } else {
        startWaiting();
      }
      return;
    }

    if (phase === "result") {
      proceedToNext();
      return;
    }
  }, [phase, diff, startTime, playSound, startWaiting, clearTimeout, proceedToNext, stimulusClock]);

  const handleTargetClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (phase === "ready" && diff.targetMode === "random-position") {
        const duration = Math.max(1, Math.round(performance.now() - stimulusClock.current));
        setReactionTime(duration);
        setAttempts((prev) => [...prev, duration]);
        playSound("success");
        setPhase("result");
      }
    },
    [phase, diff, playSound, stimulusClock]
  );

  const averageScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((a, b) => a + b, 0) / attempts.length)
      : 0;
  const bestScore = attempts.length > 0 ? Math.round(Math.min(...attempts)) : 0;

  const progress = useToolProgress({
    toolId: "reaction-time",
    phase,
    difficulty: diffId,
    value: averageScore,
    unit: "ms",
    higherIsBetter: false,
    terminal: ["summary"],
    idle: ["select"],
    recordKey: "reflextry_v2_reaction-hs-",
    setHighScores,
    cancelTimers,
    reset: () => setPhase("select"),
    eligible: true,
  });

  return (
    <div
      data-idle={phase === "select"}
      className="game-tool w-full bg-[#FAF9F6] text-[#161614] font-sans pb-6 mb-4"
    >
      <GameProgressFeedback result={progress} />

      {/* Precision Masthead Strip */}
      <div className="bg-lab-grid border-b border-[#E6E3DB] py-4 sm:py-6 px-4 sm:px-6 lg:px-8 mb-5 sm:mb-6">
        <header className="max-w-6xl mx-auto flex flex-col items-center text-center">
          <div className="flex items-center justify-center gap-3 sm:gap-3.5">
            <ToolIcon toolId="/reflex/reaction" variant="3d-pedestal" size="md" interactive className="shrink-0" />
            <div className="text-left">
              <div className="hidden sm:inline-flex items-center gap-2 text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-[#78756C]">
                <span className="h-[1px] w-4 bg-[#1E40AF]" aria-hidden="true" />
                <span>{t("priorityGames.reaction.subtitle", "VISUAL RESPONSE TEST (MS)")}</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl md:text-[2.25rem] font-medium tracking-[-0.02em] text-[#161614] leading-[1.1]">
                {t("priorityGames.reaction.title", "Reaction Time Test (Milliseconds)")}
              </h1>
            </div>
          </div>
        </header>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Two-Column Benchmark Console */}
        <div className="game-columns w-full grid grid-cols-1 lg:grid-cols-[296px_1fr] gap-5 items-start">
          {/* LEFT PANEL: Difficulty + Session Stats */}
          <div className="game-settings flex flex-col gap-4">
            {/* Difficulty Selector */}
            <div className="game-difficulty surface-elevated rounded-2xl p-4">
              <div className="text-[11px] font-mono font-semibold text-[#78756C] uppercase tracking-[0.12em] mb-2.5">
                {t("game.difficultyLevel", "Difficulty Level")}
              </div>
              <div className="flex flex-col gap-1.5">
                {DIFF_ORDER.map((key) => (
                  <DifficultyCard
                    key={key}
                    diffKey={key}
                    selected={diffId === key}
                    onSelect={() => {
                      if (phase === "select" || phase === "summary") setDiffId(key);
                    }}
                    highScore={highScores[key]}
                    disabled={phase !== "select" && phase !== "summary"}
                  />
                ))}
              </div>
            </div>

            {/* Session Stats */}
            <div className="game-stats surface-elevated rounded-2xl p-4">
              <div className="text-[11px] font-mono font-semibold text-[#78756C] uppercase tracking-[0.12em] mb-2.5">
                {t("game.sessionStats", "Session Stats")}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[#FAF9F6] border border-[#E6E3DB] rounded-xl p-2.5">
                  <div className="text-[10px] font-mono font-medium text-[#78756C] uppercase tracking-wider">
                    {t("stats.attempt", "Attempt")}
                  </div>
                  <div className="text-lg font-mono font-bold text-[#161614] tabular-nums mt-0.5">
                    {currentAttempt}/{diff.attemptsCount}
                  </div>
                </div>
                <div className="bg-[#FAF9F6] border border-[#E6E3DB] rounded-xl p-2.5">
                  <div className="text-[10px] font-mono font-medium text-[#78756C] uppercase tracking-wider">
                    {t("stats.avgspeed", "Avg Speed")}
                  </div>
                  <div className="text-lg font-mono font-bold text-[#161614] tabular-nums mt-0.5">
                    {averageScore > 0 ? `${averageScore}ms` : "—"}
                  </div>
                </div>
                <div className="bg-[#FAF9F6] border border-[#E6E3DB] rounded-xl p-2.5">
                  <div className="text-[10px] font-mono font-medium text-[#78756C] uppercase tracking-wider">
                    {t("stats.bestclick", "Best Click")}
                  </div>
                  <div className="text-lg font-mono font-bold text-emerald-700 tabular-nums mt-0.5">
                    {bestScore > 0 ? `${bestScore}ms` : "—"}
                  </div>
                </div>
                <div className="bg-[#FAF9F6] border border-[#E6E3DB] rounded-xl p-2.5">
                  <div className="text-[10px] font-mono font-medium text-[#78756C] uppercase tracking-wider">
                    {t("stats.failpenalty", "Early Penalty")}
                  </div>
                  <div className="text-xs font-mono font-bold text-rose-700 tabular-nums mt-1.5">
                    {diff.earlyClickPenalty ? "1000ms" : t("priorityGames.reaction.penaltyNone", "None")}
                  </div>
                </div>
              </div>

              {highScores[diffId] > 0 && highScores[diffId] !== 999 && (
                <div className="mt-2.5 bg-[#FAF9F6] border border-[#E6E3DB] rounded-xl p-2.5 flex items-center gap-2.5">
                  <Trophy className={`w-4 h-4 shrink-0 ${diff.accentText}`} aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono text-[#78756C] uppercase tracking-wider">
                      {t("stats.best", "Best")} ({t(`game.diff${diffId.charAt(0).toUpperCase()}${diffId.slice(1)}`, diff.label)})
                    </div>
                    <div className={`text-sm font-mono font-bold tabular-nums ${diff.accentText}`}>
                      {highScores[diffId]}ms
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className={`mt-3 w-full min-h-[44px] px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 touch-manipulation ${
                  muted
                    ? "bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100/70"
                    : "bg-[#FAF9F6] border-[#E6E3DB] text-[#3F3E39] hover:bg-[#F3F1EB] hover:text-[#161614]"
                }`}
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{muted ? t("game.unmute", "Sound Muted") : t("game.soundOn", "Sound On")}</span>
              </button>
            </div>
          </div>

          {/* RIGHT PANEL: Interactive Game Console */}
          <div className="game-arena flex flex-col gap-3 w-full min-w-0 max-w-full">
            <div className="relative surface-elevated rounded-2xl overflow-hidden flex flex-col w-full min-w-0">
              {/* Architectural Console Status Strip */}
              <div className="hidden sm:flex items-center justify-between gap-4 px-5 py-3 border-b border-[#E6E3DB] bg-lab-dots bg-[#FAF9F6] text-[11px] font-mono text-[#78756C] tabular-nums">
                <span>
                  {t(`game.diff${diffId.charAt(0).toUpperCase()}${diffId.slice(1)}`, diff.label)} · {diff.attemptsCount} {t("stats.round", "Rounds")}
                </span>
                <span>
                  {diff.targetMode === "anywhere"
                    ? t("priorityGames.reaction.targetFull", "Full Surface")
                    : t("priorityGames.reaction.targetDot", "Dynamic Target Dot")}
                </span>
              </div>

              <div className="p-5 sm:p-8 min-h-[260px] sm:min-h-[480px] flex flex-col items-center justify-center relative z-10">
                <AnimatePresence mode="wait">
                  {/* ── 1. READY / SELECT STAGE ── */}
                  {phase === "select" && (
                    <motion.div
                      key="select"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      className="flex flex-col items-center justify-center space-y-6 text-center w-full max-w-md"
                    >
                      <div className="game-start-icon w-16 h-16 rounded-2xl bg-[#FAF9F6] border border-[#E6E3DB] shadow-xs flex items-center justify-center">
                        <Target className="w-7 h-7 text-[#1E40AF]" aria-hidden="true" />
                      </div>
                      <div className="space-y-2">
                        <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#161614] tracking-tight">
                          {t("priorityGames.reaction.cardTitle", "Visual Reaction Test")}
                        </h2>
                        <p className="text-sm text-[#57554E] max-w-sm mx-auto leading-relaxed">
                          {t("priorityGames.reaction.desc", `Wait until the pad turns emerald green, then click, tap, or press Space as quickly as you can across ${diff.attemptsCount} measured trials.`)}
                        </p>
                        <p className={`game-level-description text-xs font-mono font-semibold ${diff.accentText} pt-1`}>
                          {t(`game.diff${diffId.charAt(0).toUpperCase()}${diffId.slice(1)}`, diff.label)}: {t(`priorityGames.reaction.diff_${diffId}`, diff.description)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handlePadClick}
                        className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-9 py-3.5 rounded-xl bg-[#161614] hover:bg-[#2C2B27] active:scale-[0.99] text-[#FAF9F6] text-sm font-semibold tracking-wide shadow-sm transition-all cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] focus-visible:ring-offset-2"
                      >
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                        <span>{t("priorityGames.reaction.startBtn", "Start Benchmark")}</span>
                      </button>
                    </motion.div>
                  )}

                  {/* ── 2. ACTIVE CALIBRATION ARENA ── */}
                  {(phase === "idle" ||
                    phase === "waiting" ||
                    phase === "faux" ||
                    phase === "ready" ||
                    phase === "early" ||
                    phase === "result") && (
                    <motion.div
                      key="arena"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onPointerDown={handlePadClick}
                      onKeyDown={(event) => {
                        if (!event.repeat && (event.key === " " || event.key === "Enter")) {
                          event.preventDefault();
                          handlePadClick();
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className={`relative w-full h-[380px] sm:h-[400px] rounded-2xl flex flex-col items-center justify-center border select-none cursor-pointer touch-manipulation transition-colors ${
                        phase === "idle"
                          ? "bg-[#FAF9F6] border-[#E6E3DB] hover:bg-[#F3F1EB]"
                          : ""
                      } ${
                        phase === "waiting"
                          ? "bg-amber-50 border-amber-200"
                          : ""
                      } ${
                        phase === "faux"
                          ? `${fauxColor} border-amber-400 text-[#161614]`
                          : ""
                      } ${
                        phase === "ready" && diff.targetMode === "anywhere"
                          ? "bg-emerald-600 border-emerald-500 text-white"
                          : ""
                      } ${
                        phase === "ready" && diff.targetMode === "random-position"
                          ? "bg-[#161614] border-[#2C2B27]"
                          : ""
                      } ${
                        phase === "early"
                          ? "bg-rose-50 border-rose-200"
                          : ""
                      } ${
                        phase === "result"
                          ? "bg-[#FAF9F6] border-[#D8D4C9]"
                          : ""
                      }`}
                    >
                      {phase === "idle" && (
                        <div className="text-center space-y-3 px-4">
                          <div className="w-12 h-12 rounded-xl bg-white border border-[#E6E3DB] flex items-center justify-center mx-auto">
                            <Zap className="w-5 h-5 text-[#1E40AF]" aria-hidden="true" />
                          </div>
                          <h3 className="font-serif text-2xl font-medium text-[#161614]">
                            {t("priorityGames.reaction.armPrompt", "Tap or press Space to arm")}
                          </h3>
                          <p className="text-xs font-mono text-[#78756C]">
                            {t("stats.round", "Round")} {currentAttempt} / {diff.attemptsCount}
                          </p>
                        </div>
                      )}

                      {phase === "waiting" && (
                        <div className="text-center space-y-3 px-4">
                          <div className="w-3 h-3 rounded-full bg-amber-600 mx-auto" />
                          <h3 className="font-serif text-2xl font-medium text-amber-950">
                            {t("priorityGames.reaction.waitPrompt", "Wait for green...")}
                          </h3>
                          <p className="text-xs font-mono text-amber-800/80">
                            {t("priorityGames.reaction.waitHint", "Hold steady until the signal fires")}
                          </p>
                        </div>
                      )}

                      {phase === "faux" && (
                        <div className="text-center space-y-2 px-4">
                          <h3 className="font-serif text-2xl font-semibold text-[#161614]">
                            {t("priorityGames.reaction.fauxTitle", "Hold — distraction flash")}
                          </h3>
                          <p className="text-xs font-mono text-[#161614]/80">
                            {t("priorityGames.reaction.fauxHint", "Wait for emerald green")}
                          </p>
                        </div>
                      )}

                      {/* Professional Dynamic Target Dot */}
                      {phase === "ready" && diff.targetMode === "random-position" && (
                        <button
                          type="button"
                          aria-label="Reaction target"
                          onPointerDown={handleTargetClick}
                          onKeyDown={(event) => {
                            if (!event.repeat && (event.key === " " || event.key === "Enter")) {
                              event.preventDefault();
                              event.currentTarget.click();
                            }
                          }}
                          onClick={(event) => {
                            if (event.detail === 0) handleTargetClick(event);
                          }}
                          className="game-target-dot absolute w-20 h-20 rounded-full bg-emerald-500 border-2 border-emerald-300 shadow-lg flex items-center justify-center cursor-pointer select-none touch-manipulation"
                          style={{
                            top: targetCoords.top,
                            left: targetCoords.left,
                            translate: "-50% -50%",
                          }}
                        >
                          <Zap className="w-8 h-8 text-white fill-white" aria-hidden="true" />
                        </button>
                      )}

                      {phase === "ready" && diff.targetMode === "anywhere" && (
                        <div className="text-center space-y-2 px-4">
                          <div className="font-serif text-4xl sm:text-5xl font-medium text-white tracking-tight">
                            {t("priorityGames.reaction.tapNow", "Tap now!")}
                          </div>
                          <span className="text-xs font-mono text-emerald-100 uppercase tracking-widest">
                            {t("priorityGames.reaction.tapHint", "Click anywhere or press Space")}
                          </span>
                        </div>
                      )}

                      {phase === "early" && (
                        <div className="text-center space-y-3 p-4 max-w-sm">
                          <ShieldAlert className="w-10 h-10 text-rose-600 mx-auto" aria-hidden="true" />
                          <h3 className="font-serif text-2xl font-medium text-rose-900">
                            {t("priorityGames.reaction.tooEarly", "Too early")}
                          </h3>
                          <p className="text-sm text-rose-800/90 leading-relaxed">
                            {diff.earlyClickPenalty
                              ? t("priorityGames.reaction.earlyPenaltyMsg", "Registered before green. A 1000ms penalty was added. Tap anywhere to continue.")
                              : t("priorityGames.reaction.earlyFreeMsg", "Registered before the green signal. Tap anywhere to retry this round.")}
                          </p>
                        </div>
                      )}

                      {phase === "result" && (
                        <div className="text-center space-y-4 px-4">
                          <div className="text-xs font-mono font-semibold text-[#78756C] uppercase tracking-[0.12em]">
                            {t("stats.round", "Round")} {currentAttempt}
                          </div>
                          <div className="bg-white border border-[#E6E3DB] px-8 py-4 rounded-2xl shadow-xs inline-block">
                            <span className="text-4xl sm:text-5xl font-mono font-bold text-[#1E40AF] tabular-nums">
                              {Math.round(reactionTime)}
                              <span className="text-xl font-medium text-[#78756C] ml-1">ms</span>
                            </span>
                          </div>
                          <p className="text-xs font-mono text-[#57554E]">
                            {t("priorityGames.reaction.nextTrialHint", "Tap anywhere or press Space for next trial")}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* ── 3. SUMMARY RESULT SCREEN ── */}
                  {phase === "summary" && (
                    <motion.div
                      key="summary"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      className="text-center space-y-6 w-full max-w-md"
                    >
                      <div className="w-14 h-14 mx-auto flex items-center justify-center bg-emerald-50 border border-emerald-200 rounded-2xl">
                        <Trophy className="w-7 h-7 text-emerald-700" aria-hidden="true" />
                      </div>
                      <div className="space-y-1">
                        <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#161614]">
                          {t("game.roundComplete", "Session Complete")}
                        </h2>
                        <p className="text-xs font-mono text-[#78756C]">
                          {t(`game.diff${diffId.charAt(0).toUpperCase()}${diffId.slice(1)}`, diff.label)} · {diff.attemptsCount} {t("stats.round", "trials")}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-left max-w-sm mx-auto">
                        <div className="bg-[#FAF9F6] border border-[#E6E3DB] rounded-xl p-4">
                          <div className="text-[11px] font-mono text-[#78756C] uppercase tracking-wider mb-1">
                            {t("common.average", "Average")}
                          </div>
                          <div className="text-2xl text-[#1E40AF] font-mono font-bold tabular-nums">
                            {averageScore}ms
                          </div>
                        </div>
                        <div className="bg-[#FAF9F6] border border-[#E6E3DB] rounded-xl p-4">
                          <div className="text-[11px] font-mono text-[#78756C] uppercase tracking-wider mb-1">
                            {t("stats.bestclick", "Fastest")}
                          </div>
                          <div className="text-2xl text-emerald-700 font-mono font-bold tabular-nums">
                            {bestScore}ms
                          </div>
                        </div>
                      </div>

                      {/* Trial Log */}
                      <div className="bg-[#FAF9F6] border border-[#E6E3DB] rounded-xl p-3 text-left">
                        <div className="text-[10px] font-mono font-semibold text-[#78756C] uppercase tracking-wider mb-2">
                          {t("priorityGames.reaction.breakdownLabel", "Trial Breakdown")}
                        </div>
                        <div className="grid grid-cols-5 gap-2 text-center">
                          {attempts.slice(0, 5).map((time, idx) => (
                            <div
                              key={idx}
                              className="bg-white border border-[#E6E3DB] p-2 rounded-lg font-mono text-xs text-[#78756C] tabular-nums"
                            >
                              #{idx + 1}
                              <div
                                className={`font-bold mt-0.5 ${
                                  time === 1000 ? "text-rose-700" : "text-[#161614]"
                                }`}
                              >
                                {time === 1000 ? "FAIL" : `${Math.round(time)}ms`}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2.5 w-full justify-center">
                        <button
                          type="button"
                          onClick={() => {
                            setPhase("idle");
                            setCurrentAttempt(1);
                            setAttempts([]);
                            startWaiting();
                          }}
                          className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#161614] hover:bg-[#2C2B27] text-[#FAF9F6] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer touch-manipulation"
                        >
                          <RotateCcw className="w-4 h-4" aria-hidden="true" />
                          <span>{t("game.playAgain", "Run Again")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPhase("select")}
                          className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-white border border-[#D8D4C9] hover:bg-[#F3F1EB] text-[#161614] text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer touch-manipulation"
                        >
                          <span>{t("game.selectLevel", "Change Difficulty")}</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* End Round Action */}
            {phase !== "select" && phase !== "summary" && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClickCapture={() => window.dispatchEvent(new Event("game_abort_requested"))}
                  onClick={() => {
                    if (timerRef.current) clearTimeout(timerRef.current);
                    setPhase("summary");
                  }}
                  className="text-xs font-mono text-[#78756C] hover:text-rose-700 transition-colors cursor-pointer py-1 px-2"
                >
                  {t("game.endRound", "End round")} ×
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
