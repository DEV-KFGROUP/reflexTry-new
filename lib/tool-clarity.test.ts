import test from "node:test";
import assert from "node:assert/strict";
import { TOOL_MAPPING } from "@/config/tool-mapping";
import {
    TOOL_CLARITY_LIST,
    USER_GOALS,
    getToolClarity,
    getToolsForGoal,
    normalizeToolHref,
    searchToolsPlainEnglish,
} from "@/lib/tool-clarity";

test("TOOL_CLARITY_LIST covers 100% of unique routes in TOOL_MAPPING plus /cognitive-profile", () => {
    const expectedRoutes = new Set<string>([
        ...Object.values(TOOL_MAPPING),
        "/cognitive-profile",
    ]);
    const coveredRoutes = new Set(TOOL_CLARITY_LIST.map((t) => t.href));

    const missing: string[] = [];
    for (const route of expectedRoutes) {
        if (!coveredRoutes.has(route)) {
            missing.push(route);
        }
    }

    assert.deepEqual(
        missing,
        [],
        `Missing plain-English clarity entries for routes: ${missing.join(", ")}`
    );
    assert.equal(
        TOOL_CLARITY_LIST.length,
        coveredRoutes.size,
        "TOOL_CLARITY_LIST should not contain duplicate hrefs"
    );
});

test("every tool clarity guide has concise plain-English copy and exactly 3 short steps", () => {
    for (const tool of TOOL_CLARITY_LIST) {
        assert.ok(tool.title.length >= 3 && tool.title.length <= 42, `Bad title length: ${tool.title}`);
        assert.ok(
            tool.plainSummary.length >= 25 && tool.plainSummary.length <= 120,
            `Summary out of scannable bounds (${tool.plainSummary.length}) for ${tool.href}`
        );
        assert.equal(tool.steps.length, 3, `Expected 3 steps for ${tool.href}`);
        for (const step of tool.steps) {
            assert.ok(
                step.length >= 10 && step.length <= 64,
                `Step out of scannable bounds (${step.length}) for ${tool.href}: "${step}"`
            );
        }
        assert.ok(tool.goalIds.length >= 1, `Expected at least 1 goalId for ${tool.href}`);
    }
});

test("every USER_GOAL returns a strong curated set of tools and popular returns featured starters", () => {
    for (const goal of USER_GOALS) {
        const tools = getToolsForGoal(goal.id);
        assert.ok(
            tools.length >= 5,
            `Goal ${goal.id} should surface at least 5 tools, got ${tools.length}`
        );
    }

    const popular = getToolsForGoal("popular");
    assert.ok(popular.length >= 12, `Expected at least 12 popular starter tools, got ${popular.length}`);
});

test("normalizeToolHref and getToolClarity handle localized paths cleanly", () => {
    assert.equal(normalizeToolHref("/es/reflex/reaction/"), "/reflex/reaction");
    assert.equal(normalizeToolHref("/hi/speed/typing"), "/speed/typing");
    assert.equal(normalizeToolHref("/puzzles/mini-crossword"), "/puzzles/mini-crossword");

    const guide = getToolClarity("/fr/accuracy/hearing-test");
    assert.equal(guide.href, "/accuracy/hearing-test");
    assert.equal(guide.controls, "Audio + Tap");
});

test("searchToolsPlainEnglish matches everyday user queries and quick filters", () => {
    const earMatches = searchToolsPlainEnglish("ears");
    assert.ok(
        earMatches.some((t) => t.href === "/accuracy/hearing-test"),
        "Query 'ears' should find Hearing & Pitch Ear Test"
    );

    const calcMatches = searchToolsPlainEnglish("homework");
    assert.ok(
        calcMatches.some((t) => t.href === "/productivity/graphing-calculator"),
        "Query 'homework' should find Graphing Calculator"
    );

    const twoPlayer = searchToolsPlainEnglish("", { controlFilter: "two-player" });
    assert.equal(twoPlayer.length, 3);
    assert.ok(twoPlayer.every((t) => t.controls === "2 Players"));

    const utilities = searchToolsPlainEnglish("", { durationFilter: "utility" });
    assert.ok(utilities.length >= 4);
    assert.ok(utilities.every((t) => t.duration === "Utility"));

    // Cross-goal search finds 'ears' even when another goal tab is selected
    const crossGoalEar = searchToolsPlainEnglish("ears", { goalId: "study-labs" });
    assert.ok(
        crossGoalEar.some((t) => t.href === "/accuracy/hearing-test"),
        "Typing a keyword should search across all tools regardless of active goal tab"
    );

    // Top 6 Best Starters span diverse domains rather than 6 of the same category
    const top6Arenas = new Set(getToolsForGoal("popular").slice(0, 6).map((t) => t.arena));
    assert.ok(
        top6Arenas.size >= 5,
        `Top 6 Best Starters should cover at least 5 distinct domains, got ${top6Arenas.size}`
    );
});
