"use client";

import { useState } from "react";
import Image from "next/image";
import {
    SKETCH_PLATES,
    resolveSketchForCategory,
    type SketchId,
} from "@/lib/engagement/daily-passport";

interface SketchBackdropProps {
    /** Either a direct SketchId or an arena/tool category slug */
    sketch: SketchId | string;
    variant?: "hero" | "masthead" | "banner";
    priority?: boolean;
    className?: string;
}

/**
 * Seamlessly blends bespoke architectural pen-and-ink notebook sketches
 * onto the warm archival paper surface (#FAF9F6) with measured contrast scrims
 * so editorial serif headings and interactive controls stay WCAG AA crisp.
 */
export function SketchBackdrop({
    sketch,
    variant = "masthead",
    priority = false,
    className = "",
}: SketchBackdropProps) {
    const [failed, setFailed] = useState(false);
    const sketchId: SketchId =
        sketch in SKETCH_PLATES
            ? (sketch as SketchId)
            : resolveSketchForCategory(sketch);
    const plate = SKETCH_PLATES[sketchId];

    if (failed) {
        return (
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 bg-lab-grid opacity-70 ${className}`}
            />
        );
    }

    if (variant === "hero") {
        return (
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
            >
                <Image
                    src={plate.src}
                    alt=""
                    fill
                    priority={priority}
                    sizes="100vw"
                    onError={() => setFailed(true)}
                    className="object-cover object-right-bottom opacity-[0.34] sm:opacity-[0.42] lg:opacity-[0.48] mix-blend-multiply"
                />
                {/* Soft directional paper wash protecting left-column typography while letting right & bottom sketches shine */}
                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(250,249,246,0.92)_0%,rgba(250,249,246,0.72)_38%,rgba(250,249,246,0.22)_74%,rgba(250,249,246,0.12)_100%)]" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(250,249,246,0.55)_0%,rgba(250,249,246,0.08)_45%,rgba(250,249,246,0.45)_100%)]" />
            </div>
        );
    }

    if (variant === "banner") {
        return (
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
            >
                <Image
                    src={plate.src}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 1200px"
                    onError={() => setFailed(true)}
                    className="object-cover object-right opacity-[0.22] sm:opacity-[0.28] mix-blend-multiply"
                />
                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(250,249,246,0.94)_0%,rgba(250,249,246,0.78)_52%,rgba(250,249,246,0.34)_100%)]" />
            </div>
        );
    }

    // Default: Arena / Hub Masthead
    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
        >
            <Image
                src={plate.src}
                alt=""
                fill
                priority={priority}
                sizes="100vw"
                onError={() => setFailed(true)}
                className="object-cover object-right opacity-[0.24] sm:opacity-[0.3] mix-blend-multiply"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(250,249,246,0.94)_0%,rgba(250,249,246,0.76)_48%,rgba(250,249,246,0.28)_100%)]" />
        </div>
    );
}

interface SketchArtFrameProps {
    sketch: SketchId | string;
    label?: string;
    className?: string;
    sizes?: string;
}

/**
 * Framed archival ink-sketch illustration plate for cards, showcase panels,
 * and Daily Training Passport picks. Scales gently on parent group hover.
 */
export function SketchArtFrame({
    sketch,
    label,
    className = "h-44",
    sizes = "(max-width: 768px) 100vw, 420px",
}: SketchArtFrameProps) {
    const [failed, setFailed] = useState(false);
    const sketchId: SketchId =
        sketch in SKETCH_PLATES
            ? (sketch as SketchId)
            : resolveSketchForCategory(sketch);
    const plate = SKETCH_PLATES[sketchId];

    return (
        <div
            className={`relative w-full overflow-hidden bg-[#FAF9F6] border-b border-[#E6E3DB] ${className}`}
        >
            {!failed ? (
                <Image
                    src={plate.src}
                    alt={plate.alt}
                    fill
                    sizes={sizes}
                    onError={() => setFailed(true)}
                    className="object-cover object-center mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
            ) : (
                <div className="absolute inset-0 bg-lab-grid flex items-center justify-center">
                    <span className="font-serif text-sm text-[#78756C]">{plate.caption}</span>
                </div>
            )}

            {/* Subtle edge vignette blending paper smoothly into card border */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(250,249,246,0.08)_0%,rgba(250,249,246,0)_60%,rgba(250,249,246,0.52)_100%)]"
            />

            {label && (
                <span className="pointer-events-none absolute left-3 top-3 text-xs font-mono font-semibold uppercase tracking-[0.1em] text-[#3F3E39] bg-[#FAF9F6]/90 backdrop-blur-[2px] px-2 py-0.5 rounded border border-[#E6E3DB]">
                    {label}
                </span>
            )}
        </div>
    );
}
