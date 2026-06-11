"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore, stageFromScore } from "@/lib/stores/useAppStore";
import { YetiSVG } from "./YetiSVG";

export function FloatingAvatar({ inline = false }: { inline?: boolean }) {
  const staked = useAppStore((s) => s.staked);
  const clay = useAppStore((s) => s.clay);
  const commits = useAppStore((s) => s.commits.length);
  const score = Math.floor(staked * 0.5 + clay * 0.01 + commits * 10);
  const stage = stageFromScore(score);
  const [hover, setHover] = useState(false);

  return (
    <div
      className={inline ? "relative" : "fixed right-6 top-6 z-40"}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <motion.div className="animate-float cursor-pointer">
        <YetiSVG stage={stage} size={inline ? 56 : 92} />
      </motion.div>

      <AnimatePresence>
        {hover && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            className="glass-strong absolute right-0 top-[64px] w-60 rounded-2xl p-4 text-xs"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-semibold text-cream">Vibe Score</span>
              <span className="pill bg-mint/20 text-mint capitalize">{stage}</span>
            </div>
            <div className="mb-3 text-2xl font-bold text-mint">{score}</div>
            <div className="space-y-1 text-cream/70">
              <Row label="Staking × 0.5" value={(staked * 0.5).toFixed(1)} />
              <Row label="CLAY × 0.01" value={(clay * 0.01).toFixed(1)} />
              <Row label="Commits × 10" value={(commits * 10).toFixed(0)} />
            </div>
            <div className="mt-3 border-t border-white/10 pt-2 text-cream/50">
              {stage === "master"
                ? "Master form unlocked."
                : `Next form at ${stage === "basic" ? 150 : 500}.`}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span className="text-cream">{value}</span>
    </div>
  );
}
