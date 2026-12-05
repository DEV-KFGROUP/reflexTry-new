import test from "node:test";
import assert from "node:assert/strict";
import {
  clamp,
  computeDotProximity,
  computePointerSpotlight,
  resolvePreviewArtId,
  SUPPORTED_PREVIEW_ART_IDS,
} from "./motion-geometry";

test("computePointerSpotlight maps box corners and center cleanly with clamped tilt", () => {
  const rect = { left: 100, top: 200, width: 400, height: 200 };

  const center = computePointerSpotlight(300, 300, rect, 4);
  assert.deepEqual(center, { xPct: 50, yPct: 50, rotateX: 0, rotateY: 0 });

  const topLeft = computePointerSpotlight(100, 200, rect, 4);
  assert.deepEqual(topLeft, { xPct: 0, yPct: 0, rotateX: 4, rotateY: -4 });

  const bottomRight = computePointerSpotlight(500, 400, rect, 4);
  assert.deepEqual(bottomRight, { xPct: 100, yPct: 100, rotateX: -4, rotateY: 4 });

  // Outside bounds should clamp cleanly
  const outOfBounds = computePointerSpotlight(9999, -500, rect, 3);
  assert.equal(outOfBounds.xPct, 100);
  assert.equal(outOfBounds.yPct, 0);
  assert.equal(outOfBounds.rotateY, 3);
  assert.equal(outOfBounds.rotateX, 3);

  // Zero-sized rect returns safe neutral state
  const empty = computePointerSpotlight(10, 10, { left: 0, top: 0, width: 0, height: 0 });
  assert.deepEqual(empty, { xPct: 50, yPct: 50, rotateX: 0, rotateY: 0 });
});

test("computeDotProximity follows smooth radial falloff and returns 0 outside radius", () => {
  assert.equal(computeDotProximity(100, 100, 100, 100, 120), 1);
  assert.equal(computeDotProximity(220, 100, 100, 100, 120), 0);
  assert.equal(computeDotProximity(300, 300, 100, 100, 120), 0);
  assert.equal(computeDotProximity(100, 100, 100, 100, 0), 0);

  const mid = computeDotProximity(160, 100, 100, 100, 120);
  assert.equal(mid, 0.25);
});

test("resolvePreviewArtId covers all 9 puzzles, 3 classics, and 11 arenas plus route paths", () => {
  assert.equal(SUPPORTED_PREVIEW_ART_IDS.length, 23);

  const puzzles = [
    "queens",
    "tango",
    "zip",
    "mini-sudoku",
    "patches",
    "sumbreak",
    "wend",
    "pinpoint",
    "crossclimb",
  ];
  for (const p of puzzles) {
    assert.equal(resolvePreviewArtId(p), p);
    assert.equal(resolvePreviewArtId(`/puzzles/${p}`), p);
  }

  assert.equal(resolvePreviewArtId("/classics/wordle"), "wordle");
  assert.equal(resolvePreviewArtId("/classics/tetris"), "tetris");
  assert.equal(resolvePreviewArtId("/classics/chess"), "chess");
  assert.equal(resolvePreviewArtId("/reflex/reaction"), "reflex");
  assert.equal(resolvePreviewArtId("/memory/sequence"), "memory");
  assert.equal(resolvePreviewArtId("/lab-3d/solar-gravity"), "lab-3d");
  assert.equal(resolvePreviewArtId("unknown-slug"), "reflex");
  assert.equal(clamp(Number.NaN, 0, 10), 0);
});
