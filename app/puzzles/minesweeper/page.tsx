import type { Metadata } from "next";
import { headers } from "next/headers";
import { buildPuzzleMetadata } from "@/lib/puzzles/meta";
import { PuzzlePageFrame } from "@/components/puzzles/PuzzlePageFrame";
import MinesweeperGame from "@/components/puzzles/games/MinesweeperGame";

export async function generateMetadata(): Promise<Metadata> {
    const h = await headers();
    const locale = h.get("x-locale") || "en";
    return buildPuzzleMetadata("minesweeper", locale);
}

export default async function MinesweeperPuzzlePage() {
    const h = await headers();
    const locale = h.get("x-locale") || "en";
    return (
        <PuzzlePageFrame id="minesweeper" locale={locale}>
            <MinesweeperGame />
        </PuzzlePageFrame>
    );
}
