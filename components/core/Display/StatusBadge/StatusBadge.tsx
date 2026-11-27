"use client";

import { motion } from "framer-motion";
import { cn, TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { StatusBadgeProps } from "./StatusBadge.interface";

const styles = {
  online: "bg-signal-emerald/10 text-signal-emerald/85",
  syncing: "bg-signal-amber/10 text-signal-amber/85",
  offline: "bg-signal-crimson/10 text-signal-crimson/85",
  soon: "bg-signal-amber/10 text-signal-amber/85",
};

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  const statusLabel = label ?? t.devices[status === "soon" ? "soon" : status];
  const content = (
    <>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {statusLabel}
    </>
  );
  return status === "syncing" ? (
    <motion.span
      animate={{ opacity: [0.55, 1] }}
      transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse" }}
      className={cn("inline-flex items-center gap-1.5 rounded px-2 py-1 text-[10px] font-semibold tracking-[0.08em]", styles[status], className)}
    >
      {content}
    </motion.span>
  ) : (
    <span className={cn("inline-flex items-center gap-1.5 rounded px-2 py-1 text-[10px] font-semibold tracking-[0.08em]", styles[status], className)}>
      {content}
    </span>
  );
}
