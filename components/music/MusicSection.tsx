"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Play, Check, Waves } from "lucide-react";
import toast from "react-hot-toast";
import { TRACKS } from "@/lib/mock/data";
import { CoverArt } from "@/components/ui/CoverArt";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useAppStore } from "@/lib/stores/useAppStore";
import { simulateTx } from "@/lib/mock/actions";

export function MusicSection() {
  const featured = TRACKS[0];
  const collected = useAppStore((s) => s.collected);
  const collect = useAppStore((s) => s.collect);
  const wallet = useAppStore((s) => s.walletAddress);
  const [minting, setMinting] = useState<string | null>(null);

  async function handleCollect(id: string, title: string) {
    if (!wallet) {
      toast.error("Connect a Sui wallet first");
      return;
    }
    if (collected.includes(id)) return;
    setMinting(id);
    const p = simulateTx("mint-nft");
    toast.promise(p, {
      loading: `Minting "${title}" on testnet…`,
      success: "Collected — NFT minted",
      error: "Mint failed",
    });
    await p;
    collect(id);
    setMinting(null);
  }

  return (
    <div>
      <SectionHeader
        title="Vibes"
        subtitle="Collect lo-fi music NFTs. Each master is pinned on Walrus."
      />

      {/* Featured */}
      <div className="card mb-8 flex flex-col gap-6 md:flex-row md:items-center">
        <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-2xl md:w-56">
          <CoverArt seed={featured.id} className="absolute inset-0 h-full w-full" rounded="rounded-2xl" />
          <div className="absolute inset-0 grid place-items-center">
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              className="grid h-16 w-16 place-items-center rounded-full bg-base-900/60 backdrop-blur-sm ring-1 ring-white/20"
            >
              <Play size={26} className="ml-1 text-mint" />
            </motion.button>
          </div>
        </div>
        <div className="flex-1">
          <span className="pill bg-lilac/15 text-lilac">Now Featured</span>
          <h2 className="mt-3 text-3xl font-semibold text-cream">{featured.title}</h2>
          <p className="mt-1 text-cream/60">{featured.artist}</p>
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={() => handleCollect(featured.id, featured.title)}
              disabled={minting === featured.id}
              className="btn-primary"
            >
              {collected.includes(featured.id) ? (
                <><Check size={15} /> Collected</>
              ) : minting === featured.id ? (
                "Minting…"
              ) : (
                "Collect NFT"
              )}
            </button>
            <span className="pill bg-white/5 text-cream/60">
              <Waves size={12} className="text-mint" /> Stored on Walrus
            </span>
          </div>
        </div>
      </div>

      {/* Trending */}
      <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-cream/40">
        Trending tracks
      </h3>
      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
        {TRACKS.map((t) => {
          const isMinting = minting === t.id;
          const got = collected.includes(t.id);
          return (
            <motion.div
              key={t.id}
              whileHover={{ y: -4 }}
              className="card w-52 shrink-0"
            >
              <div className="relative mb-3 aspect-square overflow-hidden rounded-xl">
                <CoverArt seed={t.id} className="absolute inset-0 h-full w-full" />
                <span className="pill absolute left-2 top-2 bg-base-900/60 text-[10px] text-cream/70 backdrop-blur-sm">
                  <Waves size={10} className="text-mint" /> Walrus
                </span>
              </div>
              <div className="truncate text-sm font-medium text-cream">{t.title}</div>
              <div className="mb-3 truncate text-xs text-cream/50">{t.artist}</div>
              <button
                onClick={() => handleCollect(t.id, t.title)}
                disabled={isMinting || got}
                className={got ? "btn-ghost w-full" : "btn-primary w-full"}
              >
                {got ? (
                  <><Check size={14} /> Collected</>
                ) : isMinting ? (
                  "Minting…"
                ) : (
                  "Collect"
                )}
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
