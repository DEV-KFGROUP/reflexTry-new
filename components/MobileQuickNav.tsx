"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/lib/i18n/context";
import { TOOL_COUNT } from "@/config/tool-mapping";

const MOBILE_PRIMARY_LINKS = [
    { label: "Puzzles", href: "/puzzles" },
    { label: "Benchmarks", href: "/reflex" },
    { label: "Memory", href: "/memory" },
    { label: "Classics", href: "/classics" },
    { label: "Study & Labs", href: "/productivity" },
    { label: "Blog", href: "/blog" },
    { label: `All ${TOOL_COUNT} Tools`, href: "/tools" },
] as const;

/**
 * In-flow mobile quick-navigation bar visible below <lg (1024px).
 * Ensures 100% Mobile-First Indexing link parity for Googlebot Smartphone
 * without requiring a hamburger-menu click and without increasing fixed header height.
 */
export function MobileQuickNav() {
    const pathname = usePathname();
    const { getLocalizedHref } = useTranslation();

    const isActive = (href: string) => {
        const localized = getLocalizedHref(href);
        if (!pathname) return false;
        return pathname === localized || pathname.startsWith(`${localized}/`);
    };

    return (
        <nav
            aria-label="Mobile quick navigation"
            data-testid="mobile-crawler-nav"
            className="lg:hidden w-full border-b border-[#E6E3DB] bg-white/95"
        >
            <div className="max-w-7xl mx-auto px-3 sm:px-6 overflow-x-auto no-scrollbar">
                <ul className="flex items-center gap-1.5 py-1.5 w-max min-w-full">
                    {MOBILE_PRIMARY_LINKS.map((item) => {
                        const active = isActive(item.href);
                        return (
                            <li key={item.href} className="shrink-0">
                                <Link
                                    href={getLocalizedHref(item.href)}
                                    prefetch={false}
                                    aria-current={active ? "page" : undefined}
                                    className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] ${
                                        active
                                            ? "bg-[#161614] text-[#FAF9F6]"
                                            : "bg-[#FAF9F6] text-[#3F3E39] border border-[#E6E3DB] hover:border-[#161614] hover:text-[#161614]"
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </nav>
    );
}
