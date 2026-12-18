"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { BuildingPhotoField } from "../BuildingPhotoField";
import { useBuildingPhotos, useModalDialog } from "@/hooks";
import { X } from "lucide-react";
import { Button } from "@/components/core";
import { ApiClientError } from "@/services/http";
import { TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { BuildingInput } from "@/types";
import type { BuildingDialogProps } from "./BuildingDialog.interface";

export function BuildingDialog({ open, building, floorsOnly, onClose, onSave }: BuildingDialogProps) {
  const dialog = useModalDialog(open);
  const [error, setError] = useState("");
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale].buildingsPage;
  const [form, setForm] = useState<BuildingInput>(() => ({
    code: building?.code ?? "",
    name: building?.name ?? "",
    address: building?.address ?? "",
    timezone: building?.timezone ?? "Asia/Jakarta",
    floors: building?.floors ?? [t.firstFloor],
  }));
  const storedPhotos = useBuildingPhotos(building?.id);
  const [draftPhotos, setDraftPhotos] = useState<typeof storedPhotos | null>(null);
  const photos = draftPhotos ?? storedPhotos;
  const [processing, setProcessing] = useState(false);
  const [floorDraft, setFloorDraft] = useState("");
  const [saving, setSaving] = useState(false);

  const floors = form.floors.map((floor) => floor.trim());
  if (floorDraft.trim()) floors.push(floorDraft.trim());
  const duplicate = new Set(floors.map((floor) => floor.toLowerCase())).size !== floors.length;
  const invalidFloors = !floors.length || floors.includes("") || duplicate;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || processing || invalidFloors) return;
    setError("");
    setSaving(true);
    try {
      await onSave(
        {
          ...form,
          name: form.name.trim(),
          code: form.code.trim(),
          timezone: form.timezone.trim(),
          address: form.address?.trim() || null,
          floors,
        },
        floorsOnly && building
          ? Object.fromEntries(Object.entries(photos).map(([name, photo]) => {
              const index = building.floors.indexOf(name);
              return [index < 0 ? name : floors[index], photo];
            }))
          : photos,
      );
      onClose();
    } catch (cause) {
      if (cause instanceof ApiClientError && [403, 404].includes(cause.status)) {
        setError(t.forbidden);
      } else {
        setError(floorsOnly || !(cause instanceof Error) ? t.error : cause.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const update = (key: "code" | "name" | "address" | "timezone", value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const addFloor = () => {
    const floor = floorDraft.trim();
    if (!floor || duplicate) return;
    setForm((current) =>
      current.floors.includes(floor)
        ? current
        : { ...current, floors: [...current.floors, floor] },
    );
    setFloorDraft("");
  };
  const handleFloorKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addFloor();
    }
  };

  return (
    <dialog
      ref={dialog}
      className="confirm-dialog"
      aria-labelledby="building-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div className="p-5">
        <h2 id="building-dialog-title" className="text-lg font-semibold text-text-primary">
          {floorsOnly ? t.manageFloors : building ? t.editTitle : t.add}
        </h2>
        <form className="mt-5 space-y-3" onSubmit={(event) => void submit(event)}>
          {floorsOnly ? (
            <p className="text-sm text-text-secondary">{building?.name}</p>
          ) : (
            [
              ["code", t.code],
              ["name", t.name],
              ["address", t.address],
              ["timezone", t.timezone],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="block space-y-1.5 text-xs font-medium text-text-secondary"
            >
              {label}
              <input
                required={key !== "address"}
                maxLength={
                  key === "address" ? 255 : key === "code" ? 32 : key === "name" ? 100 : 50
                }
                value={form[key] ?? ""}
                onChange={(event) => update(key, event.target.value)}
                className={`h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active ${key === "code" ? "font-telemetry" : ""}`}
              />
            </label>
          ))}
          <div className="space-y-2">
            <label
              htmlFor="building-floor-draft"
              className="block text-xs font-medium text-text-secondary"
            >
              {t.floors}
            </label>
            <div className="flex gap-2">
              <input
                id="building-floor-draft"
                maxLength={100}
                value={floorDraft}
                onChange={(event) => setFloorDraft(event.target.value)}
                onKeyDown={handleFloorKeyDown}
                placeholder={t.floorPlaceholder}
                className="h-9 min-w-0 flex-1 rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-border-active"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={!floorDraft.trim() || duplicate}
                onClick={addFloor}
              >
                {t.addFloor}
              </Button>
            </div>
            {duplicate && <p role="alert" className="text-signal-crimson">{t.duplicateFloor}</p>}
            {floorsOnly ? (
              <div className="space-y-2">
                <p className="text-xs text-text-secondary">{t.renameHint}</p>
                {form.floors.map((floor, index) => (
                  <input
                    key={index}
                    required
                    disabled={saving}
                    maxLength={100}
                    aria-label={t.floors + " " + (index + 1)}
                    value={floor}
                    onChange={(event) => {
                      const value = event.target.value;
                      setForm((current) => ({
                        ...current,
                        floors: current.floors.map((item, i) => i === index ? value : item),
                      }));
                    }}
                    className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary"
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {form.floors.map((floor) => (
                  <span
                    key={floor}
                    className="inline-flex h-7 items-center gap-1.5 rounded border border-border-subtle bg-bg-primary px-2 font-telemetry text-[11px] text-text-secondary"
                  >
                    {floor}
                    <button
                      type="button"
                      aria-label={`${t.removeFloor}: ${floor}`}
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          floors: current.floors.filter((item) => item !== floor),
                        }))
                      }
                      className="text-text-muted hover:text-text-primary"
                    >
                      <X size={16} strokeWidth={1.75} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
          {!floorsOnly && (
            <fieldset disabled={saving}>
              <BuildingPhotoField
                floors={form.floors}
                photos={photos}
                onChange={setDraftPhotos}
                busy={processing}
                setBusy={setProcessing}
              />
            </fieldset>
          )}
          {error && (
            <p role="alert" className="text-sm text-signal-crimson">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" disabled={saving} onClick={onClose}>
              {t.cancel}
            </Button>
            <Button
              type="submit"
              className="admin-primary"
              disabled={
                saving ||
                processing ||
                !form.name.trim() ||
                !form.code.trim() ||
                !form.timezone.trim() ||
                invalidFloors
              }
            >
              {saving ? t.saving : floorsOnly ? t.saveFloors : t.save}
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
