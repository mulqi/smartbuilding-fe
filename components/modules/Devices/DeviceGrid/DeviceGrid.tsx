"use client";

import { AnimatePresence, motion } from "framer-motion";
import { TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import { DeviceCard } from "../DeviceCard";
import type { DeviceGridProps } from "./DeviceGrid.interface";

export function DeviceGrid({ devices, emptyMessage }: DeviceGridProps) {
  const locale = useUiStore((state) => state.locale);
  const fallbackMessage = TRANSLATIONS[locale].devices.empty;
  if (!devices.length) {
    return <p className="rounded-lg border border-dashed border-border-subtle px-5 py-10 text-center text-sm text-text-muted">{emptyMessage ?? fallbackMessage}</p>;
  }
  return (
    <motion.div layout className="grid grid-cols-12 gap-4">
      <AnimatePresence mode="sync" initial={false}>
        {devices.map((device) => (
          <motion.div
            layout
            key={device.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="col-span-12 sm:col-span-6 xl:col-span-4"
          >
            <DeviceCard device={device} />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
