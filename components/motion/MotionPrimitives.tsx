"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { computeDotProximity, computePointerSpotlight } from "@/lib/motion-geometry";
import { ToolPreviewArt } from "@/components/graphics/ToolPreviewArt";
import { SketchArtFrame } from "@/components/graphics/SketchBackdrop";
import type { SketchId } from "@/lib/engagement/daily-passport";

/* -------------------------------------------------------------------------- */
/* 1. SpotlightSurface — Pointer-reactive sheen & subtle spring lift          */
/* -------------------------------------------------------------------------- */

interface SpotlightSurfaceProps {
  children: React.ReactNode;
  className?: string;
  /** Enables gentle 3D perspective tilt on desktop pointer hover */
  tilt?: boolean;
}

export function SpotlightSurface({
  children,
  className = "",
  tilt = false,
}: SpotlightSurfaceProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse") return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const spot = computePointerSpotlight(e.clientX, e.clientY, rect, tilt ? 2.4 : 0);
      el.style.setProperty("--spot-x", `${spot.xPct}%`);
      el.style.setProperty("--spot-y", `${spot.yPct}%`);
      if (tilt) {
        el.style.setProperty(
          "--card-tilt",
          `perspective(900px) rotateX(${spot.rotateX}deg) rotateY(${spot.rotateY}deg) translateY(-2px)`
        );
      }
    },
    [tilt]
  );

  const handlePointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.removeProperty("--card-tilt");
  }, []);

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`spotlight-surface group/spot relative ${tilt ? "spotlight-tilt" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. InteractiveDotCanvas — Framer Dot-Grid inspired pointer-reactive field  */
/* -------------------------------------------------------------------------- */

export function InteractiveDotCanvas({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let pointerX = -9999;
    let pointerY = -9999;
    let rafId: number | null = null;
    const spacing = 28;
    const radius = 150;

    const draw = () => {
      rafId = null;
      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / spacing);
      const rows = Math.ceil(height / spacing);

      for (let r = 0; r <= rows; r++) {
        const y = r * spacing + 14;
        for (let c = 0; c <= cols; c++) {
          const x = c * spacing + 14;
          const influence = reducedMotion
            ? 0
            : computeDotProximity(x, y, pointerX, pointerY, radius);

          const dotR = 1.05 + influence * 1.9;
          if (influence > 0.02) {
            ctx.fillStyle = `rgba(30, 64, 175, ${(0.12 + influence * 0.42).toFixed(3)})`;
          } else {
            ctx.fillStyle = "rgba(22, 22, 20, 0.085)";
          }
          ctx.beginPath();
          ctx.arc(x, y, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const scheduleDraw = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(draw);
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const handleMove = (e: PointerEvent) => {
      if (reducedMotion || e.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      scheduleDraw();
    };

    const handleLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      scheduleDraw();
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    parent.addEventListener("pointermove", handleMove, { passive: true });
    parent.addEventListener("pointerleave", handleLeave, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      parent.removeEventListener("pointermove", handleMove);
      parent.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* 3. EditorialScribbleUnderline — Hand-drawn vector accent (Framer Scribbles)*/
/* -------------------------------------------------------------------------- */

export function EditorialScribbleUnderline({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 14"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M3 10.5C44 4.2 128 2.4 217 8.8"
        stroke="#1E40AF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeDasharray="230"
        className="scribble-draw"
      />
      <path
        d="M18 12.2C76 7.5 148 6.8 206 10.8"
        stroke="#1E40AF"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.35"
        strokeDasharray="200"
        className="scribble-draw-delayed"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. ExpandableShowcaseDeck — Framer "Expand Image Cards" inspired gallery   */
/* -------------------------------------------------------------------------- */

export interface ShowcaseDeckItem {
  id: string;
  indexLabel: string;
  title: string;
  kicker: string;
  summary: string;
  stat: string;
  href: string;
  artId: string;
  sketchId?: SketchId;
  ctaLabel: string;
}

export function ExpandableShowcaseDeck({ items }: { items: ShowcaseDeckItem[] }) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-row gap-3.5 lg:h-[360px]"
      data-testid="expandable-showcase-deck"
    >
      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <div
            key={item.id}
            onMouseEnter={() => setActiveId(item.id)}
            onFocus={() => setActiveId(item.id)}
            className={`group surface-elevated rounded-2xl overflow-hidden flex flex-col justify-between min-w-0 transition-[flex-grow,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isActive
                ? "lg:flex-[1.85] border-[#1E40AF]/40 shadow-[0_14px_34px_-18px_rgba(30,64,175,0.22)]"
                : "lg:flex-[1] hover:border-[#C9C4B8]"
            }`}
          >
            {/* Interactive Visual Sketch or Vector Stage */}
            <div className="relative flex-1 min-h-[168px] flex flex-col">
              {item.sketchId ? (
                <SketchArtFrame
                  sketch={item.sketchId}
                  label={item.indexLabel}
                  className="flex-1 min-h-[168px]"
                  sizes="(max-width: 1024px) 100vw, 480px"
                />
              ) : (
                <ToolPreviewArt
                  artId={item.artId}
                  className="flex-1 min-h-[168px]"
                  badge={item.indexLabel}
                />
              )}
            </div>

            {/* Footer Controls & Expandable Prose */}
            <div className="p-4 sm:p-5 bg-white flex flex-col justify-between gap-3 min-w-0">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#78756C]">
                  <span className="uppercase tracking-[0.08em] truncate text-[#1E40AF] font-semibold">
                    {item.kicker}
                  </span>
                  <span className="tabular-nums shrink-0">{item.stat}</span>
                </div>
                <h3 className="font-serif text-lg sm:text-xl font-medium text-[#161614] leading-snug truncate">
                  {item.title}
                </h3>
                <p
                  className={`text-xs sm:text-sm text-[#57554E] leading-relaxed transition-opacity duration-300 ${
                    isActive ? "line-clamp-2 opacity-100" : "line-clamp-2 lg:line-clamp-1 opacity-80"
                  }`}
                >
                  {item.summary}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F0EDE6]">
                {isActive ? (
                  <span className="text-xs font-mono uppercase tracking-[0.08em] text-[#1E40AF] hidden lg:inline truncate">
                    Featured View
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    aria-pressed={false}
                    className="text-xs font-mono text-[#78756C] hover:text-[#161614] transition-colors cursor-pointer hidden lg:inline shrink-0"
                  >
                    Expand
                  </button>
                )}
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[32px] py-1 text-xs font-semibold text-[#161614] hover:text-[#1E40AF] transition-colors ml-auto whitespace-nowrap shrink-0 touch-manipulation"
                >
                  <span>{item.ctaLabel}</span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. ScrollProgressLine — Ultra-thin compositor-only reading progress line   */
/* -------------------------------------------------------------------------- */

export function ScrollProgressLine() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let rafId: number | null = null;
    const update = () => {
      rafId = null;
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] overflow-hidden"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-[#1E40AF]/80 will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
