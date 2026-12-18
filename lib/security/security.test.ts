import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    checkRateLimit,
    createRateLimitHeaders,
    getTrustedClientIp,
    resetMemoryRateLimitForTests,
} from "./rate-limit";
import { verifyTurnstileToken } from "./turnstile";

const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };

afterEach(() => {
    resetMemoryRateLimitForTests();
    globalThis.fetch = originalFetch;
    process.env = { ...originalEnv };
});

describe("getTrustedClientIp", () => {
    it("prioritizes verified platform headers over spoofable x-forwarded-for", () => {
        const headers = new Headers({
            "x-forwarded-for": "1.2.3.4, 5.6.7.8",
            "x-vercel-forwarded-for": "203.0.113.10",
            "x-real-ip": "198.51.100.2",
        });
        assert.equal(getTrustedClientIp({ headers }), "203.0.113.10");
    });

    it("falls back to rightmost x-forwarded-for hop when platform headers are absent", () => {
        const headers = new Headers({
            "x-forwarded-for": "1.2.3.4, 198.51.100.42",
        });
        assert.equal(getTrustedClientIp({ headers }), "198.51.100.42");
    });

    it("ignores malformed IP header values containing injection characters", () => {
        const headers = new Headers({
            "x-real-ip": "1.2.3.4;drop",
        });
        assert.equal(getTrustedClientIp({ headers }), "unknown");
    });
});

describe("checkRateLimit", () => {
    it("enforces limits and resets cleanly once the window expires in memory mode", async () => {
        delete process.env.UPSTASH_REDIS_REST_URL;
        delete process.env.UPSTASH_REDIS_REST_TOKEN;

        const r1 = await checkRateLimit({ key: "test:a", maxRequests: 2, windowMs: 1000, now: 10_000 });
        const r2 = await checkRateLimit({ key: "test:a", maxRequests: 2, windowMs: 1000, now: 10_200 });
        const r3 = await checkRateLimit({ key: "test:a", maxRequests: 2, windowMs: 1000, now: 10_500 });
        const r4 = await checkRateLimit({ key: "test:a", maxRequests: 2, windowMs: 1000, now: 11_100 });

        assert.equal(r1.limited, false);
        assert.equal(r1.remaining, 1);
        assert.equal(r2.limited, false);
        assert.equal(r2.remaining, 0);
        assert.equal(r3.limited, true);
        assert.equal(r3.backend, "memory");
        assert.equal(r4.limited, false);

        const headers = createRateLimitHeaders(r3);
        assert.equal(headers["X-RateLimit-Limit"], "2");
        assert.equal(headers["X-RateLimit-Remaining"], "0");
        assert.equal(headers["Retry-After"], "1");
    });

    it("uses Upstash REST pipeline when configured and falls back if Upstash fails", async () => {
        process.env.UPSTASH_REDIS_REST_URL = "https://redis.example.upstash.io";
        process.env.UPSTASH_REDIS_REST_TOKEN = "token_redacted";

        globalThis.fetch = (async () =>
            new Response(JSON.stringify([{ result: 3 }, { result: 1 }]), { status: 200 })) as typeof fetch;

        const upstashResult = await checkRateLimit({
            key: "test:upstash",
            maxRequests: 2,
            windowMs: 60_000,
            now: 60_000,
        });
        assert.equal(upstashResult.backend, "upstash");
        assert.equal(upstashResult.limited, true);

        globalThis.fetch = (async () => new Response("err", { status: 500 })) as typeof fetch;
        const fallbackResult = await checkRateLimit({
            key: "test:fallback",
            maxRequests: 2,
            windowMs: 60_000,
            now: 60_000,
        });
        assert.equal(fallbackResult.backend, "memory");
        assert.equal(fallbackResult.limited, false);
    });
});

describe("verifyTurnstileToken", () => {
    it("is non-blocking when TURNSTILE_SECRET_KEY is unconfigured", async () => {
        delete process.env.TURNSTILE_SECRET_KEY;
        const res = await verifyTurnstileToken({ token: "" });
        assert.deepEqual(res, { ok: true, enforced: false });
    });

    it("rejects empty tokens and verifies valid tokens against siteverify", async () => {
        process.env.TURNSTILE_SECRET_KEY = "secret_redacted";

        const missing = await verifyTurnstileToken({ token: "   " });
        assert.equal(missing.ok, false);
        assert.equal(missing.reason, "missing-token");

        globalThis.fetch = (async () =>
            new Response(JSON.stringify({ success: true }), { status: 200 })) as typeof fetch;
        const valid = await verifyTurnstileToken({ token: "valid-token", remoteIp: "203.0.113.5" });
        assert.deepEqual(valid, { ok: true, enforced: true });

        globalThis.fetch = (async () =>
            new Response(JSON.stringify({ success: false }), { status: 200 })) as typeof fetch;
        const rejected = await verifyTurnstileToken({ token: "bad-token" });
        assert.equal(rejected.ok, false);
        assert.equal(rejected.reason, "verification-failed");
    });
});
