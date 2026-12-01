"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/core";
import { TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { BuildingInput } from "@/types";
import type { BuildingDialogProps } from "./BuildingDialog.interface";

export function BuildingDialog({
  open,
  building,
  onClose,
  onSave,
}: BuildingDialogProps) {
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale].buildingsPage;
  const [form, setForm] = useState<BuildingInput>(() => ({
    code: building?.code ?? "",
    name: building?.name ?? "",
    address: building?.address ?? "",
    timezone: building?.timezone ?? "Asia/Jakarta",
  }));
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSave({ ...form, address: form.address?.trim() || null });
      onClose();
    } catch {
      return;
    } finally {
      setSaving(false);
    }
  };

  const update = (key: keyof BuildingInput, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-80 flex items-center justify-center bg-black/60 p-4"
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
            aria-labelledby="building-dialog-title"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="w-full max-w-lg rounded-lg border border-border-subtle bg-bg-surface p-5"
          >
            <h2 id="building-dialog-title" className="text-lg font-semibold text-text-primary">
              {building ? t.edit : t.add}
            </h2>
            <form className="mt-5 space-y-3" onSubmit={(event) => void submit(event)}>
              {([
                ["code", t.code],
                ["name", t.name],
                ["address", t.address],
                ["timezone", t.timezone],
              ] as const).map(([key, label]) => (
                <label key={key} className="block space-y-1.5 text-xs font-medium text-text-secondary">
                  {label}
                  <input
                    required={key !== "address"}
                    maxLength={key === "address" ? 255 : key === "code" ? 32 : key === "name" ? 100 : 50}
                    value={form[key] ?? ""}
                    onChange={(event) => update(key, event.target.value)}
                    className={`h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active ${key === "code" ? "font-telemetry" : ""}`}
                  />
                </label>
              ))}
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={onClose}>
                  {t.cancel}
                </Button>
                <Button type="submit" variant="primary" disabled={saving}>
                  {t.save}
                </Button>
              </div>
            </form>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
