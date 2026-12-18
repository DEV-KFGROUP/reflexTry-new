export interface TurnstileVerificationResult {
    ok: boolean;
    enforced: boolean;
    reason?: "missing-token" | "verification-failed" | "provider-error";
}

const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_TOKEN_LENGTH = 2048;

/**
 * Verifies a Cloudflare Turnstile challenge token when TURNSTILE_SECRET_KEY
 * is provisioned. Remains non-blocking when no secret key is configured.
 */
export async function verifyTurnstileToken(params: {
    token: string;
    remoteIp?: string;
}): Promise<TurnstileVerificationResult> {
    const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
    if (!secret) {
        return { ok: true, enforced: false };
    }

    const token = params.token.trim();
    if (!token || token.length > MAX_TOKEN_LENGTH) {
        return { ok: false, enforced: true, reason: "missing-token" };
    }

    const formBody = new URLSearchParams({
        secret,
        response: token,
    });
    if (params.remoteIp && params.remoteIp !== "unknown") {
        formBody.set("remoteip", params.remoteIp);
    }

    try {
        const res = await fetch(TURNSTILE_VERIFY_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: formBody.toString(),
            signal: AbortSignal.timeout(5_000),
        });

        if (!res.ok) {
            return { ok: false, enforced: true, reason: "provider-error" };
        }

        const data = (await res.json()) as { success?: boolean };
        return data.success === true
            ? { ok: true, enforced: true }
            : { ok: false, enforced: true, reason: "verification-failed" };
    } catch {
        return { ok: false, enforced: true, reason: "provider-error" };
    }
}
