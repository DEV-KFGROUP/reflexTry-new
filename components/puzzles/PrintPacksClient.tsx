"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckSquare, FileText, Printer } from "lucide-react";
import { getTodayKey } from "@/lib/puzzles/core";
import { generateNonogramPuzzle } from "@/lib/puzzles/generators/nonogram";
import { generateSudoku9x9Puzzle } from "@/lib/puzzles/generators/sudoku9x9";
import { generateMiniSudoku } from "@/lib/puzzles/generators/logic-grid";
import { generateKakuroPuzzle } from "@/lib/puzzles/generators/kakuro";
import { generateWordSearchPuzzle } from "@/lib/puzzles/generators/word-search";
import { computePuzzleChecksum } from "@/lib/registry/tool-registry";

type PrintableType = "sudoku" | "nonogram" | "mini-sudoku" | "kakuro" | "word-search";
type PaperSize = "A4" | "Letter";

interface GeneratedPackItem {
    index: number;
    level: number;
    checksum: string;
    type: PrintableType;
    payload: unknown;
}

export default function PrintPacksClient() {
    const [puzzleType, setPuzzleType] = useState<PrintableType>("sudoku");
    const [paperSize, setPaperSize] = useState<PaperSize>("A4");
    const [count, setCount] = useState<number>(2);
    const [startLevel, setStartLevel] = useState<number>(1);
    const [useDaily, setUseDaily] = useState<boolean>(true);
    const [includeAnswers, setIncludeAnswers] = useState<boolean>(true);

    const todayKey = getTodayKey();

    const items = useMemo<GeneratedPackItem[]>(() => {
        const list: GeneratedPackItem[] = [];
        for (let i = 0; i < count; i++) {
            const lvl = startLevel + i;
            const dailyFlag = useDaily && i === 0;
            let payload: unknown;
            if (puzzleType === "nonogram") {
                payload = generateNonogramPuzzle(lvl, dailyFlag, 5);
            } else if (puzzleType === "sudoku") {
                payload = generateSudoku9x9Puzzle(lvl, dailyFlag);
            } else if (puzzleType === "mini-sudoku") {
                payload = generateMiniSudoku(lvl, dailyFlag);
            } else if (puzzleType === "kakuro") {
                payload = generateKakuroPuzzle(lvl, dailyFlag);
            } else {
                payload = generateWordSearchPuzzle("en", lvl, dailyFlag);
            }
            const checksum = computePuzzleChecksum(
                `${puzzleType}:${dailyFlag ? todayKey : lvl}:${JSON.stringify(payload)}`
            );
            list.push({
                index: i + 1,
                level: lvl,
                checksum,
                type: puzzleType,
                payload,
            });
        }
        return list;
    }, [puzzleType, count, startLevel, useDaily, todayKey]);

    const titleMap: Record<PrintableType, string> = {
        sudoku: "Classic 9×9 Sudoku",
        nonogram: "5×5 Nonogram",
        "mini-sudoku": "6×6 Mini Sudoku",
        kakuro: "Kakuro Cross Sums",
        "word-search": "Word Search",
    };

    const handlePrint = () => {
        if (typeof window !== "undefined") {
            window.print();
        }
    };

    return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#161614] py-8 px-4 sm:px-6 lg:px-8">
            <style>{`
                @page {
                    size: ${paperSize === "A4" ? "A4 portrait" : "letter portrait"};
                    margin: 14mm;
                }
                @media print {
                    body {
                        background: #FFFFFF !important;
                        color: #000000 !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .print-sheet {
                        box-shadow: none !important;
                        border: none !important;
                        padding: 0 !important;
                        margin: 0 !important;
                    }
                    .print-break-before {
                        break-before: page;
                        page-break-before: always;
                    }
                }
            `}</style>

            <div className="max-w-5xl mx-auto space-y-6">
                {/* Controls Bar (hidden when printing) */}
                <div className="no-print space-y-5">
                    <Link
                        href="/puzzles"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57554E] hover:text-[#161614]"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Back to Logic Puzzles</span>
                    </Link>

                    <header className="space-y-2">
                        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#161614]">
                            Printable Logic Puzzle Packs
                        </h1>
                        <p className="text-sm text-[#57554E] max-w-2xl">
                            Generate grayscale, ad-free A4 or US Letter puzzle sheets with verified unique solutions and a separate answer key page.
                        </p>
                    </header>

                    <section className="bg-white border border-[#E6E3DB] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                        <label className="space-y-1.5 text-xs font-semibold text-[#161614]">
                            <span>Puzzle Type</span>
                            <select
                                value={puzzleType}
                                onChange={(e) => setPuzzleType(e.target.value as PrintableType)}
                                className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] bg-white text-sm font-medium"
                            >
                                <option value="sudoku">Classic 9×9 Sudoku</option>
                                <option value="nonogram">Nonogram (5×5)</option>
                                <option value="mini-sudoku">Mini Sudoku (6×6)</option>
                                <option value="kakuro">Kakuro Cross Sums</option>
                                <option value="word-search">Word Search</option>
                            </select>
                        </label>

                        <label className="space-y-1.5 text-xs font-semibold text-[#161614]">
                            <span>Count (1–4)</span>
                            <select
                                value={count}
                                onChange={(e) => setCount(Number(e.target.value))}
                                className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] bg-white text-sm font-medium"
                            >
                                {[1, 2, 3, 4].map((n) => (
                                    <option key={n} value={n}>
                                        {n} {n === 1 ? "Puzzle" : "Puzzles"}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="space-y-1.5 text-xs font-semibold text-[#161614]">
                            <span>Paper Size</span>
                            <select
                                value={paperSize}
                                onChange={(e) => setPaperSize(e.target.value as PaperSize)}
                                className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] bg-white text-sm font-medium"
                            >
                                <option value="A4">A4 (210 × 297 mm)</option>
                                <option value="Letter">US Letter (8.5 × 11 in)</option>
                            </select>
                        </label>

                        <label className="space-y-1.5 text-xs font-semibold text-[#161614]">
                            <span>Starting Level</span>
                            <input
                                type="number"
                                min={1}
                                max={1200}
                                value={startLevel}
                                onChange={(e) =>
                                    setStartLevel(
                                        Math.max(1, Math.min(1200, Number(e.target.value) || 1))
                                    )
                                }
                                className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] bg-white text-sm font-mono"
                            />
                        </label>

                        <button
                            type="button"
                            onClick={handlePrint}
                            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#161614] text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
                        >
                            <Printer className="w-4 h-4" aria-hidden="true" />
                            <span>Print / Save PDF</span>
                        </button>

                        <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap gap-4 pt-1">
                            <button
                                type="button"
                                aria-pressed={useDaily}
                                onClick={() => setUseDaily((v) => !v)}
                                className="inline-flex items-center gap-2 text-xs font-semibold text-[#161614] cursor-pointer"
                            >
                                <CheckSquare className="w-4 h-4 text-[#1E40AF]" />
                                <span>Include today&apos;s Daily puzzle first ({todayKey}): {useDaily ? "Yes" : "No"}</span>
                            </button>

                            <button
                                type="button"
                                aria-pressed={includeAnswers}
                                onClick={() => setIncludeAnswers((v) => !v)}
                                className="inline-flex items-center gap-2 text-xs font-semibold text-[#161614] cursor-pointer"
                            >
                                <FileText className="w-4 h-4 text-[#1E40AF]" />
                                <span>Separate Answer Key page: {includeAnswers ? "Yes" : "No"}</span>
                            </button>
                        </div>
                    </section>
                </div>

                {/* Printable Puzzle Sheet Preview */}
                <section
                    aria-label="Printable puzzle sheet"
                    className="print-sheet bg-white border border-[#E6E3DB] rounded-2xl p-6 sm:p-10 space-y-8 shadow-xs"
                >
                    <div className="flex flex-wrap items-baseline justify-between border-b-2 border-[#161614] pb-3 gap-2">
                        <div>
                            <h2 className="font-serif text-2xl font-bold text-[#161614]">
                                Reflextry — {titleMap[puzzleType]} Pack
                            </h2>
                            <p className="text-xs font-mono text-[#57554E]">
                                {paperSize} Format · Date {todayKey} · Verified Unique Solutions
                            </p>
                        </div>
                        <span className="text-xs font-mono text-[#57554E]">
                            www.reflextry.com/puzzles/print
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {items.map((item) => (
                            <article
                                key={item.checksum}
                                className="border border-slate-400 rounded-xl p-4 space-y-3 break-inside-avoid"
                            >
                                <div className="flex items-center justify-between text-xs font-mono border-b border-slate-200 pb-2">
                                    <span className="font-bold">
                                        Puzzle #{item.index} ({useDaily && item.index === 1 ? `Daily ${todayKey}` : `Level ${item.level}`})
                                    </span>
                                    <span>ID: {item.checksum}</span>
                                </div>

                                {item.type === "sudoku" && (
                                    <div className="grid grid-cols-9 border-2 border-black w-fit mx-auto">
                                        {(item.payload as ReturnType<typeof generateSudoku9x9Puzzle>).givens.map(
                                            (row, r) =>
                                                row.map((val, c) => (
                                                    <div
                                                        key={`${r}-${c}`}
                                                        className={`w-7 h-7 flex items-center justify-center font-mono text-sm border border-slate-300 ${
                                                            (c + 1) % 3 === 0 && c < 8 ? "border-r-2 border-r-black" : ""
                                                        } ${
                                                            (r + 1) % 3 === 0 && r < 8 ? "border-b-2 border-b-black" : ""
                                                        } ${val !== 0 ? "font-bold text-black" : ""}`}
                                                    >
                                                        {val !== 0 ? val : ""}
                                                    </div>
                                                ))
                                        )}
                                    </div>
                                )}

                                {item.type === "mini-sudoku" && (
                                    <div className="grid grid-cols-6 border-2 border-black w-fit mx-auto">
                                        {(item.payload as ReturnType<typeof generateMiniSudoku>).givens.map(
                                            (row, r) =>
                                                row.map((val, c) => (
                                                    <div
                                                        key={`${r}-${c}`}
                                                        className={`w-9 h-9 flex items-center justify-center font-mono text-base border border-slate-300 ${
                                                            c === 2 ? "border-r-2 border-r-black" : ""
                                                        } ${
                                                            r === 1 || r === 3 ? "border-b-2 border-b-black" : ""
                                                        } ${val !== 0 ? "font-bold text-black" : ""}`}
                                                    >
                                                        {val !== 0 ? val : ""}
                                                    </div>
                                                ))
                                        )}
                                    </div>
                                )}

                                {item.type === "nonogram" && (() => {
                                    const p = item.payload as ReturnType<typeof generateNonogramPuzzle>;
                                    return (
                                        <div className="flex flex-col items-center font-mono text-xs">
                                            <div className="flex items-end">
                                                <div className="w-14" />
                                                {p.colClues.map((col, idx) => (
                                                    <div key={idx} className="w-8 flex flex-col items-center pb-1 font-bold">
                                                        {col.map((n, k) => (
                                                            <span key={k}>{n}</span>
                                                        ))}
                                                    </div>
                                                ))}
                                            </div>
                                            {p.rowClues.map((row, r) => (
                                                <div key={r} className="flex items-center">
                                                    <div className="w-14 pr-2 flex justify-end gap-1 font-bold">
                                                        {row.map((n, k) => (
                                                            <span key={k}>{n}</span>
                                                        ))}
                                                    </div>
                                                    {Array.from({ length: p.size }).map((_, c) => (
                                                        <div
                                                            key={c}
                                                            className="w-8 h-8 border border-black"
                                                        />
                                                    ))}
                                                </div>
                                            ))}
                                        </div>
                                    );
                                })()}

                                {item.type === "kakuro" && (() => {
                                    const p = item.payload as ReturnType<typeof generateKakuroPuzzle>;
                                    return (
                                        <div
                                            className="grid border-2 border-black w-fit mx-auto"
                                            style={{
                                                gridTemplateColumns: `repeat(${p.size}, minmax(0, 1fr))`,
                                            }}
                                        >
                                            {p.grid.map((row, r) =>
                                                row.map((cell, c) =>
                                                    cell.type === "block" ? (
                                                        <div
                                                            key={`${r}-${c}`}
                                                            className="w-9 h-9 bg-slate-800 text-white border border-slate-500 relative text-[9px] font-mono"
                                                        >
                                                            {cell.acrossSum !== undefined && (
                                                                <span className="absolute top-0.5 right-1">
                                                                    {cell.acrossSum}
                                                                </span>
                                                            )}
                                                            {cell.downSum !== undefined && (
                                                                <span className="absolute bottom-0.5 left-1">
                                                                    {cell.downSum}
                                                                </span>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div
                                                            key={`${r}-${c}`}
                                                            className="w-9 h-9 border border-black bg-white"
                                                        />
                                                    )
                                                )
                                            )}
                                        </div>
                                    );
                                })()}

                                {item.type === "word-search" && (() => {
                                    const p = item.payload as ReturnType<typeof generateWordSearchPuzzle>;
                                    return (
                                        <div className="space-y-2">
                                            <div
                                                className="grid w-fit mx-auto border border-black"
                                                style={{
                                                    gridTemplateColumns: `repeat(${p.size}, minmax(0, 1fr))`,
                                                }}
                                            >
                                                {p.grid.map((row, r) =>
                                                    row.map((ch, c) => (
                                                        <div
                                                            key={`${r}-${c}`}
                                                            className="w-7 h-7 flex items-center justify-center font-mono text-xs font-bold border border-slate-200"
                                                        >
                                                            {ch}
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                            <p className="text-center text-xs font-mono">
                                                Find: {p.words.join(" · ")}
                                            </p>
                                        </div>
                                    );
                                })()}
                            </article>
                        ))}
                    </div>

                    {/* Separate Answer Key Page */}
                    {includeAnswers && (
                        <div className="print-break-before border-t-2 border-dashed border-slate-400 pt-6 space-y-6">
                            <h3 className="font-serif text-xl font-bold text-[#161614]">
                                Answer Key — {titleMap[puzzleType]} ({todayKey})
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {items.map((item) => (
                                    <div
                                        key={`ans-${item.checksum}`}
                                        className="border border-slate-300 rounded-xl p-3 space-y-2 text-xs font-mono"
                                    >
                                        <div className="font-bold">
                                            Answer #{item.index} · ID: {item.checksum}
                                        </div>
                                        {(item.type === "sudoku" || item.type === "mini-sudoku") && (
                                            <div className="space-y-0.5 leading-tight">
                                                {(item.payload as { solution: number[][] }).solution.map(
                                                    (row, r) => (
                                                        <div key={r}>{row.join(" ")}</div>
                                                    )
                                                )}
                                            </div>
                                        )}
                                        {item.type === "nonogram" && (
                                            <div className="space-y-0.5 leading-tight">
                                                {(item.payload as { solution: number[][] }).solution.map(
                                                    (row, r) => (
                                                        <div key={r}>
                                                            {row.map((v) => (v === 1 ? "■" : "·")).join(" ")}
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        )}
                                        {item.type === "kakuro" && (
                                            <div className="space-y-0.5 leading-tight">
                                                {(item.payload as ReturnType<typeof generateKakuroPuzzle>).grid.map(
                                                    (row, r) => (
                                                        <div key={r}>
                                                            {row
                                                                .map((cell) =>
                                                                    cell.type === "white" ? String(cell.solution) : "■"
                                                                )
                                                                .join(" ")}
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        )}
                                        {item.type === "word-search" && (
                                            <div>
                                                {(item.payload as ReturnType<typeof generateWordSearchPuzzle>).placements.map(
                                                    (pl) => (
                                                        <div key={pl.word}>
                                                            {pl.word}: ({pl.cells[0][0] + 1},{pl.cells[0][1] + 1}) → {pl.directionLabel}
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
