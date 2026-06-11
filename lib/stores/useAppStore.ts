"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ModuleKey = "music" | "vault" | "clicker" | "code" | "predict";

export interface Upgrade {
  id: string;
  name: string;
  desc: string;
  cost: number;
  owned: number;
  multiplier?: number;
  perSecond?: number;
}

export interface Commit {
  id: string;
  title: string;
  cid: string;
  author: string;
  size: number;
  ts: number;
}

export interface Position {
  marketId: string;
  side: "YES" | "NO";
  shares: number;
  avgPrice: number;
}

interface AppState {
  // navigation
  activeModule: ModuleKey;
  setModule: (m: ModuleKey) => void;

  // wallet (mirrors dapp-kit account for convenience)
  walletAddress: string | null;
  setWalletAddress: (a: string | null) => void;

  // staking
  staked: number;
  stake: (amt: number) => void;
  unstake: (amt: number) => void;
  rewards: number;
  claimRewards: () => void;

  // clicker
  clay: number;
  clickPower: number;
  autoRate: number;
  upgrades: Upgrade[];
  addClay: (n: number) => void;
  buyUpgrade: (id: string) => void;
  tickAuto: () => void;

  // code / commits
  commits: Commit[];
  addCommit: (c: Commit) => void;

  // predict
  positions: Position[];
  addPosition: (p: Position) => void;

  // collected music NFTs
  collected: string[];
  collect: (id: string) => void;

  // derived
  vibeScore: () => number;
}

const initialUpgrades: Upgrade[] = [
  { id: "coffee", name: "Coffee Cup", desc: "+1 per click", cost: 50, owned: 0, multiplier: 1 },
  { id: "vinyl", name: "Vinyl Record", desc: "+1 CLAY/sec", cost: 120, owned: 0, perSecond: 1 },
  { id: "amp", name: "Tube Amp", desc: "+3 per click", cost: 400, owned: 0, multiplier: 3 },
  { id: "synth", name: "Analog Synth", desc: "+5 CLAY/sec", cost: 1500, owned: 0, perSecond: 5 },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      activeModule: "music",
      setModule: (m) => set({ activeModule: m }),

      walletAddress: null,
      setWalletAddress: (a) => set({ walletAddress: a }),

      staked: 0,
      rewards: 0,
      stake: (amt) => set((s) => ({ staked: s.staked + amt })),
      unstake: (amt) => set((s) => ({ staked: Math.max(0, s.staked - amt) })),
      claimRewards: () =>
        set((s) => ({ clay: s.clay + Math.floor(s.rewards), rewards: 0 })),

      clay: 0,
      clickPower: 1,
      autoRate: 0,
      upgrades: initialUpgrades,
      addClay: (n) => set((s) => ({ clay: s.clay + n })),
      buyUpgrade: (id) =>
        set((s) => {
          const up = s.upgrades.find((u) => u.id === id);
          if (!up || s.clay < up.cost) return s;
          const upgrades = s.upgrades.map((u) =>
            u.id === id
              ? { ...u, owned: u.owned + 1, cost: Math.round(u.cost * 1.6) }
              : u
          );
          return {
            upgrades,
            clay: s.clay - up.cost,
            clickPower: s.clickPower + (up.multiplier ?? 0),
            autoRate: s.autoRate + (up.perSecond ?? 0),
          };
        }),
      tickAuto: () =>
        set((s) => ({
          clay: s.clay + s.autoRate,
          rewards: s.rewards + s.staked * 0.12 * (1 / 31536000) * 1, // 12% APY/sec
        })),

      commits: [],
      addCommit: (c) => set((s) => ({ commits: [c, ...s.commits].slice(0, 30) })),

      positions: [],
      addPosition: (p) =>
        set((s) => {
          const existing = s.positions.find(
            (x) => x.marketId === p.marketId && x.side === p.side
          );
          if (existing) {
            const totalShares = existing.shares + p.shares;
            const avg =
              (existing.avgPrice * existing.shares + p.avgPrice * p.shares) /
              totalShares;
            return {
              positions: s.positions.map((x) =>
                x === existing ? { ...x, shares: totalShares, avgPrice: avg } : x
              ),
            };
          }
          return { positions: [...s.positions, p] };
        }),

      collected: [],
      collect: (id) =>
        set((s) =>
          s.collected.includes(id)
            ? s
            : { collected: [...s.collected, id] }
        ),

      vibeScore: () => {
        const s = get();
        return Math.floor(s.staked * 0.5 + s.clay * 0.01 + s.commits.length * 10);
      },
    }),
    {
      name: "clay-yetiverse",
      partialize: (s) => ({
        staked: s.staked,
        rewards: s.rewards,
        clay: s.clay,
        clickPower: s.clickPower,
        autoRate: s.autoRate,
        upgrades: s.upgrades,
        commits: s.commits,
        positions: s.positions,
        collected: s.collected,
      }),
    }
  )
);

export type AvatarStage = "basic" | "evolved" | "master";

export function stageFromScore(score: number): AvatarStage {
  if (score >= 500) return "master";
  if (score >= 150) return "evolved";
  return "basic";
}
