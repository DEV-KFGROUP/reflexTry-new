import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
    SKETCH_PLATES,
    DISCOVERY_POOL,
    resolveSketchForCategory,
    getDailyRotation,
    computeEngagementSummary,
    applyToolVisit,
    isTrackableToolRoute,
} from "./daily-passport";

const ROOT = process.cwd();

test("all 5 bespoke editorial ink-sketch assets exist in public/images/sketches and map cleanly across arenas", () => {
    const plates = Object.values(SKETCH_PLATES);
    assert.equal(plates.length, 5);

    for (const plate of plates) {
        assert.ok(plate.src.startsWith("/images/sketches/"), `Unexpected path: ${plate.src}`);
        assert.ok(plate.alt.length >= 25, `Alt text too short for ${plate.id}`);
        const diskPath = path.join(ROOT, "public", plate.src);
        assert.equal(fs.existsSync(diskPath), true, `Missing sketch file on disk: ${diskPath}`);
        const size = fs.statSync(diskPath).size;
        assert.ok(size > 50_000, `Sketch image unexpectedly tiny: ${plate.src} (${size} bytes)`);
    }

    assert.equal(resolveSketchForCategory("puzzles"), "puzzles");
    assert.equal(resolveSketchForCategory("queens"), "puzzles");
    assert.equal(resolveSketchForCategory("classics"), "classics");
    assert.equal(resolveSketchForCategory("chess"), "classics");
    assert.equal(resolveSketchForCategory("reflex"), "reflex");
    assert.equal(resolveSketchForCategory("speed"), "reflex");
    assert.equal(resolveSketchForCategory("memory"), "stem");
    assert.equal(resolveSketchForCategory("stem"), "stem");
    assert.equal(resolveSketchForCategory("productivity"), "stem");
});

test("getDailyRotation produces a balanced deterministic triad that rotates cleanly across days and shuffle clicks", () => {
    const day1 = getDailyRotation("2026-12-06", "all");
    const day1Repeat = getDailyRotation("2026-12-06", "all");
    const day2 = getDailyRotation("2026-12-07", "all");
    const shuffled = getDailyRotation("2026-12-06", "all", [], 1);

    assert.equal(day1.length, 3);
    assert.deepEqual(
        day1.map((p) => p.id),
        day1Repeat.map((p) => p.id)
    );
    assert.equal(day1[0].focus, "puzzles");
    assert.ok(day1[1].focus === "reflex" || day1[1].focus === "memory");
    assert.ok(day1[2].focus === "classics" || day1[2].focus === "stem");

    // Distinct ids within a triad
    assert.equal(new Set(day1.map((p) => p.id)).size, 3);

    // Different day or shuffle offset changes selection
    assert.notDeepEqual(
        day1.map((p) => p.id),
        day2.map((p) => p.id)
    );
    assert.notDeepEqual(
        day1.map((p) => p.id),
        shuffled.map((p) => p.id)
    );

    // Focused filters only return matching tools
    const memoryPicks = getDailyRotation("2026-12-06", "memory");
    assert.equal(memoryPicks.length, 3);
    assert.ok(memoryPicks.every((p) => p.focus === "memory"));
    assert.ok(DISCOVERY_POOL.length >= 18);
});

test("applyToolVisit and computeEngagementSummary accurately track daily streaks, explored counts, and milestones", () => {
    assert.equal(isTrackableToolRoute("/puzzles/queens"), true);
    assert.equal(isTrackableToolRoute("/reflex/reaction"), true);
    assert.equal(isTrackableToolRoute("/puzzles"), false);
    assert.equal(isTrackableToolRoute("/"), false);

    const day1First = applyToolVisit(null, "/puzzles/queens", "2026-12-06");
    assert.equal(day1First.streakDays, 1);
    assert.deepEqual(day1First.todayVisitedHrefs, ["/puzzles/queens"]);

    const day1Second = applyToolVisit(day1First, "/reflex/reaction", "2026-12-06");
    assert.equal(day1Second.streakDays, 1);
    assert.equal(day1Second.todayVisitedHrefs.length, 2);

    // Returning the very next calendar day increments the streak
    const day2Return = applyToolVisit(day1Second, "/classics/chess", "2026-12-07");
    assert.equal(day2Return.streakDays, 2);
    assert.deepEqual(day2Return.todayVisitedHrefs, ["/classics/chess"]);
    assert.equal(day2Return.visitedHrefs.length, 3);

    // Skipping a day resets streak back to 1 while keeping cumulative explored count
    const skippedDay = applyToolVisit(day2Return, "/memory/sequence", "2026-12-10");
    assert.equal(skippedDay.streakDays, 1);
    assert.equal(skippedDay.visitedHrefs.length, 4);

    const summary = computeEngagementSummary(
        skippedDay.visitedHrefs,
        skippedDay.todayVisitedHrefs,
        skippedDay.streakDays,
        76
    );
    assert.equal(summary.exploredCount, 4);
    assert.equal(summary.todayDoneCount, 1);
    assert.equal(summary.todayTarget, 3);
    assert.equal(summary.nextMilestone, 5);
});
