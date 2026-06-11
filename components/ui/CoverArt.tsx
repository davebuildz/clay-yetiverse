"use client";

import { useMemo } from "react";

// Deterministic generative cover art — no external image assets needed.
// Each seed produces a stable gradient + geometric "lo-fi" composition.

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PALETTES = [
  ["#9ff5d8", "#c4b5fd", "#12101f"],
  ["#ff9b8a", "#c4b5fd", "#0b0a14"],
  ["#9ff5d8", "#f5ead6", "#1a1730"],
  ["#c4b5fd", "#ff9b8a", "#12101f"],
  ["#f5ead6", "#9ff5d8", "#0b0a14"],
];

export function CoverArt({
  seed,
  className = "",
  rounded = "rounded-xl",
}: {
  seed: string;
  className?: string;
  rounded?: string;
}) {
  const art = useMemo(() => {
    const rnd = mulberry(hash(seed));
    const pal = PALETTES[Math.floor(rnd() * PALETTES.length)];
    const [a, b, bg] = pal;
    const angle = Math.floor(rnd() * 360);
    const shapes = Array.from({ length: 5 }).map(() => ({
      cx: rnd() * 100,
      cy: rnd() * 100,
      r: rnd() * 38 + 12,
      fill: rnd() > 0.5 ? a : b,
      op: rnd() * 0.5 + 0.2,
      kind: rnd() > 0.45 ? "circle" : "rect",
      rot: rnd() * 90,
    }));
    const sun = { cx: rnd() * 60 + 20, cy: rnd() * 40 + 20, r: rnd() * 18 + 14 };
    return { a, b, bg, angle, shapes, sun, id: hash(seed).toString(36) };
  }, [seed]);

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      className={`${rounded} ${className}`}
    >
      <defs>
        <linearGradient id={`g-${art.id}`} gradientTransform={`rotate(${art.angle} 0.5 0.5)`}>
          <stop offset="0%" stopColor={art.a} stopOpacity="0.85" />
          <stop offset="100%" stopColor={art.b} stopOpacity="0.6" />
        </linearGradient>
        <filter id={`blur-${art.id}`}>
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <clipPath id={`clip-${art.id}`}>
          <rect width="100" height="100" />
        </clipPath>
      </defs>

      <g clipPath={`url(#clip-${art.id})`}>
        <rect width="100" height="100" fill={art.bg} />
        <rect width="100" height="100" fill={`url(#g-${art.id})`} opacity="0.5" />

        {/* soft sun/moon */}
        <circle cx={art.sun.cx} cy={art.sun.cy} r={art.sun.r} fill={art.a} opacity="0.5" filter={`url(#blur-${art.id})`} />

        {/* scattered shapes */}
        {art.shapes.map((s, i) =>
          s.kind === "circle" ? (
            <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} opacity={s.op} filter={`url(#blur-${art.id})`} />
          ) : (
            <rect
              key={i}
              x={s.cx - s.r / 2}
              y={s.cy - s.r / 2}
              width={s.r}
              height={s.r}
              fill={s.fill}
              opacity={s.op}
              transform={`rotate(${s.rot} ${s.cx} ${s.cy})`}
              filter={`url(#blur-${art.id})`}
            />
          )
        )}

        {/* horizon line — lo-fi staple */}
        <line x1="0" y1="66" x2="100" y2="66" stroke={art.a} strokeWidth="0.5" opacity="0.5" />
        <line x1="0" y1="72" x2="100" y2="72" stroke={art.b} strokeWidth="0.3" opacity="0.4" />
      </g>
    </svg>
  );
}
