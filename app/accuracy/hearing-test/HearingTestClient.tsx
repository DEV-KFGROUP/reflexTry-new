"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    Activity,
    ArrowDown,
    ArrowUp,
    Check,
    Headphones,
    Play,
    RotateCcw,
    Square,
    Volume2,
} from "lucide-react";
import {
    HEARING_FREQUENCY_PRESETS,
    PITCH_STEP_CENTS,
    classifyHearingCutoff,
    nextPitchStepIndex,
    shiftFrequencyByCents,
} from "@/lib/tools-suite/audio-lab";

type LabMode = "frequency" | "pitch";

interface PitchTrial {
    baseHz: number;
    secondHz: number;
    direction: "higher" | "lower";
    cents: number;
}

function createPitchTrial(cents: number): PitchTrial {
    const baseHz = Math.round(330 + Math.random() * 260);
    const direction: "higher" | "lower" = Math.random() < 0.5 ? "higher" : "lower";
    const secondHz = shiftFrequencyByCents(baseHz, direction === "higher" ? cents : -cents);
    return { baseHz, secondHz, direction, cents };
}

export default function HearingTestClient() {
    const [mode, setMode] = useState<LabMode>("frequency");

    // --- Frequency Sweep state ---
    const [freqHz, setFreqHz] = useState<number>(12000);
    const [volumePct, setVolumePct] = useState<number>(35);
    const [isPlayingTone, setIsPlayingTone] = useState<boolean>(false);
    const [isSweeping, setIsSweeping] = useState<boolean>(false);
    const [maxAudibleHz, setMaxAudibleHz] = useState<number | null>(null);

    // --- Pitch Ear Test state ---
    const [pitchStepIdx, setPitchStepIdx] = useState<number>(0);
    const [bestCents, setBestCents] = useState<number | null>(null);
    const [pitchTrial, setPitchTrial] = useState<PitchTrial>(() => createPitchTrial(PITCH_STEP_CENTS[0]));
    const [pitchFeedback, setPitchFeedback] = useState<string>("Press Play Pair to hear Tone A followed by Tone B.");
    const [pitchStats, setPitchStats] = useState<{ correct: number; total: number }>({ correct: 0, total: 0 });
    const [hasPlayedTrial, setHasPlayedTrial] = useState<boolean>(false);

    // Web Audio refs
    const ctxRef = useRef<AudioContext | null>(null);
    const oscRef = useRef<OscillatorNode | null>(null);
    const gainRef = useRef<GainNode | null>(null);
    const sweepIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const getAudioContext = useCallback(() => {
        if (typeof window === "undefined") return null;
        if (!ctxRef.current) {
            const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (!AudioCtx) return null;
            ctxRef.current = new AudioCtx();
        }
        if (ctxRef.current.state === "suspended") {
            ctxRef.current.resume().catch(() => {});
        }
        return ctxRef.current;
    }, []);

    const stopAllAudio = useCallback(() => {
        if (sweepIntervalRef.current) {
            clearInterval(sweepIntervalRef.current);
            sweepIntervalRef.current = null;
        }
        setIsSweeping(false);
        if (oscRef.current && gainRef.current && ctxRef.current) {
            try {
                const now = ctxRef.current.currentTime;
                gainRef.current.gain.cancelScheduledValues(now);
                gainRef.current.gain.setTargetAtTime(0.0001, now, 0.015);
                oscRef.current.stop(now + 0.06);
            } catch {
                // already stopped
            }
        }
        oscRef.current = null;
        gainRef.current = null;
        setIsPlayingTone(false);
    }, []);

    useEffect(() => {
        return () => {
            stopAllAudio();
            if (ctxRef.current) {
                ctxRef.current.close().catch(() => {});
                ctxRef.current = null;
            }
        };
    }, [stopAllAudio]);

    const startContinuousTone = useCallback(
        (targetHz: number) => {
            const ctx = getAudioContext();
            if (!ctx) return;

            // Update existing oscillator smoothly if already playing
            if (oscRef.current && gainRef.current) {
                const now = ctx.currentTime;
                oscRef.current.frequency.setTargetAtTime(targetHz, now, 0.02);
                return;
            }

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(targetHz, ctx.currentTime);

            // Hard safety ceiling: max gain 0.14 for ear comfort
            const safeGain = Math.min(0.14, (volumePct / 100) * 0.14);
            gain.gain.setValueAtTime(0.0001, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(safeGain, ctx.currentTime + 0.04);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();

            oscRef.current = osc;
            gainRef.current = gain;
            setIsPlayingTone(true);
        },
        [getAudioContext, volumePct]
    );

    // Sync live frequency & volume slider updates while playing
    useEffect(() => {
        if (oscRef.current && ctxRef.current) {
            oscRef.current.frequency.setTargetAtTime(freqHz, ctxRef.current.currentTime, 0.02);
        }
    }, [freqHz]);

    useEffect(() => {
        if (gainRef.current && ctxRef.current) {
            const safeGain = Math.min(0.14, (volumePct / 100) * 0.14);
            gainRef.current.gain.setTargetAtTime(safeGain, ctxRef.current.currentTime, 0.02);
        }
    }, [volumePct]);

    const handleToggleSweep = () => {
        if (isSweeping) {
            stopAllAudio();
            return;
        }
        stopAllAudio();
        let current = 8000;
        setFreqHz(current);
        setIsSweeping(true);
        startContinuousTone(current);

        sweepIntervalRef.current = setInterval(() => {
            current += 250;
            if (current > 19000) {
                stopAllAudio();
                return;
            }
            setFreqHz(current);
        }, 320);
    };

    const handleLogAudible = () => {
        setMaxAudibleHz((prev) => (prev === null || freqHz > prev ? freqHz : prev));
    };

    // --- Pitch Ear Test audio playback ---
    const playPitchPair = useCallback(
        (trial: PitchTrial) => {
            stopAllAudio();
            const ctx = getAudioContext();
            if (!ctx) return;

            const safeGain = Math.min(0.14, (volumePct / 100) * 0.14);
            const now = ctx.currentTime + 0.02;

            const scheduleNote = (hz: number, startOffset: number, duration: number) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(hz, now + startOffset);
                gain.gain.setValueAtTime(0.0001, now + startOffset);
                gain.gain.linearRampToValueAtTime(safeGain, now + startOffset + 0.025);
                gain.gain.setValueAtTime(safeGain, now + startOffset + duration - 0.03);
                gain.gain.linearRampToValueAtTime(0.0001, now + startOffset + duration);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + startOffset);
                osc.stop(now + startOffset + duration + 0.01);
            };

            scheduleNote(trial.baseHz, 0, 0.36);
            scheduleNote(trial.secondHz, 0.54, 0.36);
            setHasPlayedTrial(true);
        },
        [getAudioContext, stopAllAudio, volumePct]
    );

    const handlePitchGuess = (guess: "higher" | "lower") => {
        const correct = guess === pitchTrial.direction;
        const nextIdx = nextPitchStepIndex(pitchStepIdx, correct);
        setPitchStats((prev) => ({
            correct: prev.correct + (correct ? 1 : 0),
            total: prev.total + 1,
        }));

        if (correct) {
            setBestCents((prev) =>
                prev === null || pitchTrial.cents < prev ? pitchTrial.cents : prev
            );
            setPitchFeedback(
                `Correct! Tone B was ${pitchTrial.direction} by ${pitchTrial.cents}¢. Narrowing interval to ${PITCH_STEP_CENTS[nextIdx]}¢.`
            );
        } else {
            setPitchFeedback(
                `Tone B was actually ${pitchTrial.direction} (${pitchTrial.baseHz} Hz → ${pitchTrial.secondHz} Hz). Adjusting to ${PITCH_STEP_CENTS[nextIdx]}¢.`
            );
        }

        const nextTrial = createPitchTrial(PITCH_STEP_CENTS[nextIdx]);
        setPitchStepIdx(nextIdx);
        setPitchTrial(nextTrial);
        setHasPlayedTrial(false);
    };

    const hearingBenchmark = useMemo(
        () => (maxAudibleHz !== null ? classifyHearingCutoff(maxAudibleHz) : null),
        [maxAudibleHz]
    );

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6">
            {/* Mode Switcher + Safety Volume Bar */}
            <div className="surface-elevated rounded-2xl p-4 sm:p-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div role="tablist" aria-label="Audio lab mode" className="flex items-center gap-2">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "frequency"}
                        onClick={() => {
                            stopAllAudio();
                            setMode("frequency");
                        }}
                        data-testid="tab-frequency-sweep"
                        className={`cursor-pointer min-h-[48px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors touch-manipulation ${
                            mode === "frequency"
                                ? "bg-[#161614] text-[#FAF9F6]"
                                : "bg-[#FAF9F6] border border-[#E6E3DB] text-[#57554E] hover:text-[#161614]"
                        }`}
                    >
                        High-Frequency Hearing Sweep
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "pitch"}
                        onClick={() => {
                            stopAllAudio();
                            setMode("pitch");
                        }}
                        data-testid="tab-pitch-ear-test"
                        className={`cursor-pointer min-h-[48px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors touch-manipulation ${
                            mode === "pitch"
                                ? "bg-[#161614] text-[#FAF9F6]"
                                : "bg-[#FAF9F6] border border-[#E6E3DB] text-[#57554E] hover:text-[#161614]"
                        }`}
                    >
                        Pitch Ear Test
                    </button>
                </div>

                <label className="flex items-center gap-3 text-xs font-mono text-[#57554E] shrink-0">
                    <Volume2 className="w-4 h-4 text-[#1E40AF]" aria-hidden="true" />
                    <span>Safety Vol: {volumePct}%</span>
                    <input
                        type="range"
                        min={10}
                        max={80}
                        value={volumePct}
                        onChange={(e) => setVolumePct(Number(e.target.value))}
                        aria-label="Tone volume safety limiter"
                        className="w-24 accent-[#1E40AF]"
                    />
                </label>
            </div>

            {/* Comfort & Safety Callout */}
            <div className="rounded-xl border border-[#E6E3DB] bg-[#F4F1EA]/80 px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-[#57554E]">
                <Headphones className="w-4 h-4 text-[#1E40AF] shrink-0" aria-hidden="true" />
                <span>
                    Keep your device volume moderate before pressing play. Output is hardware-limited with soft fade-in ramps to protect your ears.
                </span>
            </div>

            {/* MODE A: FREQUENCY HEARING SWEEP */}
            {mode === "frequency" && (
                <div className="surface-elevated rounded-2xl p-6 sm:p-8 bg-white space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E3DB] pb-5">
                        <div>
                            <p className="text-xs font-mono uppercase tracking-wider text-[#1E40AF]">
                                Pure Sine Generator · 8 kHz – 19 kHz
                            </p>
                            <div
                                data-testid="hearing-freq-readout"
                                className="font-mono text-4xl sm:text-5xl font-bold text-[#161614] tabular-nums mt-1"
                            >
                                {(freqHz / 1000).toFixed(1)} kHz
                                <span className="text-base font-normal text-[#78756C] ml-2">
                                    ({freqHz.toLocaleString()} Hz)
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() =>
                                    isPlayingTone ? stopAllAudio() : startContinuousTone(freqHz)
                                }
                                data-testid="toggle-hearing-tone"
                                className="cursor-pointer inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#161614] text-[#FAF9F6] text-sm font-semibold hover:bg-[#1E40AF] transition-colors touch-manipulation"
                            >
                                {isPlayingTone ? (
                                    <>
                                        <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                                        <span>Stop Tone</span>
                                    </>
                                ) : (
                                    <>
                                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                                        <span>Play Tone</span>
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={handleToggleSweep}
                                className="cursor-pointer inline-flex items-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl border border-[#D8D4C9] bg-white text-sm font-semibold text-[#161614] hover:border-[#161614] touch-manipulation"
                            >
                                <Activity className="w-4 h-4 text-[#1E40AF]" aria-hidden="true" />
                                <span>{isSweeping ? "Stop Sweep" : "Auto Sweep"}</span>
                            </button>

                            <button
                                type="button"
                                onClick={handleLogAudible}
                                data-testid="log-audible-btn"
                                className="cursor-pointer inline-flex items-center gap-1.5 min-h-[48px] px-4 py-2.5 rounded-xl border border-emerald-600 bg-emerald-50 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 touch-manipulation"
                            >
                                <Check className="w-4 h-4" aria-hidden="true" />
                                <span>I Hear This</span>
                            </button>
                        </div>
                    </div>

                    {/* Smooth Frequency Slider */}
                    <div className="space-y-2">
                        <input
                            type="range"
                            min={8000}
                            max={19000}
                            step={250}
                            value={freqHz}
                            onChange={(e) => setFreqHz(Number(e.target.value))}
                            aria-label="Test frequency in Hertz"
                            className="w-full accent-[#1E40AF] h-2"
                        />
                        <div className="flex justify-between text-xs font-mono text-[#78756C]">
                            <span>8 kHz</span>
                            <span>12 kHz</span>
                            <span>15 kHz</span>
                            <span>19 kHz</span>
                        </div>
                    </div>

                    {/* 8 Frequency Presets */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {HEARING_FREQUENCY_PRESETS.map((preset) => {
                            const active = freqHz === preset.hz;
                            return (
                                <button
                                    key={preset.hz}
                                    type="button"
                                    onClick={() => {
                                        setFreqHz(preset.hz);
                                        if (isPlayingTone) startContinuousTone(preset.hz);
                                    }}
                                    className={`cursor-pointer text-left rounded-xl border p-3 min-h-[68px] transition-colors touch-manipulation ${
                                        active
                                            ? "border-[#1E40AF] bg-[#1E40AF]/8 text-[#161614]"
                                            : "border-[#E6E3DB] bg-[#FAF9F6] text-[#161614] hover:border-[#161614]"
                                    }`}
                                >
                                    <div className="font-mono text-sm font-bold">{preset.label}</div>
                                    <div className="text-[11px] text-[#57554E] leading-snug mt-0.5">
                                        {preset.note}
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Hearing Range Result Card */}
                    {hearingBenchmark && maxAudibleHz !== null && (
                        <div
                            data-testid="hearing-result-card"
                            className="rounded-xl border border-[#1E40AF]/30 bg-[#1E40AF]/5 p-5 space-y-2"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#1E40AF]">
                                    Highest Logged Tone: {(maxAudibleHz / 1000).toFixed(1)} kHz
                                </span>
                                <span className="text-xs font-mono text-[#57554E]">
                                    Typical Bracket: {hearingBenchmark.estimatedAgeBracket}
                                </span>
                            </div>
                            <h3 className="font-serif text-xl font-medium text-[#161614]">
                                {hearingBenchmark.label}
                            </h3>
                            <p className="text-sm text-[#57554E] leading-relaxed">
                                {hearingBenchmark.summary}
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* MODE B: ADAPTIVE PITCH DISCRIMINATION EAR TEST */}
            {mode === "pitch" && (
                <div className="surface-elevated rounded-2xl p-6 sm:p-8 bg-white space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E3DB] pb-5">
                        <div>
                            <p className="text-xs font-mono uppercase tracking-wider text-[#1E40AF]">
                                Adaptive Ear Training · Tone A vs Tone B
                            </p>
                            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#161614] mt-0.5">
                                Current Interval: {pitchTrial.cents} cents
                            </h2>
                        </div>
                        <dl className="flex items-center gap-5 font-mono text-sm tabular-nums">
                            <div>
                                <dt className="text-[11px] text-[#78756C] uppercase">Sharpest</dt>
                                <dd className="font-bold text-[#1E40AF]">
                                    {bestCents !== null ? `${bestCents}¢` : "—"}
                                </dd>
                            </div>
                            <div className="border-l border-[#E6E3DB] pl-5">
                                <dt className="text-[11px] text-[#78756C] uppercase">Accuracy</dt>
                                <dd className="font-bold text-[#161614]">
                                    {pitchStats.correct}/{pitchStats.total}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    <div className="rounded-xl border border-[#E6E3DB] bg-[#FAF9F6] p-5 text-center space-y-4">
                        <p className="text-sm font-medium text-[#57554E]">{pitchFeedback}</p>

                        <button
                            type="button"
                            onClick={() => playPitchPair(pitchTrial)}
                            data-testid="play-pitch-pair"
                            className="cursor-pointer inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-xl bg-[#161614] text-[#FAF9F6] text-sm font-semibold hover:bg-[#1E40AF] transition-colors touch-manipulation"
                        >
                            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                            <span>{hasPlayedTrial ? "Replay Tone Pair" : "Play Tone Pair (A → B)"}</span>
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => handlePitchGuess("higher")}
                            data-testid="pitch-higher-btn"
                            className="cursor-pointer inline-flex items-center justify-center gap-2 min-h-[56px] rounded-xl border-2 border-[#D8D4C9] bg-white font-semibold text-[#161614] hover:border-[#1E40AF] hover:bg-[#FAF9F6] transition-colors touch-manipulation"
                        >
                            <ArrowUp className="w-4 h-4 text-[#1E40AF]" aria-hidden="true" />
                            <span>Tone B is Higher</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => handlePitchGuess("lower")}
                            data-testid="pitch-lower-btn"
                            className="cursor-pointer inline-flex items-center justify-center gap-2 min-h-[56px] rounded-xl border-2 border-[#D8D4C9] bg-white font-semibold text-[#161614] hover:border-[#1E40AF] hover:bg-[#FAF9F6] transition-colors touch-manipulation"
                        >
                            <ArrowDown className="w-4 h-4 text-[#1E40AF]" aria-hidden="true" />
                            <span>Tone B is Lower</span>
                        </button>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={() => {
                                setPitchStepIdx(0);
                                setBestCents(null);
                                setPitchStats({ correct: 0, total: 0 });
                                setPitchTrial(createPitchTrial(PITCH_STEP_CENTS[0]));
                                setPitchFeedback("Reset to 100 cents (1 semitone). Press Play Pair to begin.");
                                setHasPlayedTrial(false);
                            }}
                            className="cursor-pointer inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold text-[#57554E] hover:text-[#161614]"
                        >
                            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Reset Ear Test</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
