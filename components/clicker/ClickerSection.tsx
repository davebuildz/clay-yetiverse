"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Coffee, Disc3, Zap, Music2, Check } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useAppStore } from "@/lib/stores/useAppStore";
import { YetiSVG } from "@/components/avatar/YetiSVG";

interface Float { id: number; x: number; amount: number; }
const iconFor: Record<string, typeof Coffee> = {
  coffee: Coffee, vinyl: Disc3, amp: Zap, synth: Music2,
};

export function ClickerSection() {
  const { clay, clickPower, autoRate, upgrades, addClay, buyUpgrade } = useAppStore();
  const [floats, setFloats] = useState<Float[]>([]);
  const [bump, setBump] = useState(0);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      addClay(clickPower);
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = e.clientX - rect.left;
      const id = Date.now() + Math.random();
      setFloats((f) => [...f, { id, x, amount: clickPower }]);
      setBump((b) => b + 1);
      setTimeout(() => setFloats((f) => f.filter((fl) => fl.id !== id)), 900);
    },
    [addClay, clickPower]
  );

  return (
    <div>
      <SectionHeader
        title="Clicker"
        subtitle="Tap the Yeti to mine CLAY. Spend it on upgrades that compound."
        right={
          <div className="text-right">
            <div className="text-3xl font-bold text-mint tabular-nums">{Math.floor(clay)}</div>
            <div className="text-xs text-cream/50">CLAY · {autoRate}/sec · ×{clickPower}/tap</div>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* Clicker stage */}
        <div className="card relative grid min-h-[420px] place-items-center overflow-hidden">
          {/* cosy window backdrop */}
          <div className="pointer-events-none absolute inset-0 opacity-60">
            <div className="absolute inset-x-10 top-10 bottom-24 rounded-3xl border border-white/10 bg-gradient-to-b from-lilac/10 to-transparent" />
            <div className="absolute left-1/2 top-10 h-[calc(100%-136px)] w-px -translate-x-1/2 bg-white/10" />
            <div className="absolute inset-x-10 top-1/2 h-px bg-white/10" />
          </div>

          <AnimatePresence>
            {floats.map((f) => (
              <motion.span
                key={f.id}
                initial={{ opacity: 1, y: 0 }}
                animate={{ opacity: 0, y: -70 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="pointer-events-none absolute top-1/2 z-20 text-lg font-bold text-mint"
                style={{ left: f.x }}
              >
                +{f.amount}
              </motion.span>
            ))}
          </AnimatePresence>

          <motion.button
            onClick={handleClick}
            whileTap={{ scale: 0.9 }}
            animate={{ scale: bump % 2 ? 1.02 : 1 }}
            transition={{ type: "spring", stiffness: 600, damping: 18 }}
            className="relative z-10 grid place-items-center rounded-full p-6 transition-transform"
          >
            <div className="animate-float">
              <YetiSVG stage={clickPower >= 4 ? "master" : clickPower >= 2 ? "evolved" : "basic"} size={200} />
            </div>
          </motion.button>
          <span className="absolute bottom-6 text-xs text-cream/40">Tap the Yeti</span>
        </div>

        {/* Shop */}
        <div>
          <h3 className="mb-3 text-sm font-medium uppercase tracking-wider text-cream/40">Shop</h3>
          <div className="space-y-3">
            {upgrades.map((u) => {
              const Icon = iconFor[u.id] ?? Coffee;
              const afford = clay >= u.cost;
              return (
                <motion.div key={u.id} whileHover={{ x: 2 }} className="card flex items-center gap-4">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/5 ring-1 ring-white/10">
                    <Icon size={18} className="text-lilac" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm font-medium text-cream">
                      {u.name}
                      {u.owned > 0 && (
                        <span className="pill bg-mint/15 text-[10px] text-mint">×{u.owned}</span>
                      )}
                    </div>
                    <div className="truncate text-xs text-cream/50">{u.desc}</div>
                  </div>
                  <button
                    onClick={() => buyUpgrade(u.id)}
                    disabled={!afford}
                    className={afford ? "btn-primary" : "btn-ghost"}
                  >
                    {u.cost} CLAY
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
