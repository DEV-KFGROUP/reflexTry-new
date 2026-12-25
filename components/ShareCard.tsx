"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy, Share2, Sparkles } from "lucide-react";
import { useTranslation } from "@/lib/i18n/context";
import { getBaseUrl } from "@/lib/base-url";

export interface ShareCardMetric {
    label: string;
    value: string;
}

export interface ShareCardProps {
    title: string;
    modeLabel: string;
    dateOrLevelLabel: string;
    metrics: ShareCardMetric[];
    path: string;
    verified?: boolean;
    customPreviewText?: string;
    className?: string;
}

/**
 * Generates a strict spoiler-free summary text containing only public challenge
 * metadata, mode, elapsed metrics, and a canonical path (never private IDs or answers).
 */
export function buildSpoilerFreeShareText({
    title,
    modeLabel,
    dateOrLevelLabel,
    metrics,
    path,
    origin,
}: {
    title: string;
    modeLabel: string;
    dateOrLevelLabel: string;
    metrics: ShareCardMetric[];
    path: string;
    origin?: string;
}): string {
    const base = (origin || getBaseUrl()).replace(/\/+$/, "");
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const metricLine = metrics.map((m) => `${m.label}: ${m.value}`).join(" · ");
    return [
        `Reflextry — ${title} (${modeLabel} · ${dateOrLevelLabel})`,
        metricLine,
        `${base}${cleanPath}`,
    ]
        .filter(Boolean)
        .join("\n");
}

export function ShareCard({
    title,
    modeLabel,
    dateOrLevelLabel,
    metrics,
    path,
    verified = true,
    customPreviewText,
    className = "",
}: ShareCardProps) {
    const { t } = useTranslation();
    const [copied, setCopied] = useState(false);
    const [clipboardError, setClipboardError] = useState(false);

    const previewText = useMemo(
        () =>
            customPreviewText ||
            buildSpoilerFreeShareText({
                title,
                modeLabel,
                dateOrLevelLabel,
                metrics,
                path,
            }),
        [customPreviewText, title, modeLabel, dateOrLevelLabel, metrics, path]
    );

    if (!verified) {
        return null;
    }

    const handleCopy = async () => {
        setClipboardError(false);
        try {
            if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(previewText);
                setCopied(true);
                setTimeout(() => setCopied(false), 2200);
                return;
            }
            setClipboardError(true);
        } catch {
            setClipboardError(true);
        }
    };

    const handleNativeShare = async () => {
        if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
            try {
                await navigator.share({
                    title: `${title} | Reflextry`,
                    text: previewText,
                });
                return;
            } catch {
                // Fall back to clipboard copy on cancel/unsupported
            }
        }
        await handleCopy();
    };

    return (
        <div
            className={`rounded-2xl border border-[#D8D4C9] bg-white dark:bg-[#151D30] dark:border-[#34435D] p-4 sm:p-5 space-y-3 shadow-xs ${className}`}
            aria-label={t("ui.spoilerFreeNotice", "Spoiler-free summary ready to share.")}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F1EB] dark:bg-[#0B1020] px-2.5 py-1 text-[11px] font-mono font-semibold text-[#161614] dark:text-[#F4F7FB]">
                        <Sparkles className="w-3 h-3 text-[#1E40AF] dark:text-[#C5F536]" aria-hidden="true" />
                        <span>{title}</span>
                    </span>
                    <span className="text-xs font-mono text-[#57554E] dark:text-[#AAB7CD]">
                        {modeLabel} · {dateOrLevelLabel}
                    </span>
                </div>
                <span className="text-[11px] font-mono text-[#57554E] dark:text-[#AAB7CD]">
                    {t("ui.spoilerFreeNotice", "Spoiler-free summary ready to share.")}
                </span>
            </div>

            <div className="flex flex-wrap gap-2">
                {metrics.map((metric) => (
                    <div
                        key={metric.label}
                        className="rounded-lg border border-[#E6E3DB] dark:border-[#34435D] bg-[#FAF9F6] dark:bg-[#0B1020] px-3 py-1.5 text-xs"
                    >
                        <span className="text-[#57554E] dark:text-[#AAB7CD] mr-1.5">
                            {metric.label}:
                        </span>
                        <span className="font-mono font-semibold text-[#161614] dark:text-[#F4F7FB] tabular-nums">
                            {metric.value}
                        </span>
                    </div>
                ))}
            </div>

            <pre className="rounded-xl border border-[#E6E3DB] dark:border-[#34435D] bg-[#FAF9F6] dark:bg-[#0B1020] p-3 text-xs font-mono text-[#161614] dark:text-[#F4F7FB] whitespace-pre-wrap break-words select-all">
                {previewText}
            </pre>

            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#161614] dark:bg-[#C5F536] text-white dark:text-[#1C2610] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                    {copied ? (
                        <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t("ui.copied", "Copied")}</span>
                        </>
                    ) : (
                        <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t("ui.copyResult", "Copy result")}</span>
                        </>
                    )}
                </button>

                <button
                    type="button"
                    onClick={handleNativeShare}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#34435D] bg-white dark:bg-[#151D30] text-[#121A2B] dark:text-[#F4F7FB] text-xs font-semibold hover:bg-[#FAF9F6] transition-colors cursor-pointer"
                >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t("ui.share", "Share")}</span>
                </button>
            </div>

            {clipboardError && (
                <p role="status" className="text-xs text-[#B42318] dark:text-[#FF8A91]">
                    {t(
                        "ui.clipboardFallback",
                        "Clipboard access was blocked. Copy the preview text above manually."
                    )}
                </p>
            )}
        </div>
    );
}
