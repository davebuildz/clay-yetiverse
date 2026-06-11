"use client";

import { WalletButton } from "./WalletButton";
import { FloatingAvatar } from "@/components/avatar/FloatingAvatar";

export function TopBar() {
  return (
    <div className="fixed right-6 top-5 z-40 flex items-center gap-4">
      <WalletButton compact />
      <FloatingAvatar inline />
    </div>
  );
}
