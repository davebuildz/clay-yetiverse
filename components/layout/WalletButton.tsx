"use client";

import { useEffect, useState, useRef } from "react";
import {
  useCurrentAccount,
  useWallets,
  useConnectWallet,
  useDisconnectWallet,
} from "@mysten/dapp-kit";
import { Wallet, LogOut, ChevronDown, Copy, Check } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAppStore } from "@/lib/stores/useAppStore";

export function WalletButton({ compact = false }: { compact?: boolean }) {
  const account = useCurrentAccount();
  const wallets = useWallets();
  const { mutate: connect, isPending } = useConnectWallet();
  const { mutate: disconnect } = useDisconnectWallet();
  const setWalletAddress = useAppStore((s) => s.setWalletAddress);

  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setWalletAddress(account?.address ?? null);
  }, [account, setWalletAddress]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const short = account
    ? `${account.address.slice(0, 6)}…${account.address.slice(-4)}`
    : "";

  function handleConnect(walletName?: string) {
    const list = wallets;
    if (list.length === 0) {
      toast.error("No Sui wallet detected — install Sui Wallet or Suiet");
      return;
    }
    const target = walletName
      ? list.find((w) => w.name === walletName) ?? list[0]
      : list[0];
    connect(
      { wallet: target },
      {
        onSuccess: () => {
          setOpen(false);
          toast.success(`Connected ${target.name}`);
        },
        onError: (e) => toast.error(e.message || "Connection failed"),
      }
    );
  }

  // Connected state — address pill with dropdown
  if (account) {
    return (
      <div ref={ref} className="relative">
        <button
          onClick={() => setOpen((o) => !o)}
          className="btn-ghost gap-2"
        >
          <span className="h-2 w-2 rounded-full bg-mint shadow-glow" />
          <span className="font-mono text-xs">{short}</span>
          <ChevronDown size={14} className={open ? "rotate-180 transition" : "transition"} />
        </button>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="glass-strong absolute right-0 top-12 z-50 w-48 rounded-xl p-1.5"
            >
              <button
                onClick={() => {
                  navigator.clipboard.writeText(account.address);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-cream/80 hover:bg-white/5"
              >
                {copied ? <Check size={14} className="text-mint" /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy address"}
              </button>
              <button
                onClick={() => {
                  disconnect();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-coral hover:bg-white/5"
              >
                <LogOut size={14} /> Disconnect
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Disconnected — connect button (+ wallet picker if multiple)
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => (wallets.length > 1 ? setOpen((o) => !o) : handleConnect())}
        disabled={isPending}
        className={compact ? "btn-ghost gap-2" : "btn-primary gap-2"}
      >
        <Wallet size={15} />
        {isPending ? "Connecting…" : "Connect Wallet"}
      </button>
      <AnimatePresence>
        {open && wallets.length > 1 && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="glass-strong absolute right-0 top-12 z-50 w-52 rounded-xl p-1.5"
          >
            <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-cream/40">
              Choose wallet
            </div>
            {wallets.map((w) => (
              <button
                key={w.name}
                onClick={() => handleConnect(w.name)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-cream/80 hover:bg-white/5"
              >
                {w.icon && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={w.icon} alt="" className="h-4 w-4 rounded" />
                )}
                {w.name}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
