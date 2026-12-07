"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PREFERENCES_EVENT, readConsent, saveConsent, type CookieConsent } from "@/lib/cookie-consent";

export function CookieBanner() {
    // Render a compact notice in the initial HTML; never introduce a delayed large paint.
    const [visible, setVisible] = useState(true);
    const [customize, setCustomize] = useState(false);
    const [choices, setChoices] = useState<CookieConsent>({ analytics: false, advertising: false });

    useEffect(() => {
        const saved = readConsent();
        if (saved) {
            setChoices(saved);
            setVisible(false);
        }
        const open = () => {
            setVisible(true);
            setCustomize(true);
        };
        window.addEventListener(PREFERENCES_EVENT, open);
        return () => window.removeEventListener(PREFERENCES_EVENT, open);
    }, []);

    function save(value: CookieConsent) {
        try {
            saveConsent(value);
        } catch {
            // Keep dismissal working even when browser storage is restricted in embedded previews
        }
        setChoices(value);
        setVisible(false);
        setCustomize(false);
    }

    if (!visible) return null;

    const secondaryButton =
        "cursor-pointer inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg border border-[#D8D4C9] bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#3F3E39] hover:bg-[#FAF9F6] hover:text-[#161614] hover:border-[#161614] transition-colors whitespace-nowrap touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] focus-visible:ring-offset-2";
    const primaryButton =
        "cursor-pointer inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg border border-[#161614] bg-[#161614] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#FAF9F6] hover:bg-[#2C2B27] hover:border-[#2C2B27] transition-colors whitespace-nowrap touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] focus-visible:ring-offset-2";

    return (
        <aside
            aria-label="Cookie preferences"
            className="fixed bottom-0 inset-x-0 z-[60] border-t border-[#E6E3DB] bg-[#FAF9F6]/96 backdrop-blur-md px-3 sm:px-4 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] text-[#161614] shadow-md"
        >
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-3">
                <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
                    <p className="text-xs sm:text-sm text-[#57554E] leading-snug truncate sm:whitespace-normal">
                        <span className="sm:hidden">Allow optional analytics &amp; ad cookies?</span>
                        <span className="hidden sm:inline">
                            Choose whether to allow optional analytics and advertising cookies.
                        </span>
                    </p>
                    <Link
                        href="/cookies"
                        className="inline-flex items-center min-h-[44px] -my-1.5 sm:my-0 sm:min-h-[36px] px-1.5 text-xs sm:text-sm font-medium underline underline-offset-2 text-[#1E40AF] hover:text-[#161614] whitespace-nowrap shrink-0 touch-manipulation"
                    >
                        Cookie policy
                    </Link>
                </div>
                <div className="grid grid-cols-3 sm:flex sm:items-center gap-1.5 sm:gap-2 shrink-0">
                    <button
                        type="button"
                        className={secondaryButton}
                        onClick={() => save({ analytics: false, advertising: false })}
                    >
                        <span className="sm:hidden">Reject</span>
                        <span className="hidden sm:inline">Reject optional</span>
                    </button>
                    <button
                        type="button"
                        className={secondaryButton}
                        aria-expanded={customize}
                        onClick={() => setCustomize((prev) => !prev)}
                    >
                        <span className="sm:hidden">Options</span>
                        <span className="hidden sm:inline">Customize</span>
                    </button>
                    <button
                        type="button"
                        className={primaryButton}
                        onClick={() => save({ analytics: true, advertising: true })}
                    >
                        <span className="sm:hidden">Accept</span>
                        <span className="hidden sm:inline">Accept all</span>
                    </button>
                </div>
            </div>
            {customize && (
                <fieldset className="max-w-7xl mx-auto mt-2.5 border-t border-[#E6E3DB] pt-2.5 flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-[#3F3E39]">
                    <legend className="sr-only">Optional cookies</legend>
                    <span className="text-[#78756C]">Essential storage is always on.</span>
                    <label className="inline-flex items-center gap-2 min-h-[44px] px-1 cursor-pointer select-none touch-manipulation">
                        <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-[#D8D4C9] accent-[#161614] cursor-pointer"
                            checked={choices.analytics}
                            onChange={(e) => setChoices({ ...choices, analytics: e.target.checked })}
                        />
                        <span>Analytics</span>
                    </label>
                    <label className="inline-flex items-center gap-2 min-h-[44px] px-1 cursor-pointer select-none touch-manipulation">
                        <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-[#D8D4C9] accent-[#161614] cursor-pointer"
                            checked={choices.advertising}
                            onChange={(e) => setChoices({ ...choices, advertising: e.target.checked })}
                        />
                        <span>Advertising</span>
                    </label>
                    <button
                        type="button"
                        className={primaryButton}
                        onClick={() => save(choices)}
                    >
                        Save preferences
                    </button>
                </fieldset>
            )}
        </aside>
    );
}
