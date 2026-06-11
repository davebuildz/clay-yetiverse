"use client";

import dynamic from "next/dynamic";

// dapp-kit relies on browser-only wallet APIs and React context that cannot be
// prerendered on the server, so the entire shell is loaded client-side only.
const AppShell = dynamic(() => import("@/components/AppShell"), {
  ssr: false,
  loading: () => (
    <div className="grid min-h-screen place-items-center text-cream/40">
      <div className="animate-pulse text-sm">Loading the YetiVerse…</div>
    </div>
  ),
});

export default function ClientPage() {
  return <AppShell />;
}
