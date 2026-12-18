import { NextResponse } from "next/server";
import {
    checkRateLimit,
    createRateLimitHeaders,
    getTrustedClientIp,
} from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";

// Disable caching for API routes
export const dynamic = "force-dynamic";
export const revalidate = 0;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;

export async function POST(request: Request) {
    const clientIp = getTrustedClientIp(request);
    const rateLimit = await checkRateLimit({
        key: `contact:${clientIp}`,
        maxRequests: RATE_LIMIT_MAX_REQUESTS,
        windowMs: RATE_LIMIT_WINDOW_MS,
    });
    const rateLimitHeaders = createRateLimitHeaders(rateLimit);
    if (rateLimit.limited) {
        return NextResponse.json(
            { success: false, message: "Too many requests. Please wait a minute and try again." },
            { status: 429, headers: rateLimitHeaders }
        );
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { success: false, message: "Invalid JSON payload." },
            { status: 400 }
        );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return NextResponse.json(
            { success: false, message: "Invalid request body." },
            { status: 400 }
        );
    }

    const record = body as Record<string, unknown>;
    const honeypot = typeof record.website === "string" ? record.website.trim() : "";
    if (honeypot) {
        return NextResponse.json({
            success: true,
            message: "Thank you for your message! We'll get back to you soon.",
        });
    }

    const name = typeof record.name === "string" ? record.name.trim() : "";
    const email = typeof record.email === "string" ? record.email.trim() : "";
    const subject = typeof record.subject === "string" ? record.subject.trim() : "";
    const message = typeof record.message === "string" ? record.message.trim() : "";

    if (!name || !email || !message) {
        return NextResponse.json(
            { success: false, message: "Name, email, and message are required." },
            { status: 400 }
        );
    }

    if (name.length > 120 || email.length > 254 || subject.length > 200 || message.length > 5000) {
        return NextResponse.json(
            { success: false, message: "One or more fields exceed the maximum allowed length." },
            { status: 400 }
        );
    }

    if (/[\r\n]/.test(name) || /[\r\n]/.test(email) || /[\r\n]/.test(subject)) {
        return NextResponse.json(
            { success: false, message: "Invalid characters in header fields." },
            { status: 400 }
        );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return NextResponse.json(
            { success: false, message: "Invalid email address." },
            { status: 400 }
        );
    }

    const turnstileToken =
        typeof record.turnstileToken === "string" ? record.turnstileToken.trim() : "";
    const turnstileCheck = await verifyTurnstileToken({
        token: turnstileToken,
        remoteIp: clientIp,
    });
    if (!turnstileCheck.ok) {
        const status =
            turnstileCheck.reason === "missing-token"
                ? 400
                : turnstileCheck.reason === "provider-error"
                    ? 503
                    : 403;
        return NextResponse.json(
            {
                success: false,
                code: "CAPTCHA_FAILED",
                message: "Please complete the verification check and try again.",
            },
            { status, headers: rateLimitHeaders }
        );
    }

    const contactEmail = process.env.CONTACT_TO_EMAIL || "support@reflextry.com";
    const mailtoSubject = encodeURIComponent(subject || `Contact from ${name}`);
    const mailtoBody = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
    const fallbackMailto = `mailto:${contactEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;

    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
        return NextResponse.json(
            {
                success: false,
                code: "EMAIL_NOT_CONFIGURED",
                fallbackMailto,
                message: `Form email delivery is not configured yet. Please send your message directly to ${contactEmail}.`,
            },
            { status: 503 }
        );
    }

    const fromAddress = process.env.CONTACT_FROM_EMAIL || "Reflextry Contact <onboarding@resend.dev>";
    try {
        const resendRes = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${resendKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                from: fromAddress,
                to: [contactEmail],
                reply_to: email,
                subject: `[Reflextry Contact] ${subject || `Message from ${name}`}`,
                text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject || "(none)"}\n\n${message}`,
            }),
            signal: AbortSignal.timeout(10_000),
        });

        if (!resendRes.ok) {
            return NextResponse.json(
                {
                    success: false,
                    fallbackMailto,
                    message: `Unable to send via mail relay right now. Please email ${contactEmail} directly.`,
                },
                { status: 502 }
            );
        }
    } catch {
        return NextResponse.json(
            {
                success: false,
                fallbackMailto,
                message: `Mail relay timed out. Please email ${contactEmail} directly.`,
            },
            { status: 504 }
        );
    }

    return NextResponse.json({
        success: true,
        message: "Thank you for your message! We'll get back to you soon.",
    });
}
