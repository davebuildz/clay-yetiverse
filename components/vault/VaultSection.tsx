"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useAppStore, stageFromScore } from "@/lib/stores/useAppStore";
import { YetiSVG } from "@/components/avatar/YetiSVG";
import { simulateTx } from "@/lib/mock/actions";

const APY = 12;

export function VaultSection() {
  const { staked, rewards, stake, unstake, claimRewards, walletAddress } = useAppStore();
  const [amount, setAmount] = useState("10");
  const [busy, setBusy] = useState(false);

  const tierTarget = staked >= 100 ? 500 : 100;
  const progress = Math.min(100, (staked / tierTarget) * 100);
  const stage = stageFromScore(Math.floor(staked * 0.5));

  async function run(action: "stake" | "unstake" | "claim") {
    if (!walletAddress) return toast.error("Connect a Sui wallet first");
    const amt = Number(amount);
    if (action !== "claim" && (!amt || amt <= 0)) return toast.error("Enter a valid amount");

    setBusy(true);
    const p = simulateTx(`vibe-${action}`);
    toast.promise(p, {
      loading:
        action === "stake" ? "Locking SUI into Vibe Stake…" :
        action === "unstake" ? "Withdrawing from Vibe Stake…" :
        "Claiming rewards…",
      success:
        action === "stake" ? `Staked ${amt} SUI` :
        action === "unstake" ? `Unstaked ${amt} SUI` :
        "Rewards claimed as CLAY",
      error: "Transaction failed",
    });
    await p;
    if (action === "stake") stake(amt);
    if (action === "unstake") unstake(amt);
    if (action === "claim") claimRewards();
    setBusy(false);
  }

  const ringR = 54;
  const circ = 2 * Math.PI * ringR;

  return (
    <div>
      <SectionHeader
        title="Vault"
        subtitle="Stake SUI into a Vibe Stake object. Earn a steady 12% APY and evolve your Yeti."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        {/* Avatar + ring */}
        <div className="card flex flex-col items-center justify-center py-10">
          <div className="relative grid place-items-center">
            <svg width="160" height="160" className="-rotate-90">
              <circle cx="80" cy="80" r={ringR} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
              <circle
                cx="80" cy="80" r={ringR} fill="none"
                stroke="url(#ring)" strokeWidth="6" strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={circ - (progress / 100) * circ}
                style={{ transition: "stroke-dashoffset 0.6s ease" }}
              />
              <defs>
                <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#9ff5d8" />
                  <stop offset="100%" stopColor="#c4b5fd" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute">
              <YetiSVG stage={stage} size={84} />
            </div>
          </div>
          <div className="mt-4 text-center">
            <div className="text-xs uppercase tracking-wider text-cream/40">Unlock progress</div>
            <div className="text-lg font-semibold text-mint">{progress.toFixed(0)}%</div>
            <div className="mt-1 text-xs capitalize text-cream/50">Tier: {stage}</div>
          </div>
        </div>

        {/* Dashboard */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Stat label="Staked" value={`${staked.toFixed(2)} SUI`} accent="mint" />
            <Stat label="APY" value={`${APY}%`} accent="lilac" />
            <Stat label="Pending Rewards" value={`${rewards.toFixed(4)} CLAY`} accent="coral" />
            <Stat label="Daily Est." value={`${((staked * APY) / 100 / 365).toFixed(4)} SUI`} accent="mint" />
          </div>

          <div className="card">
            <label className="mb-2 block text-xs uppercase tracking-wider text-cream/40">
              Amount (SUI)
            </label>
            <input
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-base-900/60 px-4 py-2.5 text-cream outline-none focus:border-mint/40"
            />
            <div className="mt-4 flex flex-wrap gap-3">
              <button disabled={busy} onClick={() => run("stake")} className="btn-primary flex-1">Stake</button>
              <button disabled={busy} onClick={() => run("unstake")} className="btn-ghost flex-1">Unstake</button>
              <button disabled={busy} onClick={() => run("claim")} className="btn-coral flex-1">Claim Rewards</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent: string }) {
  const color = accent === "mint" ? "text-mint" : accent === "lilac" ? "text-lilac" : "text-coral";
  return (
    <div className="card">
      <div className="text-xs uppercase tracking-wider text-cream/40">{label}</div>
      <div className={`mt-1 text-xl font-semibold ${color}`}>{value}</div>
    </div>
  );
}
