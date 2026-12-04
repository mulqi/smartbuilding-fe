"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button, Select, TimePicker } from "@/components/core";
import {
  getDeviceName,
  getScheduleName,
  getZoneName,
  interpolate,
  TRANSLATIONS,
} from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import type {
  ScheduleDay,
  ScheduleTargetType,
  SwitchableDevice,
} from "@/types";
import type { ScheduleDialogProps } from "./ScheduleDialog.interface";

const DAYS: ScheduleDay[] = [
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
  "SAT",
  "SUN",
];
const WEEKDAYS: ScheduleDay[] = ["MON", "TUE", "WED", "THU", "FRI"];
const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export function ScheduleDialog({
  open,
  schedule,
  ...props
}: ScheduleDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <ScheduleDialogForm
          key={schedule?.id ?? "new-schedule"}
          schedule={schedule}
          {...props}
        />
      )}
    </AnimatePresence>
  );
}

function ScheduleDialogForm({
  schedule,
  devices,
  onClose,
  onOpenPhase2,
  onSave,
}: Omit<ScheduleDialogProps, "open">) {
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  const buildingTimezone =
    useBuildingStore((state) => state.building?.timezone) ?? "Asia/Jakarta";
  const lightingDevices = useMemo(
    () =>
      devices.filter(
        (device): device is SwitchableDevice =>
          device.category === "lighting" && device.isAvailable,
      ),
    [devices],
  );
  const zones = useMemo(
    () => Array.from(new Set(lightingDevices.map((device) => device.zone))),
    [lightingDevices],
  );
  const [name, setName] = useState(() =>
    schedule ? getScheduleName(schedule, t) : "",
  );
  const [targetType, setTargetType] = useState<ScheduleTargetType>(
    () => schedule?.targetType ?? "ZONE",
  );
  const [targetId, setTargetId] = useState(
    () =>
      schedule?.targetId ??
      (schedule?.targetType === "DEVICE"
        ? lightingDevices[0]?.id
        : zones[0]) ??
      "",
  );
  const [onTime, setOnTime] = useState(() => schedule?.onTime ?? "07:00");
  const [offTime, setOffTime] = useState(() => schedule?.offTime ?? "22:00");
  const [days, setDays] = useState<ScheduleDay[]>(
    () => schedule?.days ?? DAYS,
  );
  const [error, setError] = useState("");

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  const targetOptions =
    targetType === "ZONE"
      ? zones.map((zone) => ({
          id: zone,
          label: interpolate(t.schedules.zoneOption, {
            zone: getZoneName(zone, t),
            category: t.categories.lighting,
            floor: lightingDevices.find((device) => device.zone === zone)?.floor ?? "",
          }),
        }))
      : lightingDevices.map((device) => ({
          id: device.id,
          label: interpolate(t.schedules.deviceOption, {
            name: getDeviceName(device.id, device.name, t),
            category: t.categories.lighting,
            floor: device.floor,
          }),
        }));

  const setPresetDays = (preset: ScheduleDay[]) => {
    setDays(preset);
    setError("");
  };

  const toggleDay = (day: ScheduleDay) => {
    setDays((current) =>
      current.includes(day)
        ? current.filter((item) => item !== day)
        : DAYS.filter((item) => item === day || current.includes(item)),
    );
    setError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const target = targetOptions.find((option) => option.id === targetId);

    if (!trimmedName) {
      setError(t.schedules.validation.name);
      return;
    }
    if (!target) {
      setError(t.schedules.validation.target);
      return;
    }
    if (!TIME_PATTERN.test(onTime) || !TIME_PATTERN.test(offTime)) {
      setError(t.schedules.validation.time);
      return;
    }
    if (onTime === offTime) {
      setError(t.schedules.validation.differentTimes);
      return;
    }
    if (!days.length) {
      setError(t.schedules.validation.days);
      return;
    }

    onSave({
      name: trimmedName,
      targetType,
      targetId,
      targetLabel: target.label,
      onTime,
      offTime,
      days,
      enabled: schedule?.enabled ?? true,
    });
  };

  return (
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
        aria-labelledby="schedule-dialog-title"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
        className="my-auto w-full max-w-xl rounded-lg border border-border-subtle bg-bg-surface p-5 sm:p-6"
      >
        <h2
          id="schedule-dialog-title"
          className="text-lg font-semibold tracking-tight text-text-primary"
        >
          {schedule ? t.schedules.editTitle : t.schedules.createTitle}
        </h2>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <fieldset>
            <legend className="mb-2 text-xs font-medium text-text-secondary">
              {t.schedules.system}
            </legend>
            <div className="grid grid-cols-3 gap-2">
              <span className="flex min-h-11 flex-col justify-center rounded-md border border-signal-emerald/30 bg-signal-emerald/5 px-2.5">
                <span className="text-xs font-medium text-text-primary">
                  {t.schedules.systemLabels.lighting}
                </span>
                <span className="mt-0.5 font-mono text-[9px] uppercase tracking-wider text-signal-emerald/85">
                  {t.schedules.activeSystem}
                </span>
              </span>
              {(["hvac", "access"] as const).map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => onOpenPhase2(category)}
                  className="flex min-h-11 flex-col justify-center rounded-md border border-border-subtle bg-bg-primary px-2.5 text-left transition-colors hover:border-signal-amber/30 hover:bg-bg-elevated"
                >
                  <span className="text-xs font-medium text-text-secondary">
                    {t.schedules.systemLabels[
                      category === "hvac" ? "climate" : "access"
                    ]}
                  </span>
                  <span className="mt-0.5 font-mono text-[9px] uppercase tracking-wider text-signal-amber/85">
                    {t.schedules.phaseTwo}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

              <div>
                <label
                  htmlFor="schedule-name"
                  className="mb-1.5 block text-xs font-medium text-text-secondary"
                >
                  {t.schedules.name}
                </label>
                <input
                  id="schedule-name"
                  type="text"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setError("");
                  }}
                  placeholder={t.schedules.namePlaceholder}
                  className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-border-active"
                  autoComplete="off"
                />
              </div>

              <fieldset>
                <legend className="mb-2 text-xs font-medium text-text-secondary">
                  {t.schedules.target}
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ["ZONE", t.schedules.targetZone],
                      ["DEVICE", t.schedules.targetDevice],
                    ] as const
                  ).map(([type, label]) => (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={targetType === type}
                      onClick={() => {
                        setTargetType(type);
                        setTargetId(
                          type === "ZONE"
                            ? zones[0] ?? ""
                            : lightingDevices[0]?.id ?? "",
                        );
                        setError("");
                      }}
                      className={`h-9 rounded-md border px-3 text-xs transition-colors ${
                        targetType === type
                          ? "border-border-active bg-bg-elevated text-text-primary"
                          : "border-border-subtle bg-bg-primary text-text-secondary hover:bg-bg-elevated"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor="schedule-target"
                  className="mb-1.5 block text-xs font-medium text-text-secondary"
                >
                  {targetType === "ZONE"
                    ? t.schedules.targetZone
                    : t.schedules.targetDevice}
                </label>
                <Select
                  options={[
                    {
                      value: "",
                      label:
                        targetType === "ZONE"
                          ? t.schedules.selectZone
                          : t.schedules.selectDevice,
                    },
                    ...targetOptions.map((option) => ({
                      value: option.id,
                      label: option.label,
                    })),
                  ]}
                  value={targetId}
                  onChange={(value) => {
                    setTargetId(value);
                    setError("");
                  }}
                  aria-label={
                    targetType === "ZONE"
                      ? t.schedules.targetZone
                      : t.schedules.targetDevice
                  }
                  className="h-10 w-full bg-bg-primary px-3 text-sm"
                />
                {targetType === "DEVICE" && !lightingDevices.length && (
                  <p className="mt-1.5 text-xs text-text-muted">
                    {t.schedules.noDevices}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                    <span className="text-xs font-medium text-text-secondary">
                      {t.schedules.onTime}
                    </span>
                    <span className="font-mono text-[10px] text-text-muted">
                      {buildingTimezone}
                    </span>
                  </div>
                  <TimePicker
                    value={onTime}
                    onChange={(value) => {
                      setOnTime(value);
                      setError("");
                    }}
                    ariaLabel={t.schedules.onTime}
                    hourLabel={t.schedules.hour}
                    minuteLabel={t.schedules.minute}
                  />
                </div>
                <div>
                  <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                    <span className="text-xs font-medium text-text-secondary">
                      {t.schedules.offTime}
                    </span>
                    <span className="font-mono text-[10px] text-text-muted">
                      {buildingTimezone}
                    </span>
                  </div>
                  <TimePicker
                    value={offTime}
                    onChange={(value) => {
                      setOffTime(value);
                      setError("");
                    }}
                    ariaLabel={t.schedules.offTime}
                    hourLabel={t.schedules.hour}
                    minuteLabel={t.schedules.minute}
                  />
                </div>
              </div>

              <fieldset>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <legend className="text-xs font-medium text-text-secondary">
                    {t.schedules.daysOfWeek}
                  </legend>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPresetDays(DAYS)}
                      className="text-[11px] text-text-muted hover:text-text-primary"
                    >
                      {t.schedules.everyDay}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPresetDays(WEEKDAYS)}
                      className="text-[11px] text-text-muted hover:text-text-primary"
                    >
                      {t.schedules.weekdays}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                  {DAYS.map((day) => {
                    const selected = days.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleDay(day)}
                        className={`h-8 rounded-md border px-2 text-xs transition-colors ${
                          selected
                            ? "border-border-active bg-bg-elevated text-text-primary"
                            : "border-border-subtle bg-bg-primary text-text-muted hover:bg-bg-elevated"
                        }`}
                      >
                        {t.schedules.days[day]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {error && (
                <p role="alert" className="text-xs text-signal-crimson">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2 border-t border-border-subtle pt-4">
                <Button type="button" onClick={onClose}>
                  {t.schedules.cancel}
                </Button>
                <Button type="submit" variant="primary">
                  {t.schedules.save}
                </Button>
              </div>
        </form>
      </motion.section>
    </motion.div>
  );
}
