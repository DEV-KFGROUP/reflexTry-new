"use client";

import React from "react";
import { resolvePreviewArtId, type PreviewArtId } from "@/lib/motion-geometry";

interface ToolPreviewArtProps {
  /** Tool slug, route href, or arena ID */
  artId: string;
  /** Visual height class for the preview stage */
  className?: string;
  /** Optional subtle caption shown in the bottom-left registration rail */
  badge?: string;
}

/**
 * Handcrafted, interactive SVG vector preview artworks inspired by Framer Marketplace's
 * component & vector galleries. Each piece renders crisp architectural geometry on warm
 * paper/alabaster with hover-triggered CSS micro-animations (compositor-only, 0ms TBT).
 */
export function ToolPreviewArt({ artId, className = "h-40", badge }: ToolPreviewArtProps) {
  const id: PreviewArtId = resolvePreviewArtId(artId);

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#F7F5EF] border-b border-[#EAE7DF] select-none flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      {/* Subtle architectural dot backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-lab-dots opacity-55" />

      {/* Precision corner registration marks */}
      <span className="pointer-events-none absolute top-2.5 left-3 text-[10px] font-mono text-[#C9C4B8] leading-none">
        +
      </span>
      <span className="pointer-events-none absolute top-2.5 right-3 text-[10px] font-mono text-[#C9C4B8] leading-none">
        +
      </span>

      {/* Bespoke vector composition */}
      <div className="relative z-10 w-full h-full flex items-center justify-center p-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]">
        {renderArtwork(id)}
      </div>

      {badge && (
        <span className="pointer-events-none absolute bottom-2.5 left-3 z-20 text-[10px] font-mono uppercase tracking-[0.12em] text-[#78756C]">
          {badge}
        </span>
      )}
    </div>
  );
}

function renderArtwork(id: PreviewArtId): React.ReactNode {
  switch (id) {
    case "queens":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          {/* 4x4 colored region board */}
          <rect x="46" y="10" width="128" height="108" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Regions */}
          <rect x="54" y="18" width="56" height="44" rx="5" fill="#DBEAFE" />
          <rect x="114" y="18" width="52" height="22" rx="5" fill="#FEF3C7" />
          <rect x="114" y="44" width="52" height="42" rx="5" fill="#DCFCE7" />
          <rect x="54" y="66" width="56" height="44" rx="5" fill="#F3E8D2" />
          <rect x="114" y="90" width="52" height="20" rx="5" fill="#E0E7FF" />
          {/* Internal grid lines */}
          <path d="M82 18V110M112 18V110M140 18V110M54 42H166M54 64H166M54 88H166" stroke="#FFFFFF" strokeWidth="1.5" />
          {/* 4 Non-attacking Queens (subtle hover float) */}
          <g className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5">
            <path d="M62 35L65 25L68 31L71 25L74 35H62Z" fill="#1E40AF" />
            <path d="M120 59L123 49L126 55L129 49L132 59H120Z" fill="#047857" />
            <path d="M90 83L93 73L96 79L99 73L102 83H90Z" fill="#161614" />
            <path d="M148 105L151 95L154 101L157 95L160 105H148Z" fill="#1E40AF" />
          </g>
          {/* Constraint laser guide on hover */}
          <line
            x1="68"
            y1="30"
            x2="160"
            y2="30"
            stroke="#1E40AF"
            strokeWidth="1"
            strokeDasharray="3 3"
            className="opacity-30 group-hover:opacity-75 transition-opacity duration-300"
          />
        </svg>
      );

    case "tango":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="46" y="12" width="128" height="104" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Grid dividers */}
          <path d="M88 12V116M132 12V116M46 46H174M46 82H174" stroke="#EAE7DF" strokeWidth="1.2" />
          {/* Suns (Warm Amber) */}
          <g className="origin-center transition-transform duration-500 group-hover:scale-105">
            <circle cx="67" cy="29" r="9" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
            <circle cx="153" cy="64" r="9" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
            <circle cx="110" cy="99" r="9" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
          </g>
          {/* Moons (Precision Cobalt) */}
          <path d="M114 22A8 8 0 1 0 114 36A6 6 0 1 1 114 22Z" fill="#1E40AF" />
          <path d="M71 57A8 8 0 1 0 71 71A6 6 0 1 1 71 57Z" fill="#1E40AF" />
          <path d="M157 92A8 8 0 1 0 157 106A6 6 0 1 1 157 92Z" fill="#1E40AF" />
          {/* = and x badges */}
          <circle cx="88" cy="29" r="7" fill="#FAF9F6" stroke="#D8D4C9" strokeWidth="1.2" />
          <text x="88" y="32.5" textAnchor="middle" fill="#161614" fontSize="10" fontFamily="monospace" fontWeight="700">×</text>
          <circle cx="132" cy="64" r="7" fill="#FAF9F6" stroke="#D8D4C9" strokeWidth="1.2" />
          <text x="132" y="67.5" textAnchor="middle" fill="#161614" fontSize="10" fontFamily="monospace" fontWeight="700">=</text>
        </svg>
      );

    case "zip":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="44" y="12" width="132" height="104" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Subtle cell grid */}
          <path d="M77 12V116M110 12V116M143 12V116M44 46H176M44 82H176" stroke="#F0EDE6" strokeWidth="1" />
          {/* Continuous Hamiltonian path */}
          <path
            d="M60 30H126C136 30 142 35 142 46V64C142 74 136 80 126 80H94C84 80 78 85 78 96V98H158"
            stroke="#1E40AF"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-20"
          />
          <path
            d="M60 30H126C136 30 142 35 142 46V64C142 74 136 80 126 80H94C84 80 78 85 78 96V98H158"
            stroke="#1E40AF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="240"
            className="motion-path-draw"
          />
          {/* Numbered checkpoints */}
          {[
            { x: 60, y: 30, n: "1" },
            { x: 142, y: 46, n: "2" },
            { x: 94, y: 80, n: "3" },
            { x: 158, y: 98, n: "4" },
          ].map((pt) => (
            <g key={pt.n}>
              <circle cx={pt.x} cy={pt.y} r="10" fill="#161614" />
              <text x={pt.x} y={pt.y + 3.5} textAnchor="middle" fill="#FAF9F6" fontSize="10" fontFamily="monospace" fontWeight="700">
                {pt.n}
              </text>
            </g>
          ))}
        </svg>
      );

    case "mini-sudoku":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="44" y="12" width="132" height="104" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* 2x3 shaded region contrast */}
          <rect x="45" y="13" width="65" height="34" rx="6" fill="#F5F3EC" />
          <rect x="110" y="47" width="65" height="34" fill="#DBEAFE" className="opacity-65 group-hover:opacity-90 transition-opacity" />
          <rect x="45" y="81" width="65" height="34" rx="6" fill="#F5F3EC" />
          {/* Heavy region lines */}
          <path d="M110 12V116M44 47H176M44 81H176" stroke="#161614" strokeWidth="1.4" opacity="0.25" />
          <path d="M66 12V116M88 12V116M132 12V116M154 12V116" stroke="#EAE7DF" strokeWidth="1" />
          {/* Crisp tabular digits */}
          {[
            { x: 55, y: 34, v: "4", c: "#161614" },
            { x: 99, y: 34, v: "2", c: "#161614" },
            { x: 143, y: 34, v: "6", c: "#78756C" },
            { x: 77, y: 68, v: "1", c: "#78756C" },
            { x: 121, y: 68, v: "5", c: "#1E40AF" },
            { x: 165, y: 68, v: "3", c: "#1E40AF" },
            { x: 55, y: 102, v: "6", c: "#78756C" },
            { x: 121, y: 102, v: "2", c: "#161614" },
            { x: 143, y: 102, v: "4", c: "#161614" },
          ].map((d, i) => (
            <text key={i} x={d.x} y={d.y} textAnchor="middle" fill={d.c} fontSize="12" fontFamily="monospace" fontWeight="700">
              {d.v}
            </text>
          ))}
        </svg>
      );

    case "patches":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="44" y="12" width="132" height="104" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Shikaku area partitions */}
          <rect x="52" y="20" width="54" height="44" rx="6" fill="#DBEAFE" stroke="#1E40AF" strokeWidth="1.4" className="transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
          <rect x="110" y="20" width="58" height="24" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.4" />
          <rect x="110" y="48" width="58" height="60" rx="6" fill="#DCFCE7" stroke="#047857" strokeWidth="1.4" className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
          <rect x="52" y="68" width="54" height="40" rx="6" fill="#F3F1EB" stroke="#57554E" strokeWidth="1.4" />
          <text x="79" y="46" textAnchor="middle" fill="#1E40AF" fontSize="13" fontFamily="monospace" fontWeight="700">6</text>
          <text x="139" y="36" textAnchor="middle" fill="#B45309" fontSize="12" fontFamily="monospace" fontWeight="700">3</text>
          <text x="139" y="83" textAnchor="middle" fill="#047857" fontSize="13" fontFamily="monospace" fontWeight="700">8</text>
          <text x="79" y="93" textAnchor="middle" fill="#161614" fontSize="12" fontFamily="monospace" fontWeight="700">4</text>
        </svg>
      );

    case "sumbreak":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="44" y="12" width="132" height="104" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Sliding merge tiles */}
          <rect x="54" y="22" width="34" height="34" rx="7" fill="#F3F1EB" stroke="#D8D4C9" strokeWidth="1.2" />
          <text x="71" y="43" textAnchor="middle" fill="#161614" fontSize="13" fontFamily="monospace" fontWeight="700">4</text>

          <rect x="93" y="22" width="34" height="34" rx="7" fill="#DBEAFE" stroke="#1E40AF" strokeWidth="1.4" className="transition-transform duration-300 group-hover:translate-x-1" />
          <text x="110" y="43" textAnchor="middle" fill="#1E40AF" fontSize="13" fontFamily="monospace" fontWeight="700">8</text>

          <rect x="132" y="22" width="34" height="34" rx="7" fill="#161614" />
          <text x="149" y="43" textAnchor="middle" fill="#FAF9F6" fontSize="13" fontFamily="monospace" fontWeight="700">16</text>

          {/* Stone blocker + target tile */}
          <rect x="54" y="64" width="34" height="40" rx="7" fill="#DDD8CC" />
          <path d="M63 76L79 92M79 76L63 92" stroke="#78756C" strokeWidth="1.5" strokeLinecap="round" />

          <rect x="93" y="64" width="73" height="40" rx="7" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.4" />
          <text x="129" y="88" textAnchor="middle" fill="#92400E" fontSize="13" fontFamily="monospace" fontWeight="700">TARGET 32</text>
        </svg>
      );

    case "wend":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="44" y="12" width="132" height="104" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Weaving letter path */}
          <path
            d="M72 42H110L148 42L148 84H110L72 84"
            stroke="#1E40AF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="190"
            className="motion-path-draw"
          />
          {[
            { x: 72, y: 42, ch: "S", active: true },
            { x: 110, y: 42, ch: "P", active: true },
            { x: 148, y: 42, ch: "A", active: true },
            { x: 148, y: 84, ch: "R", active: false },
            { x: 110, y: 84, ch: "K", active: false },
            { x: 72, y: 84, ch: "S", active: false },
          ].map((node, i) => (
            <g key={i}>
              <circle
                cx={node.x}
                cy={node.y}
                r="14"
                fill={node.active ? "#1E40AF" : "#FAF9F6"}
                stroke={node.active ? "#1E40AF" : "#D8D4C9"}
                strokeWidth="1.5"
              />
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                fill={node.active ? "#FFFFFF" : "#161614"}
                fontSize="11"
                fontFamily="monospace"
                fontWeight="700"
              >
                {node.ch}
              </text>
            </g>
          ))}
        </svg>
      );

    case "pinpoint":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          {/* Stacked progressive clue cards */}
          <rect x="52" y="16" width="116" height="24" rx="7" fill="#FFFFFF" stroke="#D8D4C9" strokeWidth="1.4" />
          <text x="64" y="32" fill="#161614" fontSize="10" fontFamily="monospace" fontWeight="600">01 · MERCURY</text>

          <rect x="46" y="45" width="128" height="26" rx="7" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="1.5" className="transition-transform duration-300 group-hover:-translate-y-0.5" />
          <text x="58" y="62" fill="#1E40AF" fontSize="10" fontFamily="monospace" fontWeight="700">02 · VENUS</text>

          <rect x="40" y="76" width="140" height="32" rx="8" fill="#161614" className="transition-transform duration-300 group-hover:translate-y-0.5" />
          <text x="110" y="96" textAnchor="middle" fill="#FAF9F6" fontSize="10.5" fontFamily="monospace" fontWeight="700">CATEGORY: PLANETS</text>
        </svg>
      );

    case "crossclimb":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          {/* Interlocking 1-letter-shift ladder */}
          {[
            { y: 14, letters: ["C", "O", "L", "D"], hl: -1, dark: true },
            { y: 42, letters: ["C", "O", "R", "D"], hl: 2, dark: false },
            { y: 70, letters: ["W", "O", "R", "D"], hl: 0, dark: false },
            { y: 98, letters: ["W", "A", "R", "M"], hl: 1, dark: true },
          ].map((row, rIdx) => (
            <g key={rIdx} className={rIdx === 1 || rIdx === 2 ? "transition-transform duration-300 group-hover:translate-x-1" : ""}>
              {row.letters.map((ch, cIdx) => {
                const x = 58 + cIdx * 27;
                const isHl = row.hl === cIdx;
                return (
                  <g key={cIdx}>
                    <rect
                      x={x}
                      y={row.y}
                      width="23"
                      height="22"
                      rx="5"
                      fill={row.dark ? "#161614" : isHl ? "#DBEAFE" : "#FFFFFF"}
                      stroke={row.dark ? "#161614" : isHl ? "#1E40AF" : "#D8D4C9"}
                      strokeWidth="1.2"
                    />
                    <text
                      x={x + 11.5}
                      y={row.y + 15}
                      textAnchor="middle"
                      fill={row.dark ? "#FAF9F6" : isHl ? "#1E40AF" : "#161614"}
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      {ch}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      );

    case "wordle":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          {[
            { y: 18, chars: ["S", "P", "A", "R", "K"], tones: ["#F3F1EB", "#FEF3C7", "#F3F1EB", "#DCFCE7", "#F3F1EB"] },
            { y: 50, chars: ["P", "R", "I", "M", "E"], tones: ["#DCFCE7", "#DCFCE7", "#F3F1EB", "#FEF3C7", "#DCFCE7"] },
            { y: 82, chars: ["P", "R", "O", "B", "E"], tones: ["#047857", "#047857", "#047857", "#047857", "#047857"] },
          ].map((row, r) => (
            <g key={r}>
              {row.chars.map((ch, c) => {
                const x = 35 + c * 31;
                const solid = row.tones[c] === "#047857";
                return (
                  <g key={c}>
                    <rect
                      x={x}
                      y={row.y}
                      width="26"
                      height="26"
                      rx="5"
                      fill={row.tones[c]}
                      stroke={solid ? "#047857" : "#D8D4C9"}
                      strokeWidth="1.2"
                    />
                    <text
                      x={x + 13}
                      y={row.y + 17}
                      textAnchor="middle"
                      fill={solid ? "#FFFFFF" : "#161614"}
                      fontSize="11"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      {ch}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      );

    case "tetris":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="64" y="10" width="92" height="108" rx="10" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Falling T-piece */}
          <g className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-2">
            <rect x="92" y="20" width="16" height="16" rx="3" fill="#1E40AF" />
            <rect x="110" y="20" width="16" height="16" rx="3" fill="#1E40AF" />
            <rect x="128" y="20" width="16" height="16" rx="3" fill="#1E40AF" />
            <rect x="110" y="38" width="16" height="16" rx="3" fill="#1E40AF" />
          </g>
          {/* Dotted ghost landing preview */}
          <rect x="92" y="76" width="16" height="16" rx="3" stroke="#1E40AF" strokeDasharray="3 2" strokeWidth="1.2" opacity="0.55" />
          <rect x="110" y="76" width="16" height="16" rx="3" stroke="#1E40AF" strokeDasharray="3 2" strokeWidth="1.2" opacity="0.55" />
          <rect x="128" y="76" width="16" height="16" rx="3" stroke="#1E40AF" strokeDasharray="3 2" strokeWidth="1.2" opacity="0.55" />
          <rect x="110" y="94" width="16" height="16" rx="3" stroke="#1E40AF" strokeDasharray="3 2" strokeWidth="1.2" opacity="0.55" />
          {/* Stacked base blocks */}
          <rect x="74" y="94" width="16" height="16" rx="3" fill="#161614" />
          <rect x="92" y="94" width="16" height="16" rx="3" fill="#047857" />
          <rect x="128" y="94" width="16" height="16" rx="3" fill="#D97706" />
          <rect x="74" y="76" width="16" height="16" rx="3" fill="#161614" />
        </svg>
      );

    case "chess":
    case "classics":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="52" y="12" width="116" height="104" rx="10" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Editorial 4x4 checkerboard corner */}
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={60 + c * 25}
                y={20 + r * 22}
                width="25"
                height="22"
                fill={(r + c) % 2 === 1 ? "#EAE6DC" : "#FAF9F6"}
              />
            ))
          )}
          {/* Knight L-move vector arc */}
          <path
            d="M72 96V52H122"
            stroke="#1E40AF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="110"
            className="motion-path-draw"
          />
          <circle cx="72" cy="96" r="6" fill="#161614" />
          <circle cx="122" cy="52" r="7" fill="#1E40AF" />
          <circle cx="122" cy="52" r="11" stroke="#1E40AF" strokeWidth="1.2" opacity="0.35" />
        </svg>
      );

    case "puzzles":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          {/* Isometric modular puzzle matrix */}
          <rect x="34" y="16" width="66" height="96" rx="10" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          <rect x="44" y="26" width="46" height="34" rx="6" fill="#DBEAFE" />
          <path d="M58 48L62 37L67 44L72 37L76 48H58Z" fill="#1E40AF" />
          <rect x="44" y="68" width="46" height="34" rx="6" fill="#F3F1EB" />
          <circle cx="67" cy="85" r="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />

          <rect x="110" y="16" width="76" height="44" rx="10" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          <path d="M124 38H154C162 38 166 34 172 28" stroke="#047857" strokeWidth="3" strokeLinecap="round" />
          <circle cx="124" cy="38" r="5" fill="#161614" />
          <circle cx="172" cy="28" r="5" fill="#047857" />

          <rect x="110" y="68" width="76" height="44" rx="10" fill="#161614" />
          <text x="148" y="94" textAnchor="middle" fill="#FAF9F6" fontSize="11" fontFamily="monospace" fontWeight="700">10,800+</text>
        </svg>
      );

    case "reflex":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="24" y="16" width="172" height="96" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Oscilloscope reference grid */}
          <line x1="36" y1="64" x2="184" y2="64" stroke="#EAE7DF" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="112" y1="26" x2="112" y2="102" stroke="#1E40AF" strokeWidth="1" opacity="0.25" />
          {/* Millisecond reaction spike waveform */}
          <path
            d="M36 64H82L92 64L101 30L112 92L122 48L130 64H184"
            stroke="#1E40AF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="240"
            className="motion-path-draw"
          />
          <circle cx="101" cy="30" r="4.5" fill="#047857" />
          <rect x="132" y="24" width="52" height="20" rx="5" fill="#161614" />
          <text x="158" y="37.5" textAnchor="middle" fill="#FAF9F6" fontSize="9.5" fontFamily="monospace" fontWeight="700">184 ms</text>
        </svg>
      );

    case "memory":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="52" y="10" width="116" height="108" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => {
              const active = (r === 0 && c === 1) || (r === 1 && c === 2) || (r === 2 && c === 0) || (r === 1 && c === 1);
              return (
                <rect
                  key={`${r}-${c}`}
                  x={64 + c * 32}
                  y={20 + r * 30}
                  width="26"
                  height="24"
                  rx="6"
                  fill={r === 1 && c === 1 ? "#1E40AF" : active ? "#DBEAFE" : "#F5F3EC"}
                  stroke={active ? "#1E40AF" : "#E6E3DB"}
                  strokeWidth="1.2"
                />
              );
            })
          )}
          <text x="109" y="66" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontFamily="monospace" fontWeight="700">3</text>
        </svg>
      );

    case "speed":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="24" y="18" width="172" height="92" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Velocity arc gauge */}
          <path d="M58 84A44 44 0 0 1 162 84" stroke="#EAE7DF" strokeWidth="7" strokeLinecap="round" />
          <path d="M58 84A44 44 0 0 1 146 50" stroke="#1E40AF" strokeWidth="7" strokeLinecap="round" strokeDasharray="130" className="motion-path-draw" />
          <text x="110" y="78" textAnchor="middle" fill="#161614" fontSize="18" fontFamily="monospace" fontWeight="700">112</text>
          <text x="110" y="93" textAnchor="middle" fill="#78756C" fontSize="9" fontFamily="monospace">WPM · 99.2%</text>
        </svg>
      );

    case "accuracy":
    case "gaming":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="26" y="14" width="168" height="100" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Precision reticle + flick vector */}
          <circle cx="110" cy="64" r="34" stroke="#E6E3DB" strokeWidth="1.2" />
          <circle cx="110" cy="64" r="20" stroke="#1E40AF" strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1="64" y1="64" x2="156" y2="64" stroke="#161614" strokeWidth="1" opacity="0.25" />
          <line x1="110" y1="24" x2="110" y2="104" stroke="#161614" strokeWidth="1" opacity="0.25" />
          <path d="M54 92L110 64L154 40" stroke="#1E40AF" strokeWidth="2" strokeDasharray="120" className="motion-path-draw" />
          <circle cx="110" cy="64" r="5" fill="#1E40AF" />
          <circle cx="154" cy="40" r="6" fill="#047857" />
        </svg>
      );

    case "productivity":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="24" y="14" width="172" height="100" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Coordinate axes */}
          <line x1="36" y1="68" x2="184" y2="68" stroke="#D8D4C9" strokeWidth="1.2" />
          <line x1="110" y1="24" x2="110" y2="104" stroke="#D8D4C9" strokeWidth="1.2" />
          {/* Smooth sine curve */}
          <path
            d="M38 78C56 34 74 34 92 68C110 102 128 102 146 68C160 40 172 34 182 48"
            stroke="#1E40AF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="240"
            className="motion-path-draw"
          />
          <circle cx="146" cy="68" r="4.5" fill="#161614" />
          <text x="150" y="34" fill="#57554E" fontSize="9.5" fontFamily="monospace" fontWeight="600">f(x) = sin x</text>
        </svg>
      );

    case "stem":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="24" y="14" width="172" height="100" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Parabolic trajectory + vector tangent */}
          <path d="M40 96Q110 14 180 96" stroke="#1E40AF" strokeWidth="2.4" strokeDasharray="5 4" />
          <line x1="40" y1="96" x2="182" y2="96" stroke="#D8D4C9" strokeWidth="1.5" />
          <circle cx="110" cy="55" r="6" fill="#161614" />
          <line x1="110" y1="55" x2="142" y2="55" stroke="#047857" strokeWidth="2" />
          <text x="110" y="38" textAnchor="middle" fill="#1E40AF" fontSize="9.5" fontFamily="monospace" fontWeight="600">v₀ · θ = 45°</text>
        </svg>
      );

    case "lab-3d":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="24" y="14" width="172" height="100" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          {/* Orbital ellipses */}
          <ellipse cx="110" cy="64" rx="66" ry="24" stroke="#D8D4C9" strokeWidth="1.2" transform="rotate(-14 110 64)" />
          <ellipse cx="110" cy="64" rx="46" ry="18" stroke="#1E40AF" strokeWidth="1.6" strokeDasharray="5 3" transform="rotate(18 110 64)" />
          <circle cx="110" cy="64" r="12" fill="#161614" />
          <circle cx="154" cy="54" r="5" fill="#1E40AF" />
          <circle cx="72" cy="78" r="4" fill="#D97706" />
        </svg>
      );

    case "multiplayer":
      return (
        <svg viewBox="0 0 220 128" className="w-full h-full max-w-[268px]" fill="none">
          <rect x="24" y="16" width="172" height="96" rx="12" fill="#FFFFFF" stroke="#DDD8CC" strokeWidth="1.5" />
          <line x1="110" y1="24" x2="110" y2="104" stroke="#E6E3DB" strokeWidth="1.5" strokeDasharray="4 3" />
          <rect x="38" y="42" width="56" height="44" rx="8" fill="#DBEAFE" stroke="#1E40AF" strokeWidth="1.4" />
          <text x="66" y="68" textAnchor="middle" fill="#1E40AF" fontSize="12" fontFamily="monospace" fontWeight="700">P1</text>
          <rect x="126" y="42" width="56" height="44" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.4" />
          <text x="154" y="68" textAnchor="middle" fill="#B45309" fontSize="12" fontFamily="monospace" fontWeight="700">P2</text>
          <circle cx="110" cy="64" r="10" fill="#161614" />
          <text x="110" y="67.5" textAnchor="middle" fill="#FAF9F6" fontSize="8.5" fontFamily="monospace" fontWeight="700">VS</text>
        </svg>
      );
  }
}
