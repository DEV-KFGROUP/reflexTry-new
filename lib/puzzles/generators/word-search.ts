import { createRng, getLevelSeed, shuffleWithRng } from "@/lib/puzzles/core";
import type { Locale } from "@/lib/i18n/config";
import { segmentGraphemes } from "@/lib/typing/native-passages";

export interface WordSearchTheme {
    themeName: string;
    alphabet: string[];
    words: string[];
}

export interface WordPlacement {
    word: string;
    normalizedWord: string;
    cells: [number, number][];
    directionLabel: string;
}

export interface WordSearchPuzzle {
    locale: Locale;
    themeName: string;
    size: number;
    grid: string[][];
    placements: WordPlacement[];
    words: string[];
}

/**
 * Curated original native-vocabulary themes for supported languages.
 * Each word is clean uppercase/canonical script with >=3 grapheme clusters.
 */
export const NATIVE_WORD_SEARCH_THEMES: Record<Locale, WordSearchTheme[]> = {
    en: [
        {
            themeName: "Weather & Sky",
            alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),
            words: ["CLOUD", "RAIN", "STORM", "WIND", "FROST", "SUNNY"],
        },
        {
            themeName: "Study Desk",
            alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),
            words: ["BOOK", "PAPER", "PENCIL", "DESK", "CLOCK", "CHART"],
        },
    ],
    es: [
        {
            themeName: "Naturaleza",
            alphabet: "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split(""),
            words: ["NUBE", "VIENTO", "LLUVIA", "BOSQUE", "MONTE", "PLAYA"],
        },
        {
            themeName: "Estudio",
            alphabet: "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split(""),
            words: ["LIBRO", "PAPEL", "RELOJ", "MAPA", "MESA", "NOTA"],
        },
    ],
    pt: [
        {
            themeName: "Natureza",
            alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZÇÁÉÓ".split(""),
            words: ["NUVEM", "VENTO", "CHUVA", "PRAIA", "MONTE", "TERRA"],
        },
    ],
    de: [
        {
            themeName: "Wetter & Natur",
            alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ".split(""),
            words: ["WOLKE", "REGEN", "WIND", "STERN", "BAUM", "WALD"],
        },
    ],
    fr: [
        {
            themeName: "Nature",
            alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZÉÈÊ".split(""),
            words: ["NUAGE", "PLUIE", "VENT", "FORÊT", "MER", "SOLEIL"],
        },
    ],
    ja: [
        {
            themeName: "自然・天気",
            alphabet: "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろ".split(""),
            words: ["そら", "くも", "かぜ", "あめ", "もり", "うみ"],
        },
    ],
    ko: [
        {
            themeName: "자연과 날씨",
            alphabet: "가나다라마바사아자차카타파하구름바람바다하늘별빛숲속산".split(""),
            words: ["하늘", "구름", "바람", "바다", "별빛", "산들"],
        },
    ],
    ru: [
        {
            themeName: "Природа",
            alphabet: "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЭЮЯ".split(""),
            words: ["ОБЛАКО", "ВЕТЕР", "ДОЖДЬ", "МОРЕ", "ГОРА", "ЗВЕЗДА"],
        },
    ],
    it: [
        {
            themeName: "Natura",
            alphabet: "ABCDEFGHILMNOPQRSTUVZ".split(""),
            words: ["NUVOLA", "VENTO", "PIOGGIA", "MARE", "MONTE", "STELLA"],
        },
    ],
    pl: [
        {
            themeName: "Przyroda",
            alphabet: "AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ".split(""),
            words: ["CHMURA", "WIATR", "DESZCZ", "MORZE", "GÓRA", "LAS"],
        },
    ],
    tr: [
        {
            themeName: "Doğa",
            alphabet: "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ".split(""),
            words: ["BULUT", "RÜZGAR", "YAĞMUR", "DENİZ", "ORMAN", "YILDIZ"],
        },
    ],
    id: [
        {
            themeName: "Alam",
            alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),
            words: ["AWAN", "ANGIN", "HUJAN", "LAUT", "GUNUNG", "BINTANG"],
        },
    ],
    vi: [
        {
            themeName: "Thiên nhiên",
            alphabet: "ABCDEGHIKLMNOPQRSTUVXYĂÂÊÔƠƯĐ".split(""),
            words: ["MÂY", "GIÓ", "MƯA", "BIỂN", "RỪNG", "SAO"],
        },
    ],
    "zh-CN": [
        {
            themeName: "自然风景",
            alphabet: "山河湖海风云雨雪日月星光森林草木花田春风".split(""),
            words: ["蓝天", "白云", "清风", "细雨", "高山", "大海"],
        },
    ],
    "zh-TW": [
        {
            themeName: "自然風景",
            alphabet: "山河湖海風雲雨雪日月星光森林草木花田春風".split(""),
            words: ["藍天", "白雲", "清風", "細雨", "高山", "大海"],
        },
    ],
    nl: [
        {
            themeName: "Natuur",
            alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),
            words: ["WOLK", "WIND", "REGEN", "ZEE", "BERG", "BOS"],
        },
    ],
};

const DIRECTIONS: { dr: number; dc: number; label: string }[] = [
    { dr: 0, dc: 1, label: "Right" },
    { dr: 1, dc: 0, label: "Down" },
    { dr: 1, dc: 1, label: "Down-Right" },
    { dr: 0, dc: -1, label: "Left" },
    { dr: -1, dc: 0, label: "Up" },
    { dr: 1, dc: -1, label: "Down-Left" },
];

export function generateWordSearchPuzzle(
    locale: Locale,
    level: number,
    isDaily: boolean
): WordSearchPuzzle {
    const themes = NATIVE_WORD_SEARCH_THEMES[locale] || NATIVE_WORD_SEARCH_THEMES.en;
    const seed = getLevelSeed(`word-search:${locale}`, level, isDaily);
    const rng = createRng(seed);

    const theme = themes[(isDaily ? 0 : level - 1) % themes.length];
    const size = 8;
    const grid: (string | null)[][] = Array.from({ length: size }, () =>
        new Array<string | null>(size).fill(null)
    );

    const placements: WordPlacement[] = [];
    const targetWords = shuffleWithRng(theme.words, rng);

    for (const rawWord of targetWords) {
        const tokens = segmentGraphemes(rawWord, locale);
        if (tokens.length === 0 || tokens.length > size) continue;

        let placed = false;
        const dirs = shuffleWithRng(DIRECTIONS, rng);
        const rows = shuffleWithRng(
            Array.from({ length: size }, (_, i) => i),
            rng
        );
        const cols = shuffleWithRng(
            Array.from({ length: size }, (_, i) => i),
            rng
        );

        for (const dir of dirs) {
            for (const r0 of rows) {
                for (const c0 of cols) {
                    const endR = r0 + dir.dr * (tokens.length - 1);
                    const endC = c0 + dir.dc * (tokens.length - 1);
                    if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;

                    let fits = true;
                    const coords: [number, number][] = [];
                    for (let k = 0; k < tokens.length; k++) {
                        const r = r0 + dir.dr * k;
                        const c = c0 + dir.dc * k;
                        const existing = grid[r][c];
                        if (existing !== null && existing !== tokens[k]) {
                            fits = false;
                            break;
                        }
                        coords.push([r, c]);
                    }

                    if (fits) {
                        for (let k = 0; k < tokens.length; k++) {
                            const [r, c] = coords[k];
                            grid[r][c] = tokens[k];
                        }
                        placements.push({
                            word: rawWord,
                            normalizedWord: tokens.join(""),
                            cells: coords,
                            directionLabel: dir.label,
                        });
                        placed = true;
                        break;
                    }
                }
                if (placed) break;
            }
            if (placed) break;
        }
    }

    const filledGrid: string[][] = grid.map((row) =>
        row.map(
            (cell) =>
                cell ?? theme.alphabet[Math.floor(rng() * theme.alphabet.length)]
        )
    );

    return {
        locale,
        themeName: theme.themeName,
        size,
        grid: filledGrid,
        placements,
        words: placements.map((p) => p.word),
    };
}

export function getStraightPathCells(
    start: [number, number],
    end: [number, number]
): [number, number][] | null {
    const dr = end[0] - start[0];
    const dc = end[1] - start[1];
    if (dr === 0 && dc === 0) return [start];

    const absR = Math.abs(dr);
    const absC = Math.abs(dc);
    if (dr !== 0 && dc !== 0 && absR !== absC) return null;

    const steps = Math.max(absR, absC);
    const stepR = dr === 0 ? 0 : dr / steps;
    const stepC = dc === 0 ? 0 : dc / steps;

    const cells: [number, number][] = [];
    for (let i = 0; i <= steps; i++) {
        cells.push([start[0] + stepR * i, start[1] + stepC * i]);
    }
    return cells;
}

export function evaluateWordSearchSelection(
    puzzle: WordSearchPuzzle,
    start: [number, number],
    end: [number, number]
): WordPlacement | null {
    const path = getStraightPathCells(start, end);
    if (!path || path.length < 2) return null;
    const forward = path.map(([r, c]) => puzzle.grid[r]?.[c] ?? "").join("");
    const backward = [...path]
        .reverse()
        .map(([r, c]) => puzzle.grid[r]?.[c] ?? "")
        .join("");

    return (
        puzzle.placements.find(
            (p) => p.normalizedWord === forward || p.normalizedWord === backward
        ) ?? null
    );
}
