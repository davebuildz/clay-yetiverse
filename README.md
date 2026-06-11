# CLAY YetiVerse

A unified, lo-fi themed platform for the Sui blockchain — five modules bound by an evolving **Yeti avatar**:

- **Vibes** — music NFT player + collectible mints (simulated Sui testnet tx, "Stored on Walrus" badges)
- **Vault** — SUI staking dashboard with a 12% APY sim and a radial unlock ring around the Yeti
- **Clicker** — idle CLAY-mining game with compounding upgrades, persisted locally
- **Codeberg** — decentralised code upload with a simulated Walrus progress bar + Proof-of-Build commits
- **Predict** — prediction markets with a Deepbook-style depth bar and a positions portfolio

The **Yeti avatar** (top-right, and embedded throughout) evolves through three stages — `basic → evolved → master` — based on a composite **Vibe Score**:

```
vibeScore = staked * 0.5 + clay * 0.01 + commits * 10
```

---

## Tech stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** — custom dark purple/navy theme with soft mint / coral / cream / lilac accents, glassmorphism, film grain
- **Framer Motion** — page transitions, micro-interactions, animated avatar
- **Zustand** (+ persist middleware) — global app, wallet, avatar, clicker, staking, commits, market state
- **@mysten/dapp-kit** + **@mysten/sui.js** — Sui testnet wallet connection and transaction primitives
- **react-hot-toast** — transaction toasts
- **lucide-react** — sidebar + UI icons

Blockchain side-effects (mint, stake, upload, trade) are **simulated** with realistic loading/digest feedback so the frontend is fully functional without a live deploy. The Move contracts for the on-chain pieces live in `/contracts`.

---

## Getting started

Requires Node 18.18+ (Node 20+ recommended).

```bash
# 1. install deps
npm install        # or: pnpm install

# 2. run the dev server
npm run dev        # http://localhost:3000

# 3. production build
npm run build && npm start
```

> If your shell exports `NODE_ENV=production`, run `NODE_ENV=development npm install` so dev tooling (Tailwind, TypeScript) installs.

### Connecting a wallet

Install a Sui wallet (e.g. Sui Wallet / Suiet) set to **testnet**, then click **Connect** in the sidebar footer. Grab test SUI from the [Sui testnet faucet](https://faucet.testnet.sui.io/). The connected address is used as the author for Codeberg commits and gates the simulated transactions.

---

## Project structure

```
app/
  layout.tsx          # server root layout (pure, no providers)
  page.tsx            # force-dynamic server page → ClientPage
  client-page.tsx     # ssr:false dynamic import of the shell
  providers.tsx       # QueryClient + SuiClient + Wallet providers
  not-found.tsx
components/
  AppShell.tsx        # client app: providers + layout + section switch
  layout/             # Sidebar, AudioBar, SnowField, WalletButton
  avatar/             # YetiSVG (3 stages), FloatingAvatar
  music/ vault/ clicker/ code/ predict/   # the five modules
  ui/                 # SectionHeader, Skeleton
lib/
  stores/useAppStore.ts   # Zustand global state (persisted)
  sui/config.ts           # network + package id config
  mock/data.ts            # tracks + markets
  mock/actions.ts         # simulated tx / upload / CID helpers
  useAutoTick.ts          # 1s idle income + reward accrual
contracts/
  Move.toml
  sources/vibe_avatar.move   # evolving on-chain avatar
  sources/vibe_stake.move    # SUI staking primitive
styles/globals.css
```

---

## Move contracts

`/contracts` contains two Move modules (Sui 2024 edition):

- **`vibe_avatar`** — an owned `VibeAvatar` object with `mint` and `sync_score` entry functions; recomputes its stage on-chain from the vibe score.
- **`vibe_stake`** — a `VibeStake` object that locks a `Coin<SUI>` balance with a timestamp; `stake` / `add` / `unstake` entry functions.

To publish to testnet and wire the real package id into the UI:

```bash
cd contracts
sui move build
sui client publish --gas-budget 100000000
# then set NEXT_PUBLIC_VIBE_PACKAGE_ID=<package_id> in .env.local
```

The frontend reads `NEXT_PUBLIC_VIBE_PACKAGE_ID` (see `lib/sui/config.ts`); until set it uses a placeholder and the simulated transaction path.

---

## Notes

- **Walrus** uploads and the **Deepbook** orderbook are intentionally simulated in local state — realistic feedback, no unstable testnet SDK dependency.
- Clicker progress, staking, commits, collected NFTs and positions persist via `localStorage` (Zustand `persist`).
- Primary layout target is 1440px+ desktop; it remains responsive down to mobile.
