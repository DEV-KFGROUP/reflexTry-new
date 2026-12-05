import { CORE_TOOL_MAPPING } from "@/config/core-tool-mapping";
import { FLAGSHIP_TOOL_PATHS } from "@/lib/flagship-tools-meta";
import { PUZZLE_TOOL_PATHS } from "@/lib/puzzles/meta";

// Mapping of tool IDs to their page paths
export const TOOL_MAPPING: Record<string, string> = {
    ...CORE_TOOL_MAPPING,

    // Flagship Student & Work Tools + Classics (Wordle, Tetris, Chess)
    ...FLAGSHIP_TOOL_PATHS,

    // Mensa Logic & Word Puzzles (9 Games × 1,200+ Levels)
    ...PUZZLE_TOOL_PATHS,
};

/** Aliases map to the same game; count published paths only. */
export const TOOL_COUNT = new Set(Object.values(TOOL_MAPPING)).size;
