export interface RateLimitOptions {
    key: string;
    maxRequests: number;
    windowMs: number;
    now?: number;
}

export interface RateLimitResult {
    limited: boolean;
    limit: number;
    remaining: number;
    resetAtMs: number;
    retryAfterSeconds: number;
    backend: "upstash" | "memory";
}

const DEFAULT_MAX_MEMORY_KEYS = 500;
const UPSTASH_TIMEOUT_MS = 2_500;
const SAFE_IP_CHARS_RX = /^[0-9a-fA-F:.%_ -]+$/;

const memoryBuckets = new Map<string, number[]>();

function sanitizeIpCandidate(raw: string | null | undefined): string | null {
    if (!raw) return null;
    const trimmed = raw.trim().slice(0, 64);
    if (!trimmed || !SAFE_IP_CHARS_RX.test(trimmed)) {
        return null;
    }
    return trimmed;
}

/**
 * Extracts the client IP prioritizing platform-verified edge headers over
 * spoofable client-supplied prefixes in x-forwarded-for.
 */
export function getTrustedClientIp(request: Pick<Request, "headers">): string {
    const vercelIp = sanitizeIpCandidate(
        request.headers.get("x-vercel-forwarded-for")?.split(",")[0]
    );
    if (vercelIp) return vercelIp;

    const cfIp = sanitizeIpCandidate(request.headers.get("cf-connecting-ip"));
    if (cfIp) return cfIp;

    const realIp = sanitizeIpCandidate(request.headers.get("x-real-ip"));
    if (realIp) return realIp;

    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) {
        // Rightmost proxy-appended entry resists leftmost client spoofing.
        const hops = forwarded
            .split(",")
            .map((entry) => sanitizeIpCandidate(entry))
            .filter((entry): entry is string => Boolean(entry));
        if (hops.length > 0) {
            return hops[hops.length - 1];
        }
    }

    return "unknown";
}

function checkMemoryRateLimit(options: RateLimitOptions): RateLimitResult {
    const now = options.now ?? Date.now();
    const { key, maxRequests, windowMs } = options;

    if (memoryBuckets.size >= DEFAULT_MAX_MEMORY_KEYS) {
        for (const [entryKey, timestamps] of memoryBuckets.entries()) {
            const recent = timestamps.filter((ts) => now - ts < windowMs);
            if (recent.length === 0) {
                memoryBuckets.delete(entryKey);
            } else {
                memoryBuckets.set(entryKey, recent);
            }
        }
        if (memoryBuckets.size >= DEFAULT_MAX_MEMORY_KEYS && !memoryBuckets.has(key)) {
            const oldestKey = memoryBuckets.keys().next().value;
            if (oldestKey !== undefined) {
                memoryBuckets.delete(oldestKey);
            }
        }
    }

    const recent = (memoryBuckets.get(key) ?? []).filter((ts) => now - ts < windowMs);
    const oldestRecent = recent[0] ?? now;
    const resetAtMs = oldestRecent + windowMs;

    if (recent.length >= maxRequests) {
        memoryBuckets.set(key, recent);
        return {
            limited: true,
            limit: maxRequests,
            remaining: 0,
            resetAtMs,
            retryAfterSeconds: Math.max(1, Math.ceil((resetAtMs - now) / 1000)),
            backend: "memory",
        };
    }

    recent.push(now);
    memoryBuckets.set(key, recent);

    return {
        limited: false,
        limit: maxRequests,
        remaining: Math.max(0, maxRequests - recent.length),
        resetAtMs: recent[0] + windowMs,
        retryAfterSeconds: 0,
        backend: "memory",
    };
}

async function checkUpstashRateLimit(
    options: RateLimitOptions,
    restUrl: string,
    restToken: string
): Promise<RateLimitResult> {
    const now = options.now ?? Date.now();
    const { key, maxRequests, windowMs } = options;
    const windowIndex = Math.floor(now / windowMs);
    const bucketKey = `rl:${key}:${windowIndex}`;
    const resetAtMs = (windowIndex + 1) * windowMs;

    const endpoint = `${restUrl.replace(/\/+$/, "")}/pipeline`;
    const response = await fetch(endpoint, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${restToken}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify([
            ["INCR", bucketKey],
            ["PEXPIRE", bucketKey, windowMs, "NX"],
        ]),
        signal: AbortSignal.timeout(UPSTASH_TIMEOUT_MS),
    });

    if (!response.ok) {
        throw new Error(`Upstash REST rate limit error: ${response.status}`);
    }

    const payload = (await response.json()) as Array<{ result?: unknown; error?: string }>;
    const count = Number(payload?.[0]?.result);
    if (!Number.isFinite(count) || count < 1) {
        throw new Error("Unexpected Upstash rate limit response");
    }

    const limited = count > maxRequests;
    return {
        limited,
        limit: maxRequests,
        remaining: Math.max(0, maxRequests - count),
        resetAtMs,
        retryAfterSeconds: limited ? Math.max(1, Math.ceil((resetAtMs - now) / 1000)) : 0,
        backend: "upstash",
    };
}

/**
 * Enforces fixed-window distributed rate limiting via Upstash Redis REST when configured,
 * transparently falling back to a bounded in-memory sliding window in local/unprovisioned envs.
 */
export async function checkRateLimit(options: RateLimitOptions): Promise<RateLimitResult> {
    const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
    const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

    if (upstashUrl && upstashToken && upstashUrl.startsWith("https://")) {
        try {
            return await checkUpstashRateLimit(options, upstashUrl, upstashToken);
        } catch {
            // Fall through to bounded local limiter if Redis REST is unreachable.
        }
    }

    return checkMemoryRateLimit(options);
}

/**
 * Builds standard rate-limit response headers for API responses.
 */
export function createRateLimitHeaders(result: RateLimitResult): Record<string, string> {
    const headers: Record<string, string> = {
        "X-RateLimit-Limit": String(result.limit),
        "X-RateLimit-Remaining": String(result.remaining),
        "X-RateLimit-Reset": String(Math.ceil(result.resetAtMs / 1000)),
    };
    if (result.limited && result.retryAfterSeconds > 0) {
        headers["Retry-After"] = String(result.retryAfterSeconds);
    }
    return headers;
}

/** Clears the in-memory rate-limit buckets (for isolated unit tests). */
export function resetMemoryRateLimitForTests(): void {
    memoryBuckets.clear();
}
