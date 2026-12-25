import type { Locale } from "@/lib/i18n/config";

export interface TypingLocaleCorpus {
    locale: Locale;
    label: string;
    usesCpmPrimary: boolean;
    imeNote?: string;
    prose: string[];
    quotes: string[];
}

export const TYPING_LOCALES: Record<Locale, TypingLocaleCorpus> = {
    en: {
        locale: "en",
        label: "English",
        usesCpmPrimary: false,
        prose: [
            "the quick brown fox jumps over the lazy dog with steady rhythm and clear eyes",
            "Typing cleanly matters more than rushing through a sentence with repeated corrections.",
            "Steady hand posture, calm focus, and regular short practice rounds help build consistent keyboard accuracy over time.",
        ],
        quotes: [
            "Simplicity is about subtracting the obvious and adding the meaningful.",
            "Clarity of thought shows up first in clarity of pace. Slow down enough to stay accurate.",
        ],
    },
    es: {
        locale: "es",
        label: "Español",
        usesCpmPrimary: false,
        prose: [
            "¿Cómo estás hoy? Practicar tildes y signos de puntuación ayuda a escribir con claridad y precisión.",
            "La velocidad al escribir mejora cuando reduces los errores desde el principio en lugar de corregir después.",
            "Mantén un ritmo constante sobre el teclado y revisa en qué combinaciones de letras sueles dudar más.",
        ],
        quotes: [
            "Un ritmo constante vale más que una ráfaga rápida llena de correcciones.",
        ],
    },
    pt: {
        locale: "pt",
        label: "Português (BR)",
        usesCpmPrimary: false,
        prose: [
            "A precisão na digitação vem antes da velocidade. Observe acentos como ã, é, ç e pontuação natural.",
            "Sessões curtas com textos no seu idioma ajudam a perceber em quais teclas você perde mais tempo.",
        ],
        quotes: [
            "Constância e atenção aos detalhes tornam a escrita mais fluida no dia a dia.",
        ],
    },
    de: {
        locale: "de",
        label: "Deutsch",
        usesCpmPrimary: false,
        prose: [
            "Übung macht den Unterschied: Umlaute wie ä, ö, ü und ß gehören zu flüssigen deutschen Texten dazu.",
            "Ein ruhiges, gleichmäßiges Tippgefühl verhindert unnötige Tippfehler bei langen zusammengesetzten Wörtern.",
        ],
        quotes: [
            "Genauigkeit vor Tempo spart am Ende jede zweite Korrektur.",
        ],
    },
    fr: {
        locale: "fr",
        label: "Français",
        usesCpmPrimary: false,
        prose: [
            "Écrire sans fautes demande de maîtriser les accents et la ponctuation française avec un rythme régulier.",
            "Prenez le temps d'observer quelles touches ralentissent votre frappe avant d'accélérer sur des phrases complètes.",
        ],
        quotes: [
            "La régularité du geste compte plus qu'un sprint désordonné.",
        ],
    },
    ja: {
        locale: "ja",
        label: "日本語",
        usesCpmPrimary: true,
        imeNote: "日本語IMEで変換を確定した文字が計測対象になります。",
        prose: [
            "正確なタイピングは速さより大切です。かな漢字変換を落ち着いて確定しながら入力しましょう。",
            "毎日の短い練習で、よく使う言葉の変換とリズムを無理なく身につけることができます。",
        ],
        quotes: [
            "急がず正確に入力する習慣が、安定した速度につながります。",
        ],
    },
    ko: {
        locale: "ko",
        label: "한국어",
        usesCpmPrimary: true,
        imeNote: "조합 중인 글자가 아닌 확정된 음절을 기준으로 정확도와 속도를 계산합니다.",
        prose: [
            "빠르게 치는 것보다 오타 없이 차분하게 입력하는 습관이 긴 문장에서 더 좋은 결과를 만듭니다.",
            "모국어 문장으로 연습하면 받침과 문장 부호를 자연스럽게 익힐 수 있습니다.",
        ],
        quotes: [
            "정확한 리듬을 유지하면 속도는 자연스럽게 따라옵니다.",
        ],
    },
    ru: {
        locale: "ru",
        label: "Русский",
        usesCpmPrimary: false,
        prose: [
            "Ровный темп печати помогает реже ошибаться и не тратить время на постоянное исправление слов.",
            "Тренируйтесь на текстах со знаками препинания и буквами ё, й, щ для уверенного набора.",
        ],
        quotes: [
            "Точность важнее спешки: чистый набор экономит больше секунд.",
        ],
    },
    it: {
        locale: "it",
        label: "Italiano",
        usesCpmPrimary: false,
        prose: [
            "Allenarsi con testi in italiano permette di gestire accenti e punteggiatura con naturalezza e precisione.",
            "Un ritmo regolare sulle dita riduce gli errori più di quanto sembri a prima vista.",
        ],
        quotes: [
            "La precisione costruisce una velocità duratura.",
        ],
    },
    pl: {
        locale: "pl",
        label: "Polski",
        usesCpmPrimary: false,
        prose: [
            "Pisanie po polsku wymaga sprawnego używania znaków takich jak ą, ć, ę, ł, ń, ó, ś, ź oraz ż.",
            "Spokojne tempo bez zbędnych poprawek daje lepszy wynik niż chaotyczny pośpiech.",
        ],
        quotes: [
            "Dokładność na klawiaturze oszczędza więcej czasu niż szybkie cofanie błędów.",
        ],
    },
    tr: {
        locale: "tr",
        label: "Türkçe",
        usesCpmPrimary: false,
        prose: [
            "Türkçe yazarken ı, i, ö, ü, ş, ç ve ğ harflerine özen göstermek doğruluğu hızla artırır.",
            "Kısa ve düzenli alıştırmalar klavye hakimiyetini geliştirmenin en sade yoludur.",
        ],
        quotes: [
            "Doğru ritim yakalandığında hız kendiliğinden gelir.",
        ],
    },
    id: {
        locale: "id",
        label: "Bahasa Indonesia",
        usesCpmPrimary: false,
        prose: [
            "Mengetik dengan tenang dan tepat membantu mengurangi kesalahan berulang pada kalimat panjang.",
            "Latihan singkat setiap hari dengan teks berbahasa Indonesia membuat ritme jari lebih konsisten.",
        ],
        quotes: [
            "Ketepatan lebih berharga daripada kecepatan yang penuh kesalahan.",
        ],
    },
    vi: {
        locale: "vi",
        label: "Tiếng Việt",
        usesCpmPrimary: false,
        imeNote: "Chế độ gõ dấu tiếng Việt chỉ tính khi ký tự đã hoàn tất tổ hợp.",
        prose: [
            "Luyện gõ tiếng Việt giúp bạn giữ nhịp gõ dấu thanh chính xác mà không làm gián đoạn câu văn.",
            "Chú ý độ chính xác trước khi tăng tốc sẽ giúp kết quả ổn định hơn qua từng lượt.",
        ],
        quotes: [
            "Nhịp gõ đều đặn luôn hiệu quả hơn vội vàng sửa lỗi.",
        ],
    },
    "zh-CN": {
        locale: "zh-CN",
        label: "简体中文",
        usesCpmPrimary: true,
        imeNote: "使用中文输入法上屏确认后的汉字将计入字符速度与准确率。",
        prose: [
            "打字练习最重要的是保持稳定节奏与高准确率，而不是急于盲目加速。",
            "用母语段落和常见标点进行短时练习，更容易发现自己容易输错的词组。",
        ],
        quotes: [
            "先求准确，再求速度，输入才会越来越顺畅。",
        ],
    },
    "zh-TW": {
        locale: "zh-TW",
        label: "繁體中文",
        usesCpmPrimary: true,
        imeNote: "使用中文輸入法完成選字並送出後，系統才會計算字數與準確率。",
        prose: [
            "練習打字時，維持穩定節奏與高準確率比一味追求快速更重要。",
            "透過熟悉的繁體中文句子與標點符號練習，能更清楚看出容易打錯的地方。",
        ],
        quotes: [
            "先把字打對，速度自然會跟著穩定提升。",
        ],
    },
    nl: {
        locale: "nl",
        label: "Nederlands",
        usesCpmPrimary: false,
        prose: [
            "Nauwkeurig typen bespaart meer tijd dan zo snel mogelijk typen met veel herstelwerk achteraf.",
            "Oefen regelmatig met Nederlandse zinnen, hoofdletters en leestekens voor een vast ritme.",
        ],
        quotes: [
            "Een rustig en vast typtempo leidt vanzelf tot hogere precisie.",
        ],
    },
};

export function segmentGraphemes(text: string, locale = "en"): string[] {
    if (!text) return [];
    const normalized = text.normalize("NFC");
    if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
        const segmenter = new Intl.Segmenter(locale, { granularity: "grapheme" });
        return Array.from(segmenter.segment(normalized), (s) => s.segment);
    }
    return Array.from(normalized);
}

export interface TypingMetrics {
    correctGraphemes: number;
    attemptedGraphemes: number;
    errors: number;
    accuracy: number;
    wpm: number;
    rawWpm: number;
    cpm: number;
    rawCpm: number;
}

export function computeTypingMetrics({
    target,
    typed,
    elapsedMs,
    locale = "en",
}: {
    target: string;
    typed: string;
    elapsedMs: number;
    locale?: string;
}): TypingMetrics {
    const targetSegs = segmentGraphemes(target, locale);
    const typedSegs = segmentGraphemes(typed, locale);
    const attemptedGraphemes = typedSegs.length;

    let correctGraphemes = 0;
    let errors = 0;
    for (let i = 0; i < typedSegs.length; i++) {
        if (i < targetSegs.length && typedSegs[i] === targetSegs[i]) {
            correctGraphemes++;
        } else {
            errors++;
        }
    }

    const accuracy =
        attemptedGraphemes > 0
            ? Math.max(0, Math.round((correctGraphemes / attemptedGraphemes) * 100))
            : 100;

    const minutes = elapsedMs > 0 ? elapsedMs / 60000 : 0;
    const cpm = minutes > 0 ? Math.round(correctGraphemes / minutes) : 0;
    const rawCpm = minutes > 0 ? Math.round(attemptedGraphemes / minutes) : 0;
    const wpm = minutes > 0 ? Math.round(correctGraphemes / 5 / minutes) : 0;
    const rawWpm = minutes > 0 ? Math.round(attemptedGraphemes / 5 / minutes) : 0;

    return {
        correctGraphemes,
        attemptedGraphemes,
        errors,
        accuracy,
        wpm,
        rawWpm,
        cpm,
        rawCpm,
    };
}
