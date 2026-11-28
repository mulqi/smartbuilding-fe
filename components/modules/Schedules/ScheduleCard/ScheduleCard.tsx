"use client";

import { ArrowRight, Pencil, Trash2 } from "lucide-react";
import {
  getDeviceName,
  getScheduleName,
  getZoneName,
  TRANSLATIONS,
} from "@/lib";
import { useUiStore } from "@/store";
import type { ScheduleDay } from "@/types";
import { Button, PanelCard, TactileSwitch } from "@/components/core";
import type { ScheduleCardProps } from "./ScheduleCard.interface";

const DAYS: ScheduleDay[] = [
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
  "SAT",
  "SUN",
];

export function ScheduleCard({
  schedule,
  onEdit,
  onDelete,
  onToggle,
}: ScheduleCardProps) {
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  const targetLabel =
    schedule.targetType === "ZONE"
      ? getZoneName(schedule.targetId, t)
      : getDeviceName(schedule.targetId, schedule.targetLabel, t);
  const scheduleName = getScheduleName(schedule, t);
  const daysSummary =
    schedule.days.length === DAYS.length
      ? t.schedules.everyDay
      : schedule.days.length === 5 &&
          DAYS.slice(0, 5).every((day) => schedule.days.includes(day))
        ? t.schedules.weekdays
        : schedule.days.map((day) => t.schedules.days[day]).join(" ");

  return (
    <PanelCard className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-medium text-text-primary">
            {scheduleName}
          </h2>
          <p className="mt-1 truncate font-mono text-[10px] uppercase tracking-wider text-text-muted">
            {t.categories.lighting} ·{" "}
            {t.schedules.targetTypes[schedule.targetType]} · {targetLabel}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`${t.schedules.editAction}: ${scheduleName}`}
            title={t.schedules.editAction}
            onClick={() => onEdit(schedule)}
            className="h-8 w-8 px-0"
          >
            <Pencil size={15} className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`${t.schedules.deleteAction}: ${scheduleName}`}
            title={t.schedules.deleteAction}
            onClick={() => onDelete(schedule.id)}
            className="h-8 w-8 px-0 text-text-muted hover:text-signal-crimson"
          >
            <Trash2 size={15} className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
        <span className="text-lg font-semibold tracking-tight text-text-primary">
          {schedule.onTime}
        </span>
        <span className="text-[10px] tracking-wider text-text-muted">
          {t.schedules.on}
        </span>
        <ArrowRight
          size={14}
          className="mx-1 h-3.5 w-3.5 shrink-0 text-text-muted"
          aria-hidden="true"
          strokeWidth={1.75}
        />
        <span className="text-lg font-semibold tracking-tight text-text-primary">
          {schedule.offTime}
        </span>
        <span className="text-[10px] tracking-wider text-text-muted">
          {t.schedules.off}
        </span>
      </div>

      <div
        role="group"
        aria-label={t.schedules.daysOfWeek}
        className="flex items-center gap-1.5"
      >
        {DAYS.map((day) => {
          const isActive = schedule.days.includes(day);
          return (
            <span
              key={day}
              role="img"
              title={t.schedules.days[day]}
              aria-label={t.schedules.days[day]}
              className={`flex h-7 w-7 items-center justify-center rounded border font-mono text-[10px] ${
                isActive
                  ? "border-border-active bg-bg-elevated text-text-primary"
                  : "border-border-subtle bg-bg-primary text-text-muted"
              }`}
            >
              {t.schedules.dayInitials[day]}
            </span>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-3">
        <div className="flex items-center gap-2">
          <TactileSwitch
            checked={schedule.enabled}
            label={`${schedule.enabled ? t.schedules.enabled : t.schedules.disabled}: ${scheduleName}`}
            onCheckedChange={(enabled) => onToggle(schedule.id, enabled)}
          />
          <span className="text-xs text-text-secondary">
            {schedule.enabled ? t.schedules.enabled : t.schedules.disabled}
          </span>
        </div>
        <span className="text-right font-mono text-[10px] tracking-wide text-text-muted">
          {daysSummary}
        </span>
      </div>
    </PanelCard>
  );
}
