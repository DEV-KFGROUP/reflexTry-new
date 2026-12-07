"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    Brain,
    Calculator,
    Check,
    Copy,
    Grid3X3,
    Play,
    RotateCcw,
    Sparkles,
    Zap,
} from "lucide-react";
import {
    PATTERN_LOGIC_BANK,
    computeRadarPolygonPoints,
    formatCognitiveShareCard,
    readCognitiveHistory,
    saveCognitiveHistory,
    scoreCognitiveProfile,
    type CognitiveProfileMetrics,
    type StoredCognitiveProfileRecord,
} from "@/lib/tools-suite/cognitive-profile";
import {
    checkMathSprintInput,
    generateMathSprintProblem,
    type MathSprintProblem,
} from "@/lib/tools-suite/mental-math";
import { getLocalDateKey } from "@/lib/engagement/daily-passport";

type Stage = "intro" | "reflex" | "memory" | "speed" | "logic" | "results";

const STAGE_META: { id: Stage; label: string; step: number }[] = [
    { id: "reflex", label: "Reflex", step: 1 },
    { id: "memory", label: "Memory", step: 2 },
    { id: "speed", label: "Speed", step: 3 },
    { id: "logic", label: "Logic", step: 4 },
];

export default function CognitiveProfileClient() {
    const [stage, setStage] = useState<Stage>("intro");
    const [dateKey, setDateKey] = useState("2026-12-06");
    const [history, setHistory] = useState<StoredCognitiveProfileRecord[]>([]);

    // Stage 1: Visual Reflex (3 trials)
    const [reflexPhase, setReflexPhase] = useState<"ready" | "waiting" | "go" | "too-early">("ready");
    const [reflexTrials, setReflexTrials] = useState<number[]>([]);
    const reflexStartRef = useRef<number>(0);
    const reflexTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Stage 2: Working Memory (3x3 sequence span)
    const [memorySequence, setMemorySequence] = useState<number[]>([]);
    const [memoryInputIdx, setMemoryInputIdx] = useState<number>(0);
    const [memoryPhase, setMemoryPhase] = useState<"showing" | "input" | "feedback">("showing");
    const [litCell, setLitCell] = useState<number | null>(null);
    const [memoryBestSpan, setMemoryBestSpan] = useState<number>(2);
    const [memoryStatusText, setMemoryStatusText] = useState<string>("Watch the sequence closely");
    const memoryTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

    // Stage 3: Mental Speed (30s auto-advance sprint)
    const [mathTimeLeft, setMathTimeLeft] = useState<number>(30);
    const [mathSolved, setMathSolved] = useState<number>(0);
    const [mathProblem, setMathProblem] = useState<MathSprintProblem>(() =>
        generateMathSprintProblem(["add", "sub", "mul"], "standard")
    );
    const [mathInput, setMathInput] = useState<string>("");
    const mathInputRef = useRef<HTMLInputElement | null>(null);

    // Stage 4: Pattern Logic (4 questions)
    const [logicIndex, setLogicIndex] = useState<number>(0);
    const [logicCorrect, setLogicCorrect] = useState<number>(0);
    const [logicSelected, setLogicSelected] = useState<number | null>(null);

    // Results & copy feedback
    const [finalRecord, setFinalRecord] = useState<StoredCognitiveProfileRecord | null>(null);
    const [copied, setCopied] = useState<boolean>(false);

    useEffect(() => {
        setDateKey(getLocalDateKey());
        setHistory(readCognitiveHistory());
    }, []);

    const clearAllTimers = useCallback(() => {
        if (reflexTimerRef.current) {
            clearTimeout(reflexTimerRef.current);
            reflexTimerRef.current = null;
        }
        for (const t of memoryTimersRef.current) clearTimeout(t);
        memoryTimersRef.current = [];
    }, []);

    useEffect(() => {
        return () => clearAllTimers();
    }, [clearAllTimers]);

    const logicQuestions = useMemo(() => {
        let seed = 0;
        for (let i = 0; i < dateKey.length; i++) seed = (seed * 31 + dateKey.charCodeAt(i)) >>> 0;
        const start = seed % PATTERN_LOGIC_BANK.length;
        const selected = [];
        for (let i = 0; i < 4; i++) {
            selected.push(PATTERN_LOGIC_BANK[(start + i) % PATTERN_LOGIC_BANK.length]);
        }
        return selected;
    }, [dateKey]);

    // --- Stage 1: Reflex ---
    const scheduleReflexGo = useCallback(() => {
        clearAllTimers();
        setReflexPhase("waiting");
        const delayMs = 1100 + Math.floor(Math.random() * 1700);
        reflexTimerRef.current = setTimeout(() => {
            reflexStartRef.current = performance.now();
            setReflexPhase("go");
        }, delayMs);
    }, [clearAllTimers]);

    const startAssessment = () => {
        clearAllTimers();
        setReflexTrials([]);
        setMemoryBestSpan(2);
        setMathSolved(0);
        setMathTimeLeft(30);
        setMathInput("");
        setLogicIndex(0);
        setLogicCorrect(0);
        setLogicSelected(null);
        setFinalRecord(null);
        setCopied(false);
        setStage("reflex");
        scheduleReflexGo();
    };

    const startMemoryRound = useCallback(
        (length: number) => {
            clearAllTimers();
            const seq: number[] = [];
            for (let i = 0; i < length; i++) {
                let next = Math.floor(Math.random() * 9);
                if (i > 0 && next === seq[i - 1]) next = (next + 1) % 9;
                seq.push(next);
            }
            setMemorySequence(seq);
            setMemoryInputIdx(0);
            setMemoryPhase("showing");
            setMemoryStatusText(`Watch ${length}-tile sequence…`);
            setLitCell(null);

            seq.forEach((cell, idx) => {
                const tOn = setTimeout(() => setLitCell(cell), 380 + idx * 620);
                const tOff = setTimeout(() => setLitCell(null), 380 + idx * 620 + 400);
                memoryTimersRef.current.push(tOn, tOff);
            });

            const tDone = setTimeout(() => {
                setLitCell(null);
                setMemoryPhase("input");
                setMemoryStatusText(`Tap the ${length} tiles in order`);
            }, 380 + seq.length * 620 + 120);
            memoryTimersRef.current.push(tDone);
        },
        [clearAllTimers]
    );

    const handleReflexTap = () => {
        if (reflexPhase === "waiting") {
            clearAllTimers();
            setReflexPhase("too-early");
            return;
        }
        if (reflexPhase === "too-early" || reflexPhase === "ready") {
            scheduleReflexGo();
            return;
        }
        if (reflexPhase === "go") {
            const elapsed = Math.max(95, Math.round(performance.now() - reflexStartRef.current));
            const nextTrials = [...reflexTrials, elapsed];
            setReflexTrials(nextTrials);
            if (nextTrials.length >= 3) {
                setStage("memory");
                startMemoryRound(3);
            } else {
                scheduleReflexGo();
            }
        }
    };

    // --- Stage 2: Memory ---
    const enterSpeedStage = useCallback(() => {
        clearAllTimers();
        setMathSolved(0);
        setMathTimeLeft(30);
        setMathInput("");
        setMathProblem(generateMathSprintProblem(["add", "sub", "mul"], "standard"));
        setStage("speed");
        setTimeout(() => mathInputRef.current?.focus(), 60);
    }, [clearAllTimers]);

    const handleMemoryCellTap = (cellIndex: number) => {
        if (memoryPhase !== "input") return;
        setLitCell(cellIndex);
        const tClear = setTimeout(() => setLitCell(null), 160);
        memoryTimersRef.current.push(tClear);

        const expected = memorySequence[memoryInputIdx];
        if (cellIndex !== expected) {
            setMemoryPhase("feedback");
            setMemoryStatusText(`Span recorded: ${memoryBestSpan} tiles. Moving to Speed…`);
            const tNext = setTimeout(() => enterSpeedStage(), 850);
            memoryTimersRef.current.push(tNext);
            return;
        }

        const nextIdx = memoryInputIdx + 1;
        if (nextIdx >= memorySequence.length) {
            const completedSpan = memorySequence.length;
            setMemoryBestSpan(completedSpan);
            if (completedSpan >= 7) {
                setMemoryPhase("feedback");
                setMemoryStatusText(`Max span ${completedSpan} cleared! Moving to Speed…`);
                const tNext = setTimeout(() => enterSpeedStage(), 750);
                memoryTimersRef.current.push(tNext);
            } else {
                setMemoryPhase("feedback");
                setMemoryStatusText(`Clean! Advancing to ${completedSpan + 1} tiles…`);
                const tNext = setTimeout(() => startMemoryRound(completedSpan + 1), 650);
                memoryTimersRef.current.push(tNext);
            }
        } else {
            setMemoryInputIdx(nextIdx);
        }
    };

    // --- Stage 3: Mental Speed (30s timer) ---
    useEffect(() => {
        if (stage !== "speed") return;
        const interval = setInterval(() => {
            setMathTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    setStage("logic");
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [stage]);

    const handleMathValueChange = (nextVal: string) => {
        const cleaned = nextVal.replace(/\D/g, "");
        if (checkMathSprintInput(cleaned, mathProblem.answer)) {
            setMathSolved((prev) => prev + 1);
            setMathInput("");
            setMathProblem(generateMathSprintProblem(["add", "sub", "mul"], "standard"));
        } else {
            setMathInput(cleaned);
        }
    };

    // --- Stage 4: Pattern Logic ---
    const handleLogicChoice = (optionIndex: number) => {
        if (logicSelected !== null) return;
        const currentQ = logicQuestions[logicIndex];
        const isCorrect = optionIndex === currentQ.correctIndex;
        const nextCorrect = isCorrect ? logicCorrect + 1 : logicCorrect;
        setLogicSelected(optionIndex);
        setLogicCorrect(nextCorrect);

        setTimeout(() => {
            if (logicIndex + 1 < logicQuestions.length) {
                setLogicIndex((prev) => prev + 1);
                setLogicSelected(null);
            } else {
                const reflexAvgMs =
                    reflexTrials.length > 0
                        ? Math.round(reflexTrials.reduce((a, b) => a + b, 0) / reflexTrials.length)
                        : 270;
                const metrics: CognitiveProfileMetrics = {
                    reflexAvgMs,
                    memorySpan: memoryBestSpan,
                    mathSolved,
                    logicCorrect: nextCorrect,
                    logicTotal: logicQuestions.length,
                };
                const scores = scoreCognitiveProfile(metrics);
                const record: StoredCognitiveProfileRecord = {
                    dateKey,
                    timestamp: Date.now(),
                    metrics,
                    scores,
                };
                const updated = saveCognitiveHistory(record);
                setHistory(updated);
                setFinalRecord(record);
                setStage("results");
            }
        }, 550);
    };

    const handleCopyShareCard = async () => {
        if (!finalRecord) return;
        const text = formatCognitiveShareCard(
            finalRecord.dateKey,
            finalRecord.metrics,
            finalRecord.scores
        );
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2400);
        } catch {
            // Fallback textarea copy
            const ta = document.createElement("textarea");
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
            setCopied(true);
            setTimeout(() => setCopied(false), 2400);
        }
    };

    const previousRun = history.length > 1 ? history[1] : null;
    const scoreDelta =
        finalRecord && previousRun
            ? finalRecord.scores.composite - previousRun.scores.composite
            : null;

    const currentStageStep = STAGE_META.find((s) => s.id === stage)?.step ?? 0;

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6">
            {/* Step Progress Indicator during active assessment */}
            {stage !== "intro" && stage !== "results" && (
                <div className="surface-elevated rounded-2xl p-4 bg-white">
                    <div className="grid grid-cols-4 gap-2">
                        {STAGE_META.map((item) => {
                            const active = item.id === stage;
                            const done = item.step < currentStageStep;
                            return (
                                <div
                                    key={item.id}
                                    className={`rounded-xl px-3 py-2 border text-center transition-colors ${
                                        active
                                            ? "border-[#1E40AF] bg-[#1E40AF]/5 text-[#1E40AF]"
                                            : done
                                            ? "border-emerald-200 bg-emerald-50/70 text-emerald-800"
                                            : "border-[#E6E3DB] bg-[#FAF9F6] text-[#78756C]"
                                    }`}
                                >
                                    <div className="text-[11px] font-mono uppercase tracking-wider">
                                        0{item.step}
                                    </div>
                                    <div className="text-xs sm:text-sm font-semibold">{item.label}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* INTRO */}
            {stage === "intro" && (
                <div className="surface-elevated rounded-2xl p-6 sm:p-8 bg-white space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="rounded-xl border border-[#E6E3DB] bg-[#FAF9F6] p-4 space-y-1.5">
                            <Zap className="w-5 h-5 text-[#1E40AF]" aria-hidden="true" />
                            <div className="text-xs font-mono uppercase text-[#78756C]">Stage 01 · 20s</div>
                            <h2 className="font-serif text-lg font-medium text-[#161614]">Visual Reflex</h2>
                            <p className="text-xs text-[#57554E] leading-relaxed">
                                3 millisecond reaction trials measuring visual-motor response.
                            </p>
                        </div>
                        <div className="rounded-xl border border-[#E6E3DB] bg-[#FAF9F6] p-4 space-y-1.5">
                            <Grid3X3 className="w-5 h-5 text-[#1E40AF]" aria-hidden="true" />
                            <div className="text-xs font-mono uppercase text-[#78756C]">Stage 02 · 45s</div>
                            <h2 className="font-serif text-lg font-medium text-[#161614]">Working Memory</h2>
                            <p className="text-xs text-[#57554E] leading-relaxed">
                                Expanding 3×3 flash sequence testing short-term spatial span.
                            </p>
                        </div>
                        <div className="rounded-xl border border-[#E6E3DB] bg-[#FAF9F6] p-4 space-y-1.5">
                            <Calculator className="w-5 h-5 text-[#1E40AF]" aria-hidden="true" />
                            <div className="text-xs font-mono uppercase text-[#78756C]">Stage 03 · 30s</div>
                            <h2 className="font-serif text-lg font-medium text-[#161614]">Mental Speed</h2>
                            <p className="text-xs text-[#57554E] leading-relaxed">
                                Auto-advancing arithmetic sprint measuring processing velocity.
                            </p>
                        </div>
                        <div className="rounded-xl border border-[#E6E3DB] bg-[#FAF9F6] p-4 space-y-1.5">
                            <Brain className="w-5 h-5 text-[#1E40AF]" aria-hidden="true" />
                            <div className="text-xs font-mono uppercase text-[#78756C]">Stage 04 · 60s</div>
                            <h2 className="font-serif text-lg font-medium text-[#161614]">Pattern Logic</h2>
                            <p className="text-xs text-[#57554E] leading-relaxed">
                                4 deductive sequence problems scored on pure reasoning accuracy.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2 border-t border-[#E6E3DB]">
                        <p className="text-sm text-[#57554E]">
                            Zero signup. All scores stay private in this browser and generate a 4-axis radar chart.
                        </p>
                        <button
                            type="button"
                            onClick={startAssessment}
                            data-testid="start-cognitive-profile"
                            className="cursor-pointer inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#161614] text-[#FAF9F6] font-semibold text-sm hover:bg-[#1E40AF] transition-colors whitespace-nowrap touch-manipulation"
                        >
                            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                            <span>Begin 3-Min Assessment</span>
                        </button>
                    </div>

                    {history.length > 0 && (
                        <div className="rounded-xl border border-[#E6E3DB] bg-[#FAF9F6] p-4 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#57554E]">
                                    Recent Saved Profiles ({history.length})
                                </span>
                                <span className="text-xs font-mono text-[#78756C]">
                                    Latest: {history[0].scores.composite}/100 ({history[0].scores.tierLabel})
                                </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                {history.slice(0, 3).map((rec) => (
                                    <button
                                        key={rec.timestamp}
                                        type="button"
                                        onClick={() => {
                                            setFinalRecord(rec);
                                            setStage("results");
                                        }}
                                        className="cursor-pointer text-left rounded-lg border border-[#E6E3DB] bg-white px-3.5 py-2.5 hover:border-[#1E40AF] transition-colors min-h-[44px]"
                                    >
                                        <div className="flex items-center justify-between text-xs font-mono text-[#78756C]">
                                            <span>{rec.dateKey}</span>
                                            <span className="font-semibold text-[#1E40AF]">
                                                {rec.scores.composite}/100
                                            </span>
                                        </div>
                                        <div className="text-xs font-medium text-[#161614] mt-0.5">
                                            {rec.metrics.reflexAvgMs}ms · Span {rec.metrics.memorySpan} · {rec.metrics.mathSolved} math
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* STAGE 1: VISUAL REFLEX */}
            {stage === "reflex" && (
                <div className="surface-elevated rounded-2xl p-6 sm:p-8 bg-white space-y-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-mono uppercase tracking-wider text-[#1E40AF]">
                                Stage 1 of 4 · Visual Reflex
                            </p>
                            <h2 className="font-serif text-2xl font-medium text-[#161614]">
                                Tap the instant the panel turns emerald
                            </h2>
                        </div>
                        <span className="font-mono text-sm font-semibold text-[#57554E] tabular-nums">
                            Trial {Math.min(reflexTrials.length + 1, 3)} / 3
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={handleReflexTap}
                        data-testid="reflex-pad"
                        className={`cursor-pointer w-full min-h-[260px] rounded-2xl border-2 flex flex-col items-center justify-center gap-3 p-6 text-center transition-colors select-none touch-manipulation ${
                            reflexPhase === "go"
                                ? "bg-emerald-600 border-emerald-700 text-white"
                                : reflexPhase === "too-early"
                                ? "bg-amber-50 border-amber-400 text-amber-950"
                                : "bg-[#F4F1EA] border-[#D8D4C9] text-[#161614]"
                        }`}
                    >
                        <span className="font-serif text-3xl sm:text-4xl font-semibold">
                            {reflexPhase === "go"
                                ? "TAP NOW!"
                                : reflexPhase === "too-early"
                                ? "Too Early — Tap to Retry"
                                : "Wait for Emerald…"}
                        </span>
                        <span className="text-sm opacity-85">
                            {reflexPhase === "go"
                                ? "React as quickly as you can."
                                : "Keep your finger or pointer ready on the surface."}
                        </span>
                    </button>

                    {reflexTrials.length > 0 && (
                        <div className="flex items-center gap-3 text-xs font-mono text-[#57554E]">
                            <span>Recorded:</span>
                            {reflexTrials.map((ms, i) => (
                                <span
                                    key={i}
                                    className="px-2.5 py-1 rounded-md bg-[#FAF9F6] border border-[#E6E3DB] text-[#161614] tabular-nums"
                                >
                                    #{i + 1}: {ms}ms
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* STAGE 2: WORKING MEMORY */}
            {stage === "memory" && (
                <div className="surface-elevated rounded-2xl p-6 sm:p-8 bg-white space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <p className="text-xs font-mono uppercase tracking-wider text-[#1E40AF]">
                                Stage 2 of 4 · Working Memory
                            </p>
                            <h2 className="font-serif text-2xl font-medium text-[#161614]">
                                {memoryStatusText}
                            </h2>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="font-mono text-sm font-semibold text-[#161614] tabular-nums">
                                Span: {memorySequence.length}
                            </span>
                            <button
                                type="button"
                                onClick={enterSpeedStage}
                                className="cursor-pointer text-xs font-semibold text-[#57554E] underline hover:text-[#161614] min-h-[44px] px-2"
                            >
                                Finish stage
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
                        {Array.from({ length: 9 }).map((_, idx) => {
                            const isLit = litCell === idx;
                            return (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={memoryPhase !== "input"}
                                    onClick={() => handleMemoryCellTap(idx)}
                                    aria-label={`Memory tile ${idx + 1}`}
                                    className={`cursor-pointer aspect-square min-h-[82px] rounded-xl border-2 transition-all duration-150 touch-manipulation ${
                                        isLit
                                            ? "bg-[#1E40AF] border-[#1E40AF] scale-[0.97] shadow-md"
                                            : "bg-[#FAF9F6] border-[#D8D4C9] hover:border-[#161614] disabled:cursor-default"
                                    }`}
                                />
                            );
                        })}
                    </div>

                    <p className="text-center text-xs font-mono text-[#78756C]">
                        {memoryPhase === "input"
                            ? `Tap ${memoryInputIdx + 1} of ${memorySequence.length}`
                            : "Observe the illuminated squares"}
                    </p>
                </div>
            )}

            {/* STAGE 3: MENTAL SPEED */}
            {stage === "speed" && (
                <div className="surface-elevated rounded-2xl p-6 sm:p-8 bg-white space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-mono uppercase tracking-wider text-[#1E40AF]">
                                Stage 3 of 4 · Mental Processing Speed
                            </p>
                            <h2 className="font-serif text-2xl font-medium text-[#161614]">
                                Solve as many as you can in 30 seconds
                            </h2>
                        </div>
                        <div className="flex items-center gap-4 font-mono tabular-nums">
                            <div className="text-right">
                                <div className="text-[11px] uppercase text-[#78756C]">Solved</div>
                                <div className="text-xl font-bold text-[#1E40AF]">{mathSolved}</div>
                            </div>
                            <div className="text-right border-l border-[#E6E3DB] pl-4">
                                <div className="text-[11px] uppercase text-[#78756C]">Time</div>
                                <div className="text-xl font-bold text-[#161614]">{mathTimeLeft}s</div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#E6E3DB] bg-[#FAF9F6] p-6 sm:p-8 text-center space-y-4">
                        <div
                            data-testid="profile-math-prompt"
                            className="font-mono text-4xl sm:text-5xl font-bold text-[#161614] tabular-nums tracking-tight"
                        >
                            {mathProblem.prompt} = ?
                        </div>
                        <input
                            ref={mathInputRef}
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            value={mathInput}
                            onChange={(e) => handleMathValueChange(e.target.value)}
                            placeholder="Type answer (auto-advances)"
                            aria-label="Arithmetic answer"
                            className="w-full max-w-xs mx-auto block text-center font-mono text-2xl font-bold px-4 py-3 rounded-xl border-2 border-[#161614] bg-white text-[#161614] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                        />
                    </div>

                    {/* Touch-friendly keypad for mobile */}
                    <div className="grid grid-cols-5 sm:grid-cols-6 gap-2 max-w-md mx-auto">
                        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((digit) => (
                            <button
                                key={digit}
                                type="button"
                                onClick={() => handleMathValueChange(mathInput + digit)}
                                className="cursor-pointer min-h-[48px] rounded-xl border border-[#D8D4C9] bg-[#FAF9F6] font-mono text-lg font-semibold text-[#161614] hover:border-[#161614] active:bg-[#161614] active:text-white touch-manipulation"
                            >
                                {digit}
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={() => setMathInput((prev) => prev.slice(0, -1))}
                            className="cursor-pointer col-span-2 sm:col-span-2 min-h-[48px] rounded-xl border border-[#D8D4C9] bg-white font-mono text-sm font-semibold text-[#57554E] hover:border-[#161614] touch-manipulation"
                        >
                            Backspace
                        </button>
                    </div>
                </div>
            )}

            {/* STAGE 4: PATTERN LOGIC */}
            {stage === "logic" && (
                <div className="surface-elevated rounded-2xl p-6 sm:p-8 bg-white space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-mono uppercase tracking-wider text-[#1E40AF]">
                                Stage 4 of 4 · Pattern Logic
                            </p>
                            <h2 className="font-serif text-2xl font-medium text-[#161614]">
                                {logicQuestions[logicIndex].prompt}
                            </h2>
                        </div>
                        <span className="font-mono text-sm font-semibold text-[#57554E] tabular-nums">
                            {logicIndex + 1} / {logicQuestions.length}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 py-5 px-4 rounded-2xl border border-[#E6E3DB] bg-[#FAF9F6]">
                        {logicQuestions[logicIndex].sequence.map((item, idx) => (
                            <span
                                key={idx}
                                className={`min-w-[52px] h-14 px-3 rounded-xl flex items-center justify-center font-mono text-xl font-bold border ${
                                    item === "?"
                                        ? "border-[#1E40AF] bg-[#1E40AF]/10 text-[#1E40AF]"
                                        : "border-[#D8D4C9] bg-white text-[#161614]"
                                }`}
                            >
                                {item}
                            </span>
                        ))}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {logicQuestions[logicIndex].options.map((opt, idx) => {
                            const isPicked = logicSelected === idx;
                            const isCorrect = idx === logicQuestions[logicIndex].correctIndex;
                            let stateCls =
                                "bg-white border-[#D8D4C9] text-[#161614] hover:border-[#1E40AF] hover:bg-[#FAF9F6]";
                            if (logicSelected !== null) {
                                if (isCorrect) stateCls = "bg-emerald-50 border-emerald-600 text-emerald-900";
                                else if (isPicked) stateCls = "bg-rose-50 border-rose-500 text-rose-900";
                            }
                            return (
                                <button
                                    key={opt}
                                    type="button"
                                    disabled={logicSelected !== null}
                                    onClick={() => handleLogicChoice(idx)}
                                    className={`cursor-pointer min-h-[56px] rounded-xl border-2 font-mono text-xl font-bold transition-colors touch-manipulation ${stateCls}`}
                                >
                                    {opt}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* STAGE 5: RESULTS + 4-AXIS SVG RADAR CHART */}
            {stage === "results" && finalRecord && (
                <div
                    data-testid="cognitive-profile-results"
                    className="surface-elevated rounded-2xl p-6 sm:p-8 bg-white space-y-6"
                >
                    <div className="flex flex-col lg:flex-row items-center gap-8 pb-6 border-b border-[#E6E3DB]">
                        {/* 4-Axis SVG Radar Chart */}
                        <div className="shrink-0 flex flex-col items-center">
                            <svg
                                viewBox="0 0 240 240"
                                className="w-56 h-56 sm:w-64 sm:h-64"
                                role="img"
                                aria-label={`Cognitive radar chart: Reflex ${finalRecord.scores.reflex}, Memory ${finalRecord.scores.memory}, Speed ${finalRecord.scores.speed}, Logic ${finalRecord.scores.logic}`}
                            >
                                {/* Guide rings */}
                                {[0.25, 0.5, 0.75, 1].map((scale) => {
                                    const r = 82 * scale;
                                    const pts = `120,${120 - r} ${120 + r},120 120,${120 + r} ${120 - r},120`;
                                    return (
                                        <polygon
                                            key={scale}
                                            points={pts}
                                            fill={scale === 1 ? "#FAF9F6" : "none"}
                                            stroke="#E6E3DB"
                                            strokeWidth="1.2"
                                        />
                                    );
                                })}
                                {/* Axis crosshairs */}
                                <line x1="120" y1="38" x2="120" y2="202" stroke="#D8D4C9" strokeWidth="1" />
                                <line x1="38" y1="120" x2="202" y2="120" stroke="#D8D4C9" strokeWidth="1" />

                                {/* User Score Polygon */}
                                <polygon
                                    points={computeRadarPolygonPoints(finalRecord.scores, 120, 120, 82)}
                                    fill="rgba(30, 64, 175, 0.18)"
                                    stroke="#1E40AF"
                                    strokeWidth="2.5"
                                    strokeLinejoin="round"
                                />

                                {/* Labels */}
                                <text x="120" y="24" textAnchor="middle" className="fill-[#161614] text-[11px] font-mono font-semibold">
                                    REFLEX ({finalRecord.scores.reflex})
                                </text>
                                <text x="208" y="124" textAnchor="start" className="fill-[#161614] text-[11px] font-mono font-semibold">
                                    MEM
                                </text>
                                <text x="120" y="224" textAnchor="middle" className="fill-[#161614] text-[11px] font-mono font-semibold">
                                    SPEED ({finalRecord.scores.speed})
                                </text>
                                <text x="32" y="124" textAnchor="end" className="fill-[#161614] text-[11px] font-mono font-semibold">
                                    LOGIC
                                </text>
                            </svg>
                        </div>

                        {/* Composite Readout & Actions */}
                        <div className="flex-1 space-y-4 text-center lg:text-left">
                            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#1E40AF]">
                                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{finalRecord.dateKey} · Cognitive Baseline</span>
                            </div>
                            <div className="flex flex-wrap items-baseline justify-center lg:justify-start gap-3">
                                <span className="font-serif text-5xl sm:text-6xl font-medium text-[#161614] tabular-nums">
                                    {finalRecord.scores.composite}
                                </span>
                                <span className="font-mono text-lg text-[#78756C]">/ 100</span>
                                <span className="text-sm font-semibold text-[#1E40AF]">
                                    {finalRecord.scores.tierLabel} · {finalRecord.scores.percentileLabel}
                                </span>
                            </div>
                            {scoreDelta !== null && (
                                <p className="text-sm font-mono text-[#57554E]">
                                    Change vs previous run:{" "}
                                    <span className={scoreDelta >= 0 ? "text-emerald-700 font-semibold" : "text-amber-700 font-semibold"}>
                                        {scoreDelta >= 0 ? `+${scoreDelta}` : scoreDelta} pts
                                    </span>
                                </p>
                            )}
                            <p className="text-sm text-[#57554E] leading-relaxed max-w-xl">
                                Your weakest axis is the fastest lever for improvement. Pick any targeted drill below or share today&apos;s snapshot card.
                            </p>

                            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={handleCopyShareCard}
                                    data-testid="copy-profile-card"
                                    className="cursor-pointer inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#161614] text-[#FAF9F6] text-sm font-semibold hover:bg-[#1E40AF] transition-colors touch-manipulation"
                                >
                                    {copied ? (
                                        <>
                                            <Check className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                                            <span>Copied Result Card</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-4 h-4" aria-hidden="true" />
                                            <span>Copy Shareable Card</span>
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={startAssessment}
                                    className="cursor-pointer inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl border border-[#D8D4C9] bg-white text-sm font-semibold text-[#161614] hover:border-[#161614] transition-colors touch-manipulation"
                                >
                                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                                    <span>Retake Profile</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* 4-Axis Breakdown with Targeted Next Drills */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            {
                                title: "Visual Reflex",
                                score: finalRecord.scores.reflex,
                                raw: `${finalRecord.metrics.reflexAvgMs} ms avg`,
                                href: "/speed",
                                cta: "Train Reflex",
                            },
                            {
                                title: "Working Memory",
                                score: finalRecord.scores.memory,
                                raw: `Span ${finalRecord.metrics.memorySpan} tiles`,
                                href: "/memory",
                                cta: "Train Memory",
                            },
                            {
                                title: "Mental Speed",
                                score: finalRecord.scores.speed,
                                raw: `${finalRecord.metrics.mathSolved} solved / 30s`,
                                href: "/speed/mental-math-sprint",
                                cta: "Run 120s Sprint",
                            },
                            {
                                title: "Pattern Logic",
                                score: finalRecord.scores.logic,
                                raw: `${finalRecord.metrics.logicCorrect}/${finalRecord.metrics.logicTotal} accurate`,
                                href: "/puzzles/connections",
                                cta: "Play Connections",
                            },
                        ].map((axis) => (
                            <div
                                key={axis.title}
                                className="rounded-xl border border-[#E6E3DB] bg-[#FAF9F6] p-4 flex flex-col justify-between gap-3"
                            >
                                <div>
                                    <div className="flex items-center justify-between text-xs font-mono text-[#78756C]">
                                        <span>{axis.title}</span>
                                        <span className="font-semibold text-[#1E40AF]">{axis.score}/100</span>
                                    </div>
                                    <div className="font-mono text-lg font-bold text-[#161614] mt-1">
                                        {axis.raw}
                                    </div>
                                </div>
                                <Link
                                    href={axis.href}
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E40AF] hover:text-[#161614] min-h-[36px]"
                                >
                                    <span>{axis.cta}</span>
                                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
