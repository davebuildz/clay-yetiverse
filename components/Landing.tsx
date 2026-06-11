"use client";

import { motion } from "framer-motion";
import { YetiSVG } from "@/components/avatar/YetiSVG";
import { WalletButton } from "@/components/layout/WalletButton";
import { SnowField } from "@/components/layout/SnowField";
import { Music, Vault, MousePointerClick, Code2, TrendingUp } from "lucide-react";

const features = [
  { Icon: Music, title: "Vibes", desc: "Collect lo-fi music NFTs" },
  { Icon: Vault, title: "Vault", desc: "Stake SUI, earn, evolve" },
  { Icon: MousePointerClick, title: "Clicker", desc: "Mine CLAY, idle & compound" },
  { Icon: Code2, title: "Codeberg", desc: "Decentralised code storage" },
  { Icon: TrendingUp, title: "Predict", desc: "Trade outcome markets" },
];

export function Landing() {
  return (
    <main className="relative z-10 grid min-h-screen place-items-center overflow-hidden px-6">
      <SnowField />

      <div className="relative w-full max-w-2xl text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-8 w-fit animate-float"
        >
          <YetiSVG stage="master" size={150} />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-gradient-to-r from-mint via-cream to-lilac bg-clip-text text-5xl font-bold tracking-tight text-transparent md:text-6xl"
        >
          CLAY YetiVerse
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mx-auto mt-4 max-w-lg text-cream/60"
        >
          A unified lo-fi platform on Sui. Music, staking, idle mining,
          decentralised builds, and prediction markets — bound by one Yeti that
          evolves with everything you do.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-8 flex justify-center"
        >
          <WalletButton />
        </motion.div>

        <p className="mt-3 text-xs text-cream/40">
          Connect a Sui testnet wallet to enter.
        </p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-5"
        >
          {features.map(({ Icon, title, desc }) => (
            <div key={title} className="card flex flex-col items-center gap-2 py-4 text-center">
              <Icon size={20} className="text-mint" />
              <div className="text-sm font-medium text-cream">{title}</div>
              <div className="text-[10px] leading-tight text-cream/40">{desc}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </main>
  );
}
