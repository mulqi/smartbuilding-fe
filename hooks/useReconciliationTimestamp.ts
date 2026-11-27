"use client";

import { useEffect, useState } from "react";
import { formatElapsedTime, interpolate, TRANSLATIONS } from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";

export function useReconciliationTimestamp() {
  const lastReconciledAt = useBuildingStore(
    (state) => state.lastReconciledAt,
  );
  const locale = useUiStore((state) => state.locale);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (lastReconciledAt === null) return;

    const updateTime = () => setNow(Date.now());
    updateTime();
    const intervalId = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(intervalId);
  }, [lastReconciledAt]);

  const messages = TRANSLATIONS[locale].reconciliation;
  if (lastReconciledAt === null) return messages.waiting;

  return interpolate(messages.lastReconciled, {
    elapsed: formatElapsedTime(lastReconciledAt, now ?? lastReconciledAt),
  });
}
