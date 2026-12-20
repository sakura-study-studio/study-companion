"use client";

import React from "react";
import { SUBJECTS } from "@/lib/subjects";
import { SubjectId } from "@/types/study";

export function LavenderBunny({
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
      <rect width="128" height="128" rx="36" fill="url(#bunnyBg)" />
      <defs>
        <linearGradient
          id="bunnyBg"
          x1="0"
          y1="0"
          x2="128"
          y2="128"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#E6D9FF" />
          <stop offset="1" stopColor="#B794F6" />
        </linearGradient>
      </defs>
      <ellipse
        cx="46"
        cy="37"
        rx="11"
        ry="24"
        transform="rotate(-10 46 37)"
        fill="#FFFDF9"
      />
      <ellipse
        cx="46"
        cy="38"
        rx="5.5"
        ry="15"
        transform="rotate(-10 46 38)"
        fill="#FFD1E8"
      />
      <ellipse
        cx="82"
        cy="37"
        rx="11"
        ry="24"
        transform="rotate(10 82 37)"
        fill="#FFFDF9"
      />
      <ellipse
        cx="82"
        cy="38"
        rx="5.5"
        ry="15"
        transform="rotate(10 82 38)"
        fill="#FFD1E8"
      />
      <circle cx="64" cy="75" r="32" fill="#FFFDF9" />
      <ellipse cx="44" cy="80" rx="6" ry="3.8" fill="#FFD1E8" />
      <ellipse cx="84" cy="80" rx="6" ry="3.8" fill="#FFD1E8" />
      <circle cx="52" cy="71" r="4" fill="#4F2991" />
      <circle cx="53.4" cy="69.6" r="1.4" fill="#FFFFFF" />
      <circle cx="76" cy="71" r="4" fill="#4F2991" />
      <circle cx="77.4" cy="69.6" r="1.4" fill="#FFFFFF" />
      <ellipse cx="64" cy="77" rx="3" ry="2" fill="#F47BB7" />
      <path
        d="M59 81 C61 84, 63 84, 64 81 C65 84, 67 84, 69 81"
        stroke="#6535B8"
        strokeWidth="2.3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M104 20 L106.8 27.2 L114 30 L106.8 32.8 L104 40 L101.2 32.8 L94 30 L101.2 27.2 Z"
        fill="#FFF8EB"
      />
      <circle cx="24" cy="30" r="3.5" fill="#FFF8EB" opacity="0.9" />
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
