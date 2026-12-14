"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { formatLitres, formatPercent } from "@/lib/format";
import type { TankConnectionStatus, TankStatus } from "@/types/dashboard";

interface TankCardProps {
  tank: TankStatus;
}

const STATUS_BADGE_STYLES: Record<
  TankConnectionStatus,
  { badge: string; dot: string }
> = {
  Online: {
    badge:
      "bg-status-online-bg text-status-online border border-status-online-border",
    dot: "bg-status-online",
  },
  Offline: {
    badge: "bg-destructive/10 text-destructive border border-destructive/20",
    dot: "bg-destructive",
  },
  Maintenance: {
    badge:
      "bg-status-warning-bg text-status-warning border border-status-warning/25",
    dot: "bg-status-warning",
  },
};

const WATER_TOP_Y = 94;
const WATER_BOTTOM_Y = 248;
const WATER_MAX_HEIGHT = WATER_BOTTOM_Y - WATER_TOP_Y;

const SCALE_TICKS = [100, 75, 50, 25, 0] as const;

export function TankCard({ tank }: TankCardProps) {
  const rawId = React.useId();
  const uid = rawId.replace(/:/g, "");

  const clampedLevel = Math.max(0, Math.min(100, tank.levelPercent));
  const waterHeight = (clampedLevel / 100) * WATER_MAX_HEIGHT;
  const waterTargetY = WATER_BOTTOM_Y - waterHeight;

  const statusStyle = STATUS_BADGE_STYLES[tank.status];

  return (
    <section className="dashboard-card flex min-h-[420px] flex-col p-5 lg:h-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="size-5"
              aria-hidden="true"
            >
              <path
                d="M7 6.5C7 5.12 9.24 4 12 4s5 1.12 5 2.5V16c0 1.38-2.24 2.5-5 2.5S7 17.38 7 16V6.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M7 11.5c0 1.1 2.24 2 5 2s5-.9 5-2"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M8.5 18.2V20m7-1.8V20M7 20h10"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-bold leading-tight text-foreground">
              {tank.name}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
              {tank.label}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${statusStyle.badge}`}
        >
          <span className={`size-2 rounded-full ${statusStyle.dot}`} />
          {tank.status}
        </span>
      </div>

      {/* Responsive Overhead Tank SVG */}
      <div className="flex w-full flex-1 items-center justify-center">
        <svg
          viewBox="8 44 330 348"
          className="h-auto w-full max-w-[420px]"
          role="img"
          aria-label={`${tank.name} at ${formatPercent(clampedLevel)} (${formatLitres(tank.currentLiters)} of ${formatLitres(tank.capacityLiters)})`}
        >
          <defs>
            <clipPath id={`${uid}-tank-clip`}>
              <path d="M 76 92 C 76 84, 248 84, 248 92 L 248 248 C 248 256, 76 256, 76 248 Z" />
            </clipPath>

            <linearGradient
              id={`${uid}-water-grad`}
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#4CC3FF" />
              <stop offset="45%" stopColor="#2F8CFF" />
              <stop offset="100%" stopColor="#0E76E8" />
            </linearGradient>

            <linearGradient
              id={`${uid}-shell-grad`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#D8E1EC" />
              <stop offset="22%" stopColor="#F8FAFC" />
              <stop offset="55%" stopColor="#FFFFFF" />
              <stop offset="85%" stopColor="#EBF0F6" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>

            <linearGradient
              id={`${uid}-dome-grad`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="35%" stopColor="#F8FAFC" />
              <stop offset="65%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>

            <linearGradient
              id={`${uid}-steel-grad`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>

            <filter
              id={`${uid}-label-shadow`}
              x="-15%"
              y="-15%"
              width="130%"
              height="140%"
            >
              <feDropShadow
                dx="0"
                dy="3"
                stdDeviation="4"
                floodColor="#0F172A"
                floodOpacity="0.12"
              />
            </filter>

            <filter
              id={`${uid}-pad-shadow`}
              x="-10%"
              y="-10%"
              width="120%"
              height="140%"
            >
              <feDropShadow
                dx="0"
                dy="6"
                stdDeviation="6"
                floodColor="#0F172A"
                floodOpacity="0.14"
              />
            </filter>
          </defs>

          {/* Concrete Base Platform */}
          <g filter={`url(#${uid}-pad-shadow)`}>
            <polygon
              points="18,342 162,324 306,342 162,366"
              fill="#E2E8F0"
            />
            <polygon
              points="18,342 162,366 162,377 18,353"
              fill="#CBD5E1"
            />
            <polygon
              points="162,366 306,342 306,353 162,377"
              fill="#94A3B8"
            />
          </g>

          {/* Left Green Bush */}
          <g transform="translate(26, 326)">
            <ellipse cx="18" cy="18" rx="16" ry="7" fill="#15803D" opacity="0.25" />
            <circle cx="10" cy="14" r="8" fill="#16A34A" />
            <circle cx="19" cy="10" r="10" fill="#22C55E" />
            <circle cx="27" cy="15" r="7" fill="#16A34A" />
            <circle cx="17" cy="8" r="5" fill="#4ADE80" />
          </g>

          {/* Right Green Bush */}
          <g transform="translate(264, 324)">
            <ellipse cx="18" cy="18" rx="16" ry="7" fill="#15803D" opacity="0.25" />
            <circle cx="9" cy="15" r="7" fill="#16A34A" />
            <circle cx="18" cy="10" r="9.5" fill="#22C55E" />
            <circle cx="27" cy="14" r="7" fill="#15803D" />
            <circle cx="17" cy="7" r="4.5" fill="#4ADE80" />
          </g>

          {/* Steel-Blue Cross-Braced Stand */}
          <g>
            {/* Rear legs */}
            <path d="M 118 252 L 108 338" stroke="#64748B" strokeWidth="6" strokeLinecap="round" />
            <path d="M 206 252 L 216 338" stroke="#64748B" strokeWidth="6" strokeLinecap="round" />

            {/* Cross bracing */}
            <line x1="94" y1="264" x2="230" y2="338" stroke="#475569" strokeWidth="4.5" />
            <line x1="230" y1="264" x2="94" y2="338" stroke="#475569" strokeWidth="4.5" />
            <line x1="88" y1="296" x2="236" y2="296" stroke="#334155" strokeWidth="5" />

            {/* Front legs */}
            <path d="M 94 252 L 82 346" stroke={`url(#${uid}-steel-grad)`} strokeWidth="8" strokeLinecap="round" />
            <path d="M 230 252 L 242 346" stroke={`url(#${uid}-steel-grad)`} strokeWidth="8" strokeLinecap="round" />

            {/* Footplates */}
            <rect x="74" y="343" width="16" height="5" rx="1.5" fill="#1E293B" />
            <rect x="234" y="343" width="16" height="5" rx="1.5" fill="#1E293B" />
            <rect x="102" y="335" width="12" height="4" rx="1" fill="#475569" />
            <rect x="210" y="335" width="12" height="4" rx="1" fill="#475569" />

            {/* Top collar ring under tank */}
            <path
              d="M 74 250 C 74 260, 250 260, 250 250 L 250 258 C 250 268, 74 268, 74 258 Z"
              fill="#334155"
            />
          </g>

          {/* Side Outlet Pipe */}
          <g>
            <path
              d="M 248 214 L 260 214 Q 266 214 266 220 L 266 340"
              fill="none"
              stroke="#64748B"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M 248 214 L 260 214 Q 266 214 266 220 L 266 340"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <rect x="260" y="337" width="12" height="5" rx="1.5" fill="#475569" />
          </g>

          {/* Tank Domed Top & Cap */}
          <g>
            <path
              d="M 76 92 C 76 62, 248 62, 248 92 Z"
              fill={`url(#${uid}-dome-grad)`}
              stroke="#CBD5E1"
              strokeWidth="1.5"
            />
            {/* Top guardrail / handrail */}
            <path
              d="M 104 68 L 104 54 L 220 54 L 220 68"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="162" y1="54" x2="162" y2="62" stroke="#94A3B8" strokeWidth="2.2" />
            {/* Top hatch */}
            <ellipse cx="162" cy="56" rx="22" ry="6" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
            <rect x="140" y="56" width="44" height="8" fill="#CBD5E1" />
            <ellipse cx="162" cy="64" rx="22" ry="5" fill="#94A3B8" opacity="0.35" />
          </g>

          {/* Tank Cylinder Body Shell */}
          <path
            d="M 76 92 C 76 84, 248 84, 248 92 L 248 248 C 248 256, 76 256, 76 248 Z"
            fill={`url(#${uid}-shell-grad)`}
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />

          {/* Clipped Animated Water Fill */}
          <g clipPath={`url(#${uid}-tank-clip)`}>
            <motion.g
              initial={{ y: WATER_BOTTOM_Y }}
              animate={{ y: waterTargetY }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Water body extending well past bottom */}
              <rect
                x="72"
                y="0"
                width="180"
                height={WATER_MAX_HEIGHT + 40}
                fill={`url(#${uid}-water-grad)`}
              />

              {/* Subtle animated wave along water surface */}
              <motion.path
                d="M 36 0 Q 58 -5 80 0 T 124 0 T 168 0 T 212 0 T 256 0 T 300 0 L 300 18 L 36 18 Z"
                fill="#7DD3FC"
                fillOpacity="0.65"
                animate={{ x: [0, -44, 0] }}
                transition={{
                  duration: 4.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <motion.path
                d="M 36 2 Q 58 6 80 2 T 124 2 T 168 2 T 212 2 T 256 2 T 300 2 L 300 20 L 36 20 Z"
                fill={`url(#${uid}-water-grad)`}
                animate={{ x: [-22, 22, -22] }}
                transition={{
                  duration: 5.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </motion.g>

            {/* Cylindrical specular sheen overlay */}
            <rect
              x="92"
              y="84"
              width="24"
              height="174"
              fill="#FFFFFF"
              fillOpacity="0.16"
            />
          </g>

          {/* Subtle tank shell seam & outline */}
          <path
            d="M 76 92 C 76 84, 248 84, 248 92 L 248 248 C 248 256, 76 256, 76 248 Z"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <path
            d="M 76 132 C 115 138, 209 138, 248 132"
            fill="none"
            stroke="#94A3B8"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />

          {/* Capacity Label near Top of Tank */}
          <g>
            {clampedLevel > 78 ? (
              <rect
                x="120"
                y="98"
                width="84"
                height="32"
                rx="8"
                fill="#FFFFFF"
                fillOpacity="0.88"
              />
            ) : null}
            <text
              x="162"
              y="111"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="500"
              fill="#475569"
            >
              Capacity
            </text>
            <text
              x="162"
              y="126"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill="#0F172A"
            >
              {formatLitres(tank.capacityLiters)}
            </text>
          </g>

          {/* Centered White Rounded Water Level Pill */}
          <g filter={`url(#${uid}-label-shadow)`}>
            <rect
              x="114"
              y="164"
              width="96"
              height="58"
              rx="12"
              fill="#FFFFFF"
            />
            <text
              x="162"
              y="191"
              textAnchor="middle"
              fontSize="22"
              fontWeight="700"
              fill="#0F172A"
            >
              {formatPercent(clampedLevel)}
            </text>
            <text
              x="162"
              y="211"
              textAnchor="middle"
              fontSize="12.5"
              fontWeight="600"
              fill="#334155"
            >
              {formatLitres(tank.currentLiters)}
            </text>
          </g>

          {/* Left Ladder */}
          <g>
            {/* Ladder rails */}
            <path
              d="M 55 344 L 68 78 Q 69 66 80 66 L 92 66"
              fill="none"
              stroke="#475569"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M 67 346 L 80 80 Q 81 70 90 70 L 98 70"
              fill="none"
              stroke="#64748B"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Ladder rungs */}
            {Array.from({ length: 12 }).map((_, index) => {
              const t = index / 11;
              const y = 96 + t * 234;
              const xLeft = 67 - t * 11;
              const xRight = xLeft + 12;
              return (
                <line
                  key={index}
                  x1={xLeft}
                  y1={y}
                  x2={xRight}
                  y2={y}
                  stroke="#475569"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              );
            })}
          </g>

          {/* Right Vertical Scale (100%, 75%, 50%, 25%, 0%) */}
          <g className="text-muted-foreground">
            <line
              x1="286"
              y1={WATER_TOP_Y}
              x2="286"
              y2={WATER_BOTTOM_Y}
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            {SCALE_TICKS.map((tick) => {
              const y = WATER_BOTTOM_Y - (tick / 100) * WATER_MAX_HEIGHT;
              return (
                <g key={tick}>
                  <line
                    x1="280"
                    y1={y}
                    x2="286"
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.7"
                    strokeWidth="1.5"
                  />
                  <text
                    x="293"
                    y={y + 4}
                    fontSize="11.5"
                    fontWeight="600"
                    fill="currentColor"
                  >
                    {tick}%
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </section>
  );
}
