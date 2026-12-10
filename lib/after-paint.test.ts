import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { afterNextPaint } from "./after-paint";

function clock(t: TestContext, hidden = false) {
    let id = 0;
    const frames = new Map<number, FrameRequestCallback>();
    const timers = new Map<number, { callback: () => void; delay: number }>();
    const originals = new Map(["window", "document", "setTimeout", "clearTimeout"].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
    Object.defineProperties(globalThis, {
        window: { configurable: true, value: {
            requestAnimationFrame: (callback: FrameRequestCallback) => { frames.set(++id, callback); return id; },
            cancelAnimationFrame: (key: number) => frames.delete(key),
        } },
        document: { configurable: true, value: { visibilityState: hidden ? "hidden" : "visible" } },
        setTimeout: { configurable: true, value: (callback: () => void, delay: number) => { timers.set(++id, { callback, delay }); return id; } },
        clearTimeout: { configurable: true, value: (key: number) => timers.delete(key) },
    });
    t.after(() => originals.forEach((descriptor, key) => {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor);
        else Reflect.deleteProperty(globalThis, key);
    }));
    return {
        paint: () => { const pending = [...frames.values()]; frames.clear(); pending.forEach(callback => callback(0)); },
        tick: (delay: number) => [...timers].filter(([, timer]) => timer.delay === delay).forEach(([key, timer]) => { timers.delete(key); timer.callback(); }),
        frames,
    };
}

test("secondary work waits for a paint opportunity and does not run twice", t => {
    const fake = clock(t);
    let calls = 0;
    afterNextPaint(() => calls++);
    assert.equal(calls, 0);
    fake.tick(0);
    assert.equal(calls, 0);
    fake.paint();
    assert.equal(calls, 0);
    fake.tick(0);
    fake.tick(250);
    assert.equal(calls, 1);
});

test("cancellation prevents queued work and the background fallback", t => {
    const fake = clock(t);
    let calls = 0;
    const cancel = afterNextPaint(() => calls++);
    fake.paint();
    cancel();
    fake.tick(0);
    fake.tick(250);
    assert.equal(calls, 0);
});

test("a backgrounded tab does not strand a completed reward", t => {
    const fake = clock(t);
    let calls = 0;
    afterNextPaint(() => calls++);
    fake.tick(250);
    fake.paint();
    fake.tick(0);
    assert.equal(calls, 1);
});

test("already hidden documents use a task instead of waiting on animation frames", t => {
    const fake = clock(t, true);
    let calls = 0;
    afterNextPaint(() => calls++);
    assert.equal(fake.frames.size, 0);
    fake.tick(0);
    assert.equal(calls, 1);
});
