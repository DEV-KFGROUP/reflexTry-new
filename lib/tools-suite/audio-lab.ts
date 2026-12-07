export interface HearingBenchmarkTier {
    minHz: number;
    label: string;
    estimatedAgeBracket: string;
    summary: string;
}

export const HEARING_FREQUENCY_PRESETS = [
    { hz: 8000, label: "8 kHz", note: "Baseline upper speech harmonics" },
    { hz: 10000, label: "10 kHz", note: "Crisp consonant & cymbal detail" },
    { hz: 12000, label: "12 kHz", note: "Common upper cutoff for adults 45+" },
    { hz: 14000, label: "14 kHz", note: "Strong adult high-frequency hearing" },
    { hz: 15000, label: "15 kHz", note: "Typical threshold around age 30–40" },
    { hz: 16000, label: "16 kHz", note: "Sharp hearing (typically under 30)" },
    { hz: 17500, label: "17.5 kHz", note: "Very sensitive upper-band hearing" },
    { hz: 19000, label: "19 kHz", note: "Near upper limit of human audibility" },
] as const;

export function classifyHearingCutoff(maxAudibleHz: number): HearingBenchmarkTier {
    if (maxAudibleHz >= 17500) {
        return {
            minHz: 17500,
            label: "Ultra-Sharp Upper Band",
            estimatedAgeBracket: "Under 24 (typical range)",
            summary: "You detected very high frequencies near the top of the human hearing spectrum.",
        };
    }
    if (maxAudibleHz >= 15500) {
        return {
            minHz: 15500,
            label: "Strong High-Frequency Clarity",
            estimatedAgeBracket: "20–32 (typical range)",
            summary: "Clear upper-register perception typical of healthy young adult hearing.",
        };
    }
    if (maxAudibleHz >= 13500) {
        return {
            minHz: 13500,
            label: "Healthy Adult Range",
            estimatedAgeBracket: "30–45 (typical range)",
            summary: "Well above the full speech intelligibility band with solid treble headroom.",
        };
    }
    if (maxAudibleHz >= 11000) {
        return {
            minHz: 11000,
            label: "Standard Everyday Range",
            estimatedAgeBracket: "40–55 (typical range)",
            summary: "Covers everyday speech and music fundamentals; note speakers/earbuds also roll off highs.",
        };
    }
    return {
        minHz: 8000,
        label: "Core Speech Band",
        estimatedAgeBracket: "55+ or speaker-limited",
        summary: "Many laptop speakers attenuate tones above 10–12 kHz; retest with headphones at comfortable volume.",
    };
}

/**
 * Computes the second tone frequency shifted by `cents` (100 cents = 1 semitone).
 */
export function shiftFrequencyByCents(baseHz: number, cents: number): number {
    return Number((baseHz * Math.pow(2, cents / 1200)).toFixed(2));
}

export const PITCH_STEP_CENTS = [100, 60, 35, 20, 12, 7, 4, 2] as const;

export function nextPitchStepIndex(currentIndex: number, wasCorrect: boolean): number {
    if (wasCorrect) {
        return Math.min(PITCH_STEP_CENTS.length - 1, currentIndex + 1);
    }
    return Math.max(0, currentIndex - 1);
}

export type AmbientNoiseMode = "off" | "brown" | "pink" | "rain";

/**
 * Generates deterministic noise sample buffer values for Web Audio brown, pink,
 * or soft-rain focus soundscapes without external MP3 assets.
 */
export function fillAmbientNoiseBuffer(output: Float32Array, mode: Exclude<AmbientNoiseMode, "off">): void {
    const len = output.length;
    if (mode === "brown") {
        let lastOut = 0;
        for (let i = 0; i < len; i++) {
            const white = Math.random() * 2 - 1;
            lastOut = (lastOut + 0.02 * white) / 1.02;
            output[i] = lastOut * 2.8;
        }
        return;
    }

    // Paul Kellet's refined pink-noise filter (also used as base for soft rain)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;

        if (mode === "rain") {
            // Soft steady patter modulation
            const droplet = Math.random() < 0.0008 ? (Math.random() * 0.25) : 0;
            output[i] = Math.max(-0.9, Math.min(0.9, pink * 1.15 + droplet));
        } else {
            output[i] = Math.max(-0.9, Math.min(0.9, pink * 1.25));
        }
    }
}
