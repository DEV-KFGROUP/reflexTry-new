import { test } from "node:test";
import assert from "node:assert/strict";
import { Storage } from "@/utils/storage";

test("score snapshots preserve configuration, eligibility and legacy scores without repeated history reads", t => {
    const history = [
        { value: 900, unit: "score", timestamp: 1, configuration: "old", difficulty: "easy" },
        { value: 3, unit: "score", timestamp: 2, configuration: "current", difficulty: "hard" },
        { value: 9, unit: "score", timestamp: 3, configuration: "current", difficulty: "hard" },
        { value: 1000, unit: "score", timestamp: 4, configuration: "current", eligible: false },
    ];
    const values = new Map([
        ["reflexhub_history_game", JSON.stringify(history)],
        ["reflexhub_history_legacy", JSON.stringify(history)],
        ["reflexhub_score_legacy", JSON.stringify({ value: 123, unit: "ms", timestamp: 42 })],
    ]);
    let historyReads = 0;
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, "window");
    Object.defineProperty(globalThis, "window", { configurable: true, value: { localStorage: {
        length: values.size,
        key: (index: number) => [...values.keys()][index] ?? null,
        getItem: (key: string) => { if (key.startsWith("reflexhub_history_")) historyReads++; return values.get(key) ?? null; },
    } } });
    t.after(() => { if (descriptor) Object.defineProperty(globalThis, "window", descriptor); else Reflect.deleteProperty(globalThis, "window"); });
    const scores = Storage.getAllScores();
    assert.deepEqual(scores.game, { value: 9, unit: "score", timestamp: 3, difficulty: "hard" });
    assert.deepEqual(scores.legacy, { value: 123, unit: "ms", timestamp: 42 });
    assert.equal(historyReads, 2, "Each history should be decoded once for the complete scan");
});
