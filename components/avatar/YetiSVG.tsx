"use client";

import { motion } from "framer-motion";
import type { AvatarStage } from "@/lib/stores/useAppStore";

interface Props {
  stage: AvatarStage;
  size?: number;
  className?: string;
}

const palette: Record<AvatarStage, { glow: string; line: string; fill: string; accent: string }> = {
  basic: { glow: "#c4b5fd", line: "#c4b5fd", fill: "#1a1730", accent: "#9ff5d8" },
  evolved: { glow: "#9ff5d8", line: "#9ff5d8", fill: "#12101f", accent: "#ff9b8a" },
  master: { glow: "#ff9b8a", line: "#f5ead6", fill: "#0b0a14", accent: "#9ff5d8" },
};

// Clean vector silhouette of a yeti — glowing line-art, not cartoonish.
export function YetiSVG({ stage, size = 120, className }: Props) {
  const c = palette[stage];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      style={{ filter: `drop-shadow(0 0 10px ${c.glow}66)` }}
    >
      <defs>
        <linearGradient id={`body-${stage}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c.fill} />
          <stop offset="100%" stopColor="#000" stopOpacity="0.6" />
        </linearGradient>
        <radialGradient id={`aura-${stage}`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={c.glow} stopOpacity="0.25" />
          <stop offset="100%" stopColor={c.glow} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* aura */}
      <circle cx="60" cy="58" r="52" fill={`url(#aura-${stage})`} />

      {/* body silhouette */}
      <path
        d="M60 18c-16 0-27 11-27 27 0 9 3 14 3 22 0 10-6 14-6 24 0 6 5 9 12 9h36c7 0 12-3 12-9 0-10-6-14-6-24 0-8 3-13 3-22 0-16-11-27-27-27z"
        fill={`url(#body-${stage})`}
        stroke={c.line}
        strokeWidth="1.6"
      />

      {/* face plate */}
      <ellipse cx="60" cy="52" rx="17" ry="19" fill="#000" fillOpacity="0.35" stroke={c.line} strokeWidth="1" />

      {/* eyes */}
      <motion.circle
        cx="53" cy="50" r="2.6" fill={c.accent}
        animate={{ opacity: [1, 0.4, 1] }}
        transition={{ duration: 3.5, repeat: Infinity }}
      />
      <motion.circle
        cx="67" cy="50" r="2.6" fill={c.accent}
        animate={{ opacity: [1, 0.4, 1] }}
        transition={{ duration: 3.5, repeat: Infinity, delay: 0.2 }}
      />

      {/* horns appear at evolved+ */}
      {stage !== "basic" && (
        <>
          <path d="M44 30c-5-4-9-3-11-8 6 1 10 2 13 6z" fill={c.accent} stroke={c.line} strokeWidth="1" />
          <path d="M76 30c5-4 9-3 11-8-6 1-10 2-13 6z" fill={c.accent} stroke={c.line} strokeWidth="1" />
        </>
      )}

      {/* crown / energy lines at master */}
      {stage === "master" && (
        <>
          <motion.path
            d="M40 22l6-10 6 8 8-12 8 12 6-8 6 10"
            stroke={c.accent}
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2.4, repeat: Infinity }}
          />
          <circle cx="60" cy="86" r="3" fill={c.accent} />
        </>
      )}

      {/* chest sigil grows with stage */}
      <circle
        cx="60"
        cy="80"
        r={stage === "basic" ? 3 : stage === "evolved" ? 5 : 7}
        fill="none"
        stroke={c.accent}
        strokeWidth="1.4"
        opacity="0.8"
      />
    </svg>
  );
}
