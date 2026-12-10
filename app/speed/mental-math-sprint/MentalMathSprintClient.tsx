"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Play, RotateCcw, Trophy } from "lucide-react";
import {
    checkMathSprintInput,
    computeProblemsPerMinute,
    formatMathSprintShareCard,
    generateMathSprintProblem,
    type MathOperation,
    type MathSprintProblem,
} from "@/lib/tools-suite/mental-math";

const OPERATIONS: { id: MathOperation; label: string; symbol: string }[] = [
    { id: "add", label: "Addition", symbol: "+" },
    { id: "sub", label: "Subtraction", symbol: "−" },
    { id: "mul", label: "Multiplication", symbol: "×" },
    { id: "div", label: "Division", symbol: "÷" },
];

const DURATIONS: (60 | 120 | 180)[] = [60, 120, 180];
const BEST_STORAGE_KEY = "reflextry_mental_math_sprint_best_v1";

export default function MentalMathSprintClient() {
    const [durationSec, setDurationSec] = useState<60 | 120 | 180>(120);
    const [difficulty, setDifficulty] = useState<"standard" | "quant">("standard");
    const [operations, setOperations] = useState<MathOperation[]>(["add", "sub", "mul", "div"]);

    const [status, setStatus] = useState<"idle" | "running" | "finished">("idle");
    const [timeLeft, setTimeLeft] = useState<number>(120);
    const [solved, setSolved] = useState<number>(0);
    const [problem, setProblem] = useState<MathSprintProblem>(() =>
        generateMathSprintProblem(["add", "sub", "mul", "div"], "standard", () => 0.5)
    );
    const [inputVal, setInputVal] = useState<string>("");
    const [bestMap, setBestMap] = useState<Record<string, number>>({});
    const [copied, setCopied] = useState<boolean>(false);

    const inputRef = useRef<HTMLInputElement | null>(null);
    const configKey = `${durationSec}-${difficulty}`;

    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(BEST_STORAGE_KEY);
            if (raw) setBestMap(JSON.parse(raw));
        } catch {
            // ignore
        }
    }, []);

    const persistBest = useCallback(
        (finalScore: number) => {
            setBestMap((prev) => {
                const currentBest = prev[configKey] ?? 0;
                if (finalScore <= currentBest) return prev;
                const next = { ...prev, [configKey]: finalScore };
                try {
                    window.localStorage.setItem(BEST_STORAGE_KEY, JSON.stringify(next));
                } catch {
                    // ignore
                }
                return next;
            });
        },
        [configKey]
    );

    const solvedRef = useRef(0);
    solvedRef.current = solved;

    useEffect(() => {
        if (status !== "running") return;
        const interval = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    setStatus("finished");
                    persistBest(solvedRef.current);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [persistBest, status]);

    const toggleOperation = (op: MathOperation) => {
        setOperations((prev) => {
            if (prev.includes(op)) {
                if (prev.length === 1) return prev; // Keep at least one enabled
                return prev.filter((item) => item !== op);
            }
            return [...prev, op];
        });
    };

    const startSprint = () => {
        setSolved(0);
        setTimeLeft(durationSec);
        setInputVal("");
        setCopied(false);
        setProblem(generateMathSprintProblem(operations, difficulty));
        setStatus("running");
        setTimeout(() => inputRef.current?.focus(), 40);
    };

    const handleInputUpdate = (raw: string) => {
        if (status !== "running") return;
        const cleaned = raw.replace(/\D/g, "");
        if (checkMathSprintInput(cleaned, problem.answer)) {
            setSolved((prev) => prev + 1);
            setInputVal("");
            setProblem(generateMathSprintProblem(operations, difficulty));
        } else {
            setInputVal(cleaned);
        }
    };

    const elapsedSec = durationSec - timeLeft;
    const livePpm = useMemo(() => {
        if (status === "finished") return computeProblemsPerMinute(solved, durationSec);
        if (elapsedSec <= 0) return 0;
        return computeProblemsPerMinute(solved, elapsedSec);
    }, [durationSec, elapsedSec, solved, status]);

    const handleCopyShare = async () => {
        const text = formatMathSprintShareCard(solved, durationSec, difficulty);
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            const ta = document.createElement("textarea");
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
    };

    const personalBest = bestMap[configKey] ?? 0;

    return (
        <div className="w-full max-w-3xl mx-auto space-y-6">
            {/* Configuration Bar */}
            {status !== "running" && (
                <div className="surface-elevated rounded-2xl p-5 sm:p-6 bg-white space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {/* Duration */}
                        <div className="space-y-2">
                            <span className="block text-xs font-mono font-semibold uppercase tracking-wider text-[#57554E]">
                                Sprint Duration
                            </span>
                            <div className="grid grid-cols-3 gap-2">
                                {DURATIONS.map((sec) => (
                                    <button
                                        key={sec}
                                        type="button"
                                        onClick={() => {
                                            setDurationSec(sec);
                                            setTimeLeft(sec);
                                        }}
                                        className={`cursor-pointer min-h-[44px] rounded-xl font-mono text-sm font-semibold transition-colors touch-manipulation ${
                                            durationSec === sec
                                                ? "bg-[#161614] text-[#FAF9F6]"
                                                : "bg-[#FAF9F6] border border-[#E6E3DB] text-[#57554E] hover:text-[#161614]"
                                        }`}
                                    >
                                        {sec}s
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Difficulty */}
                        <div className="space-y-2">
                            <span className="block text-xs font-mono font-semibold uppercase tracking-wider text-[#57554E]">
                                Number Ranges
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                                {(["standard", "quant"] as const).map((level) => (
                                    <button
                                        key={level}
                                        type="button"
                                        onClick={() => setDifficulty(level)}
                                        className={`cursor-pointer min-h-[44px] rounded-xl text-sm font-semibold capitalize transition-colors touch-manipulation ${
                                            difficulty === level
                                                ? "bg-[#161614] text-[#FAF9F6]"
                                                : "bg-[#FAF9F6] border border-[#E6E3DB] text-[#57554E] hover:text-[#161614]"
                                        }`}
                                    >
                                        {level === "quant" ? "Quant Mode" : "Standard"}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Operations */}
                    <div className="space-y-2">
                        <span className="block text-xs font-mono font-semibold uppercase tracking-wider text-[#57554E]">
                            Active Operations
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {OPERATIONS.map((op) => {
                                const enabled = operations.includes(op.id);
                                return (
                                    <button
                                        key={op.id}
                                        type="button"
                                        onClick={() => toggleOperation(op.id)}
                                        aria-pressed={enabled}
                                        className={`cursor-pointer min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors touch-manipulation ${
                                            enabled
                                                ? "border-[#1E40AF] bg-[#1E40AF]/8 text-[#161614]"
                                                : "border-[#E6E3DB] bg-[#FAF9F6] text-[#78756C]"
                                        }`}
                                    >
                                        <span className="font-mono text-base font-bold text-[#1E40AF]">
                                            {op.symbol}
                                        </span>
                                        <span>{op.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#E6E3DB]">
                        <div className="flex items-center gap-2 text-xs font-mono text-[#57554E]">
                            <Trophy className="w-4 h-4 text-[#1E40AF]" aria-hidden="true" />
                            <span>
                                Personal Best ({durationSec}s {difficulty}):{" "}
                                <strong className="text-[#161614]">{personalBest}</strong>
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={startSprint}
                            data-testid="start-math-sprint"
                            className="cursor-pointer inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#161614] text-[#FAF9F6] text-sm font-semibold hover:bg-[#1E40AF] transition-colors touch-manipulation"
                        >
                            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                            <span>Start {durationSec}s Sprint</span>
                        </button>
                    </div>
                </div>
            )}

            {/* ACTIVE SPRINT ARENA */}
            {status === "running" && (
                <div className="surface-elevated rounded-2xl p-6 sm:p-8 bg-white space-y-6">
                    <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E6E3DB] font-mono tabular-nums">
                        <div>
                            <div className="text-[11px] uppercase text-[#78756C]">Solved</div>
                            <div data-testid="math-sprint-score" className="text-2xl font-bold text-[#1E40AF]">
                                {solved}
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="text-[11px] uppercase text-[#78756C]">Pace</div>
                            <div className="text-lg font-semibold text-[#161614]">{livePpm} /min</div>
                        </div>
                        <div className="text-right">
                            <div className="text-[11px] uppercase text-[#78756C]">Seconds Left</div>
                            <div className="text-2xl font-bold text-[#161614]">{timeLeft}s</div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#E6E3DB] bg-[#FAF9F6] py-8 px-4 text-center space-y-4">
                        <div
                            data-testid="math-sprint-prompt"
                            data-answer={problem.answer}
                            className="font-mono text-4xl sm:text-6xl font-bold text-[#161614] tabular-nums tracking-tight"
                        >
                            {problem.prompt} =
                        </div>
                        <input
                            ref={inputRef}
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            value={inputVal}
                            onChange={(e) => handleInputUpdate(e.target.value)}
                            data-testid="math-sprint-input"
                            aria-label="Type your arithmetic answer"
                            placeholder="Answer auto-advances"
                            className="w-full max-w-xs mx-auto block text-center font-mono text-3xl font-bold px-4 py-3 rounded-xl border-2 border-[#161614] bg-white text-[#161614] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]"
                        />
                    </div>

                    {/* Touch Keypad for Mobile Players */}
                    <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
                        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "Clear", "0", "⌫"].map((key) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => {
                                    if (key === "Clear") setInputVal("");
                                    else if (key === "⌫") setInputVal((v) => v.slice(0, -1));
                                    else handleInputUpdate(inputVal + key);
                                }}
                                className="cursor-pointer min-h-[50px] rounded-xl border border-[#D8D4C9] bg-[#FAF9F6] font-mono text-lg font-bold text-[#161614] active:bg-[#161614] active:text-white touch-manipulation"
                            >
                                {key}
                            </button>
                        ))}
                    </div>

                    <div className="flex justify-center">
                        <button
                            type="button"
                            onClick={() => setStatus("idle")}
                            className="cursor-pointer text-xs font-semibold text-[#57554E] hover:text-[#161614] min-h-[44px] px-4"
                        >
                            End Sprint Early
                        </button>
                    </div>
                </div>
            )}

            {/* RESULTS SUMMARY */}
            {status === "finished" && (
                <div
                    data-testid="math-sprint-results"
                    className="surface-elevated rounded-2xl p-6 sm:p-8 bg-white space-y-5 text-center"
                >
                    <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#1E40AF]">
                        Sprint Complete · {durationSec}s {difficulty === "quant" ? "Quant" : "Standard"}
                    </p>
                    <div className="font-serif text-6xl font-medium text-[#161614] tabular-nums">
                        {solved}
                    </div>
                    <p className="text-sm font-mono text-[#57554E]">
                        Pace: <strong className="text-[#161614]">{livePpm} problems/min</strong> · Best:{" "}
                        <strong className="text-[#1E40AF]">{Math.max(personalBest, solved)}</strong>
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleCopyShare}
                            className="cursor-pointer inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#161614] text-[#FAF9F6] text-sm font-semibold hover:bg-[#1E40AF] transition-colors touch-manipulation"
                        >
                            {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                            <span>{copied ? "Copied Score" : "Copy Share Card"}</span>
                        </button>
                        <button
                            type="button"
                            onClick={startSprint}
                            className="cursor-pointer inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl border border-[#D8D4C9] bg-white text-sm font-semibold text-[#161614] hover:border-[#161614] touch-manipulation"
                        >
                            <RotateCcw className="w-4 h-4" aria-hidden="true" />
                            <span>Run Again</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
