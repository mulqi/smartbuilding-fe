"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { BuildingPhotoField } from "../BuildingPhotoField";
import { useBuildingPhotos, useModalDialog } from "@/hooks";
import { X } from "lucide-react";
import { Button } from "@/components/core";
import { ApiClientError } from "@/services/http";
import { TRANSLATIONS, type TranslationDictionary } from "@/lib";
import { useUiStore } from "@/store";
import type { BuildingInput } from "@/types";
import type { BuildingDialogProps } from "./BuildingDialog.interface";

function floorUsage(details: unknown, labels: TranslationDictionary["buildingsPage"]["floorUsage"]) {
  if (!details || typeof details !== "object") return "";
  const usage = details as Record<string, unknown>;
  const lines: string[] = [];
  if (Array.isArray(usage.floors)) {
    const names = usage.floors.filter((name) => typeof name === "string" && name.trim());
    if (names.length) lines.push(labels.floors + ": " + names.join(", "));
  }
  for (const key of ["devices", "nodes", "activeSchedules"] as const) {
    const count = usage[key];
    if (typeof count === "number" && Number.isSafeInteger(count) && count > 0) {
      lines.push(labels[key] + ": " + count);
    }
  }
  return lines.join(" · ");
}

export function BuildingDialog({
  open,
  building,
  floorsOnly,
  allBuildings,
  onClose,
  onSave,
}: BuildingDialogProps) {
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
  const {
    photos: storedPhotos,
    loading,
    failed,
  } = useBuildingPhotos(floorsOnly ? undefined : building?.id);
  const [origins, setOrigins] = useState<(string | null)[]>(building?.floors ?? []);
  const [draftPhotos, setDraftPhotos] = useState<typeof storedPhotos | null>(null);
  const photos = draftPhotos ?? storedPhotos;
  const [processing, setProcessing] = useState(false);
  const [floorDraft, setFloorDraft] = useState("");
  const [saving, setSaving] = useState(false);

  const floors = form.floors.map((floor) => floor.trim());
  if (floorDraft.trim()) floors.push(floorDraft.trim());
  const duplicate = new Set(floors.map((floor) => floor.toLowerCase())).size !== floors.length;
  const invalidFloors = floorsOnly && (!floors.length || floors.includes("") || duplicate);
  const disabled =
    saving ||
    processing ||
    loading ||
    invalidFloors ||
    (!floorsOnly &&
      (!form.name.trim() || (allBuildings && (!form.code.trim() || !form.timezone.trim()))));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;
    setError("");
    setSaving(true);
    try {
      const targets = new Set([...Object.keys(storedPhotos), ...Object.keys(photos)]);
      const changes = [...targets]
        .filter((key) => storedPhotos[key] !== photos[key])
        .map((floor) => Object.hasOwn(photos, floor)
          ? { floor, filename: "photo.webp", data: photos[floor] }
          : { floor, data: null },
        );
      if (JSON.stringify(changes).length > 8_000_000) {
        setError(t.photoLimit);
        return;
      }
      await onSave({
        ...form,
        name: form.name.trim(),
        code: form.code.trim(),
        timezone: form.timezone.trim(),
        address: form.address?.trim() || null,
        floors,
        removedFloors: floorsOnly
          ? building?.floors.filter((name) => !origins.includes(name))
          : undefined,
        photos: changes.length ? changes : undefined,
      });
      onClose();
    } catch (cause) {
      if (!(cause instanceof ApiClientError)) {
        setError(t.error);
      } else if (cause.status === 409 && cause.code === "FLOOR_IN_USE") {
        const usage = floorUsage(cause.details, t.floorUsage);
        setError([t.floorInUse, usage].filter(Boolean).join("\n"));
      } else if (cause.code === "BUILDING_CHANGED") {
        setError(t.floorsChanged);
      } else {
        setError([403, 404].includes(cause.status) ? t.forbidden : t.error);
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
    setForm((current) => ({ ...current, floors: [...current.floors, floor] }));
    setOrigins((current) => [...current, null]);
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
            (
              [
                ["code", t.code],
                ["name", t.name],
                ["address", t.address],
                ["timezone", t.timezone],
              ] as const
            )
              .filter(([key]) => allBuildings || key === "name")
              .map(([key, label]) => (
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
              ))
          )}
          {floorsOnly && (
            <fieldset disabled={saving} className="space-y-2">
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
              {duplicate && (
                <p role="alert" className="text-signal-crimson">
                  {t.duplicateFloor}
                </p>
              )}
              <div className="space-y-2">
                <p className="text-xs text-text-secondary">{t.renameHint}</p>
                {form.floors.map((floor, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      required
                      disabled={saving}
                      maxLength={100}
                      aria-label={t.floors + " " + (index + 1)}
                      value={floor}
                      onChange={(event) => {
                        const value = event.target.value;
                        setForm((current) => ({
                          ...current,
                          floors: current.floors.map((item, i) => (i === index ? value : item)),
                        }));
                      }}
                      className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      aria-label={t.removeFloor + " " + floor}
                      onClick={() => {
                        setForm((current) => ({
                          ...current,
                          floors: current.floors.filter((_, i) => i !== index),
                        }));
                        setOrigins((current) => current.filter((_, i) => i !== index));
                      }}
                    >
                      <X size={16} strokeWidth={1.75} />
                    </Button>
                  </div>
                ))}
              </div>
            </fieldset>
          )}
          {!floorsOnly && (
            <fieldset disabled={saving || loading || failed}>
              {failed && <p role="alert">{TRANSLATIONS[locale].buildingPhotos.storageError}</p>}
              <BuildingPhotoField
                floors={building?.floors ?? []}
                photos={photos}
                onChange={setDraftPhotos}
                busy={processing}
                setBusy={setProcessing}
              />
            </fieldset>
          )}
          {error && (
            <p role="alert" className="whitespace-pre-line break-words text-sm text-signal-crimson">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" disabled={saving} onClick={onClose}>
              {t.cancel}
            </Button>
            <Button type="submit" className="admin-primary" disabled={disabled}>
              {saving ? t.saving : floorsOnly ? t.saveFloors : t.save}
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
