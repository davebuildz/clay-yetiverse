"use client";

import { useEffect } from "react";
import { useAppStore } from "./stores/useAppStore";

// Drives the idle-clicker auto income and staking reward accrual once per second.
export function useAutoTick() {
  const tick = useAppStore((s) => s.tickAuto);
  useEffect(() => {
    const id = setInterval(() => tick(), 1000);
    return () => clearInterval(id);
  }, [tick]);
}
