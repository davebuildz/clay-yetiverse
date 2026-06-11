"use client";

import { Music, Vault, MousePointerClick, Code2, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { useAppStore, type ModuleKey } from "@/lib/stores/useAppStore";

const items: { key: ModuleKey; label: string; Icon: typeof Music }[] = [
  { key: "music", label: "Vibes", Icon: Music },
  { key: "vault", label: "Vault", Icon: Vault },
  { key: "clicker", label: "Clicker", Icon: MousePointerClick },
  { key: "code", label: "Codeberg", Icon: Code2 },
  { key: "predict", label: "Predict", Icon: TrendingUp },
];

export function Sidebar() {
  const active = useAppStore((s) => s.activeModule);
  const setModule = useAppStore((s) => s.setModule);

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-16 flex-col items-center justify-center py-6">
      <div className="glass flex flex-col items-center gap-2 rounded-2xl p-2">
        {items.map(({ key, label, Icon }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              onClick={() => setModule(key)}
              className="group relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors"
              aria-label={label}
            >
              {isActive && (
                <motion.span
                  layoutId="navActive"
                  className="absolute inset-0 rounded-xl bg-mint/20 ring-1 ring-mint/40"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <Icon
                size={20}
                className={`relative z-10 transition-colors ${
                  isActive ? "text-mint" : "text-cream/50 group-hover:text-cream"
                }`}
              />
              <span className="pointer-events-none absolute left-14 z-50 whitespace-nowrap rounded-lg bg-base-700 px-2.5 py-1 text-xs text-cream opacity-0 shadow-glass transition-opacity group-hover:opacity-100">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
