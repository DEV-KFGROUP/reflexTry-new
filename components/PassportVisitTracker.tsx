"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { recordPassportToolVisit } from "@/lib/engagement/daily-passport";

/**
 * Lightweight client listener that records visited tool routes into local storage
 * so the Daily Training Passport accurately reflects explored tools and return streaks.
 */
export function PassportVisitTracker() {
    const pathname = usePathname();

    useEffect(() => {
        if (!pathname) return;
        recordPassportToolVisit(pathname);
    }, [pathname]);

    return null;
}
