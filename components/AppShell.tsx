"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { Sidebar } from "@/components/layout/Sidebar";
import { AudioBar } from "@/components/layout/AudioBar";
import { SnowField } from "@/components/layout/SnowField";
import { TopBar } from "@/components/layout/TopBar";
import { Landing } from "@/components/Landing";
import { useAppStore } from "@/lib/stores/useAppStore";
import { MusicSection } from "@/components/music/MusicSection";
import { VaultSection } from "@/components/vault/VaultSection";
import { ClickerSection } from "@/components/clicker/ClickerSection";
import { CodeSection } from "@/components/code/CodeSection";
import { PredictSection } from "@/components/predict/PredictSection";
import { useAutoTick } from "@/lib/useAutoTick";
import { Providers } from "@/app/providers";
import { Toaster } from "react-hot-toast";

const sections = {
  music: MusicSection,
  vault: VaultSection,
  clicker: ClickerSection,
  code: CodeSection,
  predict: PredictSection,
};

export default function AppShell() {
  return (
    <Providers>
      <Root />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "rgba(26,23,48,0.9)",
            color: "#f5ead6",
            border: "1px solid rgba(255,255,255,0.12)",
            backdropFilter: "blur(12px)",
            fontSize: "13px",
          },
        }}
      />
    </Providers>
  );
}

// Gate: show the landing page until a wallet connects, then the app.
function Root() {
  const account = useCurrentAccount();

  return (
    <AnimatePresence mode="wait">
      {account ? (
        <motion.div
          key="app"
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Shell />
        </motion.div>
      ) : (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4 }}
        >
          <Landing />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Shell() {
  const active = useAppStore((s) => s.activeModule);
  useAutoTick();
  const Section = sections[active];

  return (
    <main className="relative z-10 flex min-h-screen">
      <SnowField />
      <Sidebar />
      <TopBar />

      <div className="flex-1 pl-20 pr-6 pb-28 pt-24">
        <div className="mx-auto max-w-6xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <Section />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <AudioBar />
    </main>
  );
}
