"use client";

import { ArrowRight, Pencil } from "lucide-react";
import { PanelCard } from "@/components/core";
import { TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { ScheduleDay } from "@/types";
import type { SchedulePreviewCardProps } from "./SchedulePreviewCard.interface";

const DAYS: ScheduleDay[] = [
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
  "SAT",
  "SUN",
];

export function SchedulePreviewCard({
  category,
  onTime,
  offTime,
  days,
  onSelect,
}: SchedulePreviewCardProps) {
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  const preview =
    t.schedules.phaseTwoPreviews[
      category === "hvac" ? "climate" : "access"
    ];
  const systemLabel =
    category === "hvac"
      ? t.schedules.previewCategories.climate
      : t.schedules.previewCategories.access;
  const dayList = days.map((day) => t.schedules.days[day]).join(", ");
  const cardLabel = `${preview.title}. ${systemLabel} · ${t.schedules.phaseTwo} · ${preview.target}. ${onTime} ${t.schedules.on} · ${offTime} ${t.schedules.off}. ${dayList}. ${t.schedules.openPhaseTwo}`;

  return (
    <PanelCard className="group relative overflow-hidden transition-colors hover:border-border-active">
      <button
        type="button"
        aria-label={cardLabel}
        onClick={onSelect}
        className="absolute inset-0 z-0 rounded-lg border-0 bg-transparent focus-visible:outline-2 focus-visible:outline-border-active"
      />
      <div className="relative z-10 pointer-events-none flex flex-col gap-4">
        <span className="flex items-start justify-between gap-3">
          <span className="min-w-0">
            <span
              role="heading"
              aria-level={2}
              className="block truncate text-sm font-medium text-text-primary"
            >
              {preview.title}
            </span>
            <span className="mt-1 block truncate font-mono text-[10px] uppercase tracking-wider text-text-muted">
              {systemLabel}
              <span aria-hidden="true"> · </span>
              <span className="text-signal-amber/85">
                {t.schedules.phaseTwo}
              </span>
              <span aria-hidden="true"> · </span>
              {preview.target}
            </span>
          </span>
        </span>

        <span className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
          <span className="text-lg font-semibold tracking-tight text-text-primary">
            {onTime}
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
            {offTime}
          </span>
          <span className="text-[10px] tracking-wider text-text-muted">
            {t.schedules.off}
          </span>
        </span>

        <span
          role="group"
          aria-label={t.schedules.daysOfWeek}
          className="flex items-center gap-1.5"
        >
          {DAYS.map((day) => {
            const isActive = days.includes(day);
            return (
              <span
                key={day}
                role="img"
                title={t.schedules.days[day]}
                aria-label={t.schedules.days[day]}
                className={`flex h-7 w-7 items-center justify-center rounded border font-mono text-[10px] ${
                  isActive
                    ? "border-signal-amber/25 bg-signal-amber/5 text-text-secondary"
                    : "border-border-subtle bg-bg-primary text-text-muted"
                }`}
              >
                {t.schedules.dayInitials[day]}
              </span>
            );
          })}
        </span>

        <span className="flex items-center justify-between gap-3 border-t border-border-subtle pt-3">
          <button
            type="button"
            aria-label={t.schedules.previewToggle}
            onClick={onSelect}
            className="pointer-events-auto relative z-10 rounded focus-visible:outline-2 focus-visible:outline-border-active"
          >
            <span
              aria-hidden="true"
              className="relative flex h-7 w-13 items-center rounded-full border border-signal-amber/30 bg-signal-amber/10"
            >
              <span className="absolute right-[3px] h-5 w-5 rounded-full bg-signal-amber/70" />
            </span>
          </button>
          <button
            type="button"
            aria-label={`${t.schedules.editAction}: ${preview.title}`}
            onClick={onSelect}
            className="pointer-events-auto relative z-10 flex items-center gap-1.5 rounded px-2 py-1 text-xs text-text-muted hover:text-text-primary focus-visible:outline-2 focus-visible:outline-border-active"
          >
            <Pencil size={14} className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            {t.schedules.editAction}
          </button>
        </span>
      </div>
    </PanelCard>
  );
}
