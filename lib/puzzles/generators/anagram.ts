import { createRng, getLevelSeed, shuffleWithRng } from "@/lib/puzzles/core";
import type { Locale } from "@/lib/i18n/config";
import { segmentGraphemes } from "@/lib/typing/native-passages";

export interface AnagramWordEntry {
    word: string;
    clue: string;
}

export interface AnagramPuzzle {
    locale: Locale;
    word: string;
    clue: string;
    scrambledTokens: string[];
    acceptedWords: string[];
}

export const ANAGRAM_BANK: Record<Locale, AnagramWordEntry[]> = {
    en: [
        { word: "LISTEN", clue: "Pay close attention with your ears" },
        { word: "SILENT", clue: "Completely quiet without sound" },
        { word: "EARTH", clue: "Our home planet" },
        { word: "HEART", clue: "Organ that pumps blood" },
        { word: "STONE", clue: "Small piece of rock" },
        { word: "NOTES", clue: "Short written reminders or musical tones" },
        { word: "GARDEN", clue: "Outdoor space where flowers grow" },
        { word: "PLANET", clue: "World orbiting a star" },
    ],
    es: [
        { word: "AMOR", clue: "Sentimiento profundo de afecto" },
        { word: "ROMA", clue: "Capital de Italia" },
        { word: "RUTA", clue: "Camino seguido para viajar" },
        { word: "NUBE", clue: "Masa visible de vapor en el cielo" },
        { word: "LIBRO", clue: "Obra impresa de lectura" },
        { word: "TIEMPO", clue: "Magnitud medida con el reloj" },
    ],
    pt: [
        { word: "AMOR", clue: "Sentimento de carinho" },
        { word: "ROMA", clue: "Cidade italiana" },
        { word: "NUVEM", clue: "Formação branca no céu" },
        { word: "CHUVA", clue: "Água que cai das nuvens" },
        { word: "LIVRO", clue: "Conjunto de páginas para ler" },
    ],
    de: [
        { word: "REGEN", clue: "Wasser vom Himmel" },
        { word: "LEBEN", clue: "Dasein eines Menschen" },
        { word: "NEBEL", clue: "Dichte Wolke am Boden" },
        { word: "STERN", clue: "Leuchtender Himmelskörper" },
        { word: "KARTE", clue: "Übersicht über Wege und Orte" },
    ],
    fr: [
        { word: "AIMER", clue: "Éprouver de l'affection" },
        { word: "MARIE", clue: "Prénom courant" },
        { word: "NUAGE", clue: "Amas visible dans le ciel" },
        { word: "LIVRE", clue: "Ouvrage composé de pages" },
        { word: "TERRE", clue: "Notre planète" },
    ],
    ja: [
        { word: "さくら", clue: "春に咲くピンクの花" },
        { word: "そら", clue: "頭上に広がる青い空間" },
        { word: "うみ", clue: "広い塩水の場所" },
        { word: "かぜ", clue: "空気の流れ" },
    ],
    ko: [
        { word: "하늘", clue: "구름이 떠 있는 높은 곳" },
        { word: "바다", clue: "넓고 푸른 물결" },
        { word: "바람", clue: "불고 지나가는 공기" },
        { word: "별빛", clue: "밤하늘의 반짝임" },
    ],
    ru: [
        { word: "СОРТА", clue: "Разновидности растений" },
        { word: "РОСТ", clue: "Увеличение размера или высоты" },
        { word: "МОРЕ", clue: "Большой солёный водоём" },
        { word: "КНИГА", clue: "Печатное издание для чтения" },
    ],
    it: [
        { word: "AMORE", clue: "Forte sentimento di affetto" },
        { word: "ROMA", clue: "Capitale italiana" },
        { word: "VENTO", clue: "Aria in movimento" },
        { word: "STELLA", clue: "Corpo celeste luminoso" },
    ],
    pl: [
        { word: "KARTA", clue: "Kartka lub dokument" },
        { word: "CHMURA", clue: "Widoczna para na niebie" },
        { word: "DESZCZ", clue: "Krople spadające z nieba" },
        { word: "MORZE", clue: "Wielki słony akwen" },
    ],
    tr: [
        { word: "BULUT", clue: "Gökyüzündeki su buharı kütlesi" },
        { word: "DENİZ", clue: "Büyük tuzlu su kütlesi" },
        { word: "YILDIZ", clue: "Gece gökyüzünde parlayan gök cismi" },
        { word: "KİTAP", clue: "Okumak için yazılmış eser" },
    ],
    id: [
        { word: "AWAN", clue: "Kumpulan uap air di langit" },
        { word: "HUJAN", clue: "Titik air yang turun dari langit" },
        { word: "BUKU", clue: "Kumpulan halaman bacaan" },
        { word: "LAUT", clue: "Perairan asin yang luas" },
    ],
    vi: [
        { word: "MÂY", clue: "Hơi nước tụ lại trên bầu trời" },
        { word: "BIỂN", clue: "Vùng nước mặn rộng lớn" },
        { word: "SÁCH", clue: "Tài liệu có nhiều trang để đọc" },
        { word: "RỪNG", clue: "Khu vực có nhiều cây cối rậm rạp" },
    ],
    "zh-CN": [
        { word: "蓝天", clue: "晴朗时头顶的颜色" },
        { word: "白云", clue: "飘在天上的白色云朵" },
        { word: "大海", clue: "宽广的咸水区域" },
        { word: "高山", clue: "地势很高的山峰" },
    ],
    "zh-TW": [
        { word: "藍天", clue: "晴朗時頭頂的天空" },
        { word: "白雲", clue: "飄在天上的白色雲朵" },
        { word: "大海", clue: "寬廣的鹹水區域" },
        { word: "高山", clue: "地勢很高的山峰" },
    ],
    nl: [
        { word: "REGEN", clue: "Waterdruppels uit de lucht" },
        { word: "WOLK", clue: "Zichtbare waterdamp in de lucht" },
        { word: "BOEK", clue: "Gebonden bladzijden om te lezen" },
        { word: "STER", clue: "Lichtpunt aan de nachthemel" },
    ],
};

function graphemeSignature(word: string, locale: Locale): string {
    return segmentGraphemes(word.toLocaleUpperCase(locale), locale).sort().join("|");
}

export function isValidAnagramAnswer(
    candidate: string,
    puzzle: AnagramPuzzle
): boolean {
    const clean = candidate.trim().normalize("NFC").toLocaleUpperCase(puzzle.locale);
    return puzzle.acceptedWords.some(
        (w) => w.normalize("NFC").toLocaleUpperCase(puzzle.locale) === clean
    );
}

export function generateAnagramPuzzle(
    locale: Locale,
    level: number,
    isDaily: boolean
): AnagramPuzzle {
    const bank = ANAGRAM_BANK[locale] || ANAGRAM_BANK.en;
    const seed = getLevelSeed(`anagram:${locale}`, level, isDaily);
    const rng = createRng(seed);

    const entry = bank[(isDaily ? 0 : level - 1) % bank.length];
    const targetSig = graphemeSignature(entry.word, locale);
    const acceptedWords = Array.from(
        new Set(
            bank
                .filter((item) => graphemeSignature(item.word, locale) === targetSig)
                .map((item) => item.word)
        )
    );

    const tokens = segmentGraphemes(entry.word, locale);
    let scrambled = shuffleWithRng(tokens, rng);
    if (tokens.length >= 2) {
        for (let tries = 0; tries < 8; tries++) {
            const joined = scrambled.join("").toLocaleUpperCase(locale);
            const matchesAny = acceptedWords.some(
                (w) => w.toLocaleUpperCase(locale) === joined
            );
            if (!matchesAny) break;
            scrambled = shuffleWithRng(tokens, rng);
        }
    }

    return {
        locale,
        word: entry.word,
        clue: entry.clue,
        scrambledTokens: scrambled,
        acceptedWords,
    };
}
