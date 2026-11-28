"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/core";
import {
  FLOORS,
  getDeviceName,
  getFloorLabel,
  getZoneName,
  TRANSLATIONS,
} from "@/lib";
import { useUiStore } from "@/store";
import type { DeleteDeviceModalProps } from "./DeleteDeviceModal.interface";

export function DeleteDeviceModal({
  device,
  open,
  onClose,
  onConfirm,
}: DeleteDeviceModalProps) {
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open, onClose]);

  return mounted
    ? createPortal(
        <AnimatePresence>
          {open && device && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-bg-primary/80 p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
              }}
            >
              <motion.section
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-device-title"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="my-auto w-full max-w-105 rounded-lg border border-border-subtle bg-bg-surface p-5 sm:p-6"
              >
                <h2
                  id="delete-device-title"
                  className="text-lg font-semibold tracking-tight text-text-primary"
                >
                  {t.deleteDevice.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-text-secondary">
                  {t.deleteDevice.advisory}
                </p>

                <div className="mt-5 rounded-md border border-border-subtle bg-bg-primary p-4">
                  <p className="truncate text-sm font-medium text-text-primary">
                    {getDeviceName(device.id, device.name, t)}
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">
                    {t.categories[device.category]} ·{" "}
                    {getFloorLabel(FLOORS[device.floor] ?? FLOORS[0], t)} ·{" "}
                    {getZoneName(device.zone, t)}
                  </p>
                  <div className="mt-3 border-t border-border-subtle pt-3">
                    <p className="mb-1 text-[10px] uppercase tracking-wider text-text-muted">
                      {t.deleteDevice.wiringLabel}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-text-muted">
                      {device.nodeCode}
                    </p>
                    <p className="mt-1 text-[10px] leading-4 text-text-muted">
                      {t.deleteDevice.wiringNotConfigured}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <Button type="button" variant="secondary" onClick={onClose}>
                    {t.deleteDevice.cancel}
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => onConfirm(device.id)}
                  >
                    {t.deleteDevice.confirm}
                  </Button>
                </div>
              </motion.section>
            </motion.div>
          )}
        </AnimatePresence>,
      document.body,
    )
    : null;
}
