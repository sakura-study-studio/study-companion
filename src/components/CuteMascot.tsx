"use client";

import React from "react";
import { SUBJECTS } from "@/lib/subjects";
import { SubjectId } from "@/types/study";

export function SakuraCat({
  className = "w-11 h-11",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="catBg"
          x1="0"
          y1="0"
          x2="128"
          y2="128"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#E6D5FF" />
          <stop offset="0.55" stopColor="#B993F8" />
          <stop offset="1" stopColor="#8E5CE6" />
        </linearGradient>
      </defs>
      <rect width="128" height="128" rx="34" fill="url(#catBg)" />

      {/* Sparkles */}
      <path
        d="M22 22 L24.2 27.8 L30 30 L24.2 32.2 L22 38 L19.8 32.2 L14 30 L19.8 27.8 Z"
        fill="#FFF8EB"
      />
      <circle cx="107" cy="28" r="3" fill="#FFF8EB" opacity="0.9" />
      <circle cx="102" cy="100" r="2.5" fill="#FFD1E8" opacity="0.9" />

      {/* Left Cat Ear */}
      <path
        d="M32 62 L27 29 C26.5 25 30.5 22.5 34 25 L57 42 Z"
        fill="#FFFDF9"
      />
      <path
        d="M35 55 L32.5 34 C32.3 32 34.4 31 36 32.3 L50 43 Z"
        fill="#FFC2E2"
      />

      {/* Right Cat Ear */}
      <path
        d="M96 62 L101 29 C101.5 25 97.5 22.5 94 25 L71 42 Z"
        fill="#FFFDF9"
      />
      <path
        d="M93 55 L95.5 34 C95.7 32 93.6 31 92 32.3 L78 43 Z"
        fill="#FFC2E2"
      />

      {/* Plump Cat Face */}
      <ellipse cx="64" cy="73" rx="37" ry="33" fill="#FFFDF9" />

      {/* Forehead Soft Lavender Tabby Stripes */}
      <path
        d="M64 41 L64 50"
        stroke="#D2BAFF"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M55 43 L57 50"
        stroke="#D2BAFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M73 43 L71 50"
        stroke="#D2BAFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Tiny Sakura Blossom on Right Ear */}
      <g transform="translate(86, 40)">
        <circle cx="0" cy="-6" r="5" fill="#FFAAD4" />
        <circle cx="5.7" cy="-1.8" r="5" fill="#FFAAD4" />
        <circle cx="3.5" cy="4.8" r="5" fill="#FFAAD4" />
        <circle cx="-3.5" cy="4.8" r="5" fill="#FFAAD4" />
        <circle cx="-5.7" cy="-1.8" r="5" fill="#FFAAD4" />
        <circle cx="0" cy="0" r="3.4" fill="#FFF2A6" />
      </g>

      {/* Rosy Cheeks */}
      <ellipse cx="42" cy="80" rx="6.5" ry="4" fill="#FFC2E2" opacity="0.85" />
      <ellipse cx="86" cy="80" rx="6.5" ry="4" fill="#FFC2E2" opacity="0.85" />

      {/* Big Kawaii Eyes */}
      <circle cx="50" cy="70" r="5.2" fill="#4F2991" />
      <circle cx="51.8" cy="68" r="1.9" fill="#FFFFFF" />
      <circle cx="48.5" cy="72" r="0.9" fill="#FFFFFF" />

      <circle cx="78" cy="70" r="5.2" fill="#4F2991" />
      <circle cx="79.8" cy="68" r="1.9" fill="#FFFFFF" />
      <circle cx="76.5" cy="72" r="0.9" fill="#FFFFFF" />

      {/* Cute Pink Triangle Nose */}
      <path d="M61 75.5 L67 75.5 L64 79 Z" fill="#F47BB7" />

      {/* Cute :3 Cat Smile */}
      <path
        d="M57.5 81.5 C59.5 85, 62.5 84.5, 64 81 C65.5 84.5, 68.5 85, 70.5 81.5"
        stroke="#6535B8"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Delicate Cat Whiskers */}
      <path
        d="M34 74 L21 71 M33 79 L20 79 M34 84 L22 87"
        stroke="#B794F6"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M94 74 L107 71 M95 79 L108 79 M94 84 L106 87"
        stroke="#B794F6"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SubjectBadge({
  subject,
  compact = false,
}: {
  subject: SubjectId;
  compact?: boolean;
}) {
  const meta = SUBJECTS[subject];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-semibold ${
        compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-0.5 text-xs"
      } ${meta.badgeClass}`}
    >
      <span>{meta.emoji}</span>
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}
