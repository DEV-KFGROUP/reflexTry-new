/**
 * Pure, deterministic geometry helpers for Framer-inspired interactive surfaces:
 * - Pointer spotlight coordinates (percentage & clamped pixel offsets)
 * - Subtle architectural 3D tilt clamping
 * - Dot-matrix proximity response falloff
 * - Preview artwork resolution across puzzles, classics, and arenas
 */

export interface PointerSpotlight {
  /** Horizontal spotlight position as 0..100 percentage */
  xPct: number;
  /** Vertical spotlight position as 0..100 percentage */
  yPct: number;
  /** Clamped subtle X-axis rotation in degrees (-maxTilt..+maxTilt) */
  rotateX: number;
  /** Clamped subtle Y-axis rotation in degrees (-maxTilt..+maxTilt) */
  rotateY: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes normalized spotlight percentage and subtle compositor tilt
 * from a pointer event relative to a card bounding box.
 */
export function computePointerSpotlight(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxTiltDeg = 3.5
): PointerSpotlight {
  if (rect.width <= 0 || rect.height <= 0) {
    return { xPct: 50, yPct: 50, rotateX: 0, rotateY: 0 };
  }

  const nx = clamp((clientX - rect.left) / rect.width, 0, 1);
  const ny = clamp((clientY - rect.top) / rect.height, 0, 1);

  const centeredX = (nx - 0.5) * 2; // -1..1
  const centeredY = (ny - 0.5) * 2; // -1..1

  const safeMax = Math.max(0, maxTiltDeg);
  const rotateY = Number((centeredX * safeMax).toFixed(2));
  const rotateX = Number((-centeredY * safeMax).toFixed(2));

  return {
    xPct: Number((nx * 100).toFixed(2)),
    yPct: Number((ny * 100).toFixed(2)),
    rotateX,
    rotateY,
  };
}

/**
 * Smooth cubic proximity influence (0..1) used by the interactive hero dot matrix.
 */
export function computeDotProximity(
  dotX: number,
  dotY: number,
  pointerX: number,
  pointerY: number,
  radius: number
): number {
  if (radius <= 0) return 0;
  const dx = dotX - pointerX;
  const dy = dotY - pointerY;
  const distSq = dx * dx + dy * dy;
  const radiusSq = radius * radius;
  if (distSq >= radiusSq) return 0;

  const t = 1 - Math.sqrt(distSq) / radius;
  // Smooth ease-out quadratic falloff
  return Number((t * t).toFixed(4));
}

export const SUPPORTED_PREVIEW_ART_IDS = [
  // 9 Mensa Logic Puzzles
  "queens",
  "tango",
  "zip",
  "mini-sudoku",
  "patches",
  "sumbreak",
  "wend",
  "pinpoint",
  "crossclimb",
  // 3 Flagship Classics
  "wordle",
  "tetris",
  "chess",
  // 11 Arena Categories
  "puzzles",
  "classics",
  "reflex",
  "memory",
  "speed",
  "accuracy",
  "gaming",
  "productivity",
  "stem",
  "lab-3d",
  "multiplayer",
] as const;

export type PreviewArtId = (typeof SUPPORTED_PREVIEW_ART_IDS)[number];

const PREVIEW_ART_SET = new Set<string>(SUPPORTED_PREVIEW_ART_IDS);

/**
 * Resolves any tool slug, route path (e.g. "/puzzles/queens" or "/reflex/reaction"),
 * or arena ID to a canonical bespoke PreviewArtId.
 */
export function resolvePreviewArtId(input: string): PreviewArtId {
  const cleaned = input.trim().toLowerCase().replace(/^\/+|\/+$/g, "");
  if (PREVIEW_ART_SET.has(cleaned)) {
    return cleaned as PreviewArtId;
  }

  const segments = cleaned.split("/").filter(Boolean);
  // Check leaf slug first (e.g. "/puzzles/queens" -> "queens")
  const leaf = segments[segments.length - 1];
  if (leaf && PREVIEW_ART_SET.has(leaf)) {
    return leaf as PreviewArtId;
  }

  // Fallback to arena segment (e.g. "/reflex/reaction" -> "reflex")
  const head = segments[0];
  if (head && PREVIEW_ART_SET.has(head)) {
    return head as PreviewArtId;
  }

  return "reflex";
}
