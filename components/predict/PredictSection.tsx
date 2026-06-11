"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MARKETS, type Market } from "@/lib/mock/data";
import { useAppStore } from "@/lib/stores/useAppStore";
import { simulateTx } from "@/lib/mock/actions";

export function PredictSection() {
  const { positions, addPosition, walletAddress } = useAppStore();

  return (
    <div>
      <SectionHeader
        title="Predict"
        subtitle="Trade outcome shares. Orders settle against a simulated Deepbook orderbook."
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          {MARKETS.map((m) => (
            <MarketCard key={m.id} market={m} onTrade={addPosition} wallet={walletAddress} />
          ))}
        </div>

        {/* Portfolio */}
        <div>
          <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-cream/40">
            Portfolio
          </h3>
          {positions.length === 0 ? (
            <div className="card text-center text-sm text-cream/40">
              No open positions. Buy YES or NO to get started.
            </div>
          ) : (
            <div className="space-y-3">
              {positions.map((p, i) => {
                const m = MARKETS.find((x) => x.id === p.marketId);
                return (
                  <div key={i} className="card">
                    <div className="mb-2 line-clamp-2 text-sm text-cream/80">{m?.question}</div>
                    <div className="flex items-center justify-between">
                      <span className={`pill ${p.side === "YES" ? "bg-mint/15 text-mint" : "bg-coral/15 text-coral"}`}>
                        {p.side}
                      </span>
                      <span className="text-sm text-cream">
                        {p.shares.toFixed(1)} shares
                      </span>
                      <span className="text-xs text-cream/40">
                        @ {p.avgPrice.toFixed(2)} SUI
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MarketCard({
  market,
  onTrade,
  wallet,
}: {
  market: Market;
  onTrade: (p: any) => void;
  wallet: string | null;
}) {
  const [amount, setAmount] = useState("10");
  const [busy, setBusy] = useState(false);
  const yesPrice = market.yes;
  const noPrice = 1 - market.yes;

  async function trade(side: "YES" | "NO") {
    if (!wallet) return toast.error("Connect a Sui wallet first");
    const stake = Number(amount);
    if (!stake || stake <= 0) return toast.error("Enter an amount");

    setBusy(true);
    const price = side === "YES" ? market.yes : 1 - market.yes;
    const shares = stake / price;
    const p = simulateTx("predict-trade");
    toast.promise(p, {
      loading: `Submitting ${side} order…`,
      success: `Filled ${shares.toFixed(1)} ${side} shares for ${stake} SUI`,
      error: "Order rejected",
    });
    await p;
    onTrade({ marketId: market.id, side, shares, avgPrice: price });
    setBusy(false);
  }

  return (
    <motion.div whileHover={{ y: -2 }} className="card">
      <div className="mb-4 flex items-start justify-between gap-3">
        <h3 className="text-base font-medium text-cream">{market.question}</h3>
        <span className="pill shrink-0 bg-white/5 text-[10px] text-cream/50">
          Vol {market.volume}
        </span>
      </div>

      {/* depth bar */}
      <div className="mb-1 flex h-2 overflow-hidden rounded-full">
        <div className="bg-mint/70" style={{ width: `${market.depthYes}%` }} />
        <div className="bg-coral/60" style={{ width: `${market.depthNo}%` }} />
      </div>
      <div className="mb-4 flex justify-between text-[10px] text-cream/40">
        <span>Depth {market.depthYes}%</span>
        <span>{market.depthNo}%</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative w-28 shrink-0">
          <input
            type="number"
            value={amount}
            min={0}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-base-900/60 px-3 py-2 pr-10 text-sm text-cream outline-none focus:border-mint/40"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-cream/40">SUI</span>
        </div>
        <button disabled={busy} onClick={() => trade("YES")} className="btn-primary flex-1">
          Yes · {yesPrice.toFixed(2)} SUI
        </button>
        <button disabled={busy} onClick={() => trade("NO")} className="btn-coral flex-1">
          No · {noPrice.toFixed(2)} SUI
        </button>
      </div>
    </motion.div>
  );
}
