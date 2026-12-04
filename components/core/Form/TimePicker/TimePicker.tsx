"use client";

import { Select } from "../Select";
import type { TimePickerProps } from "./TimePicker.interface";

const HOURS = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, minute) =>
  String(minute).padStart(2, "0"),
);

function getTimeParts(value: string): [string, string] {
  const match = /^(?:[01]\d|2[0-3]):[0-5]\d$/.exec(value);
  return match ? [value.slice(0, 2), value.slice(3, 5)] : ["00", "00"];
}

export function TimePicker({
  value,
  onChange,
  ariaLabel,
  hourLabel,
  minuteLabel,
}: TimePickerProps) {
  const [hour, minute] = getTimeParts(value);

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="grid grid-cols-2 gap-2"
    >
      <label className="min-w-0 space-y-1">
        <span className="block font-mono text-[10px] uppercase tracking-wider text-text-muted">
          {hourLabel}
        </span>
        <Select
          options={HOURS.map((item) => ({ value: item, label: item }))}
          value={hour}
          onChange={(nextHour) => onChange(`${nextHour}:${minute}`)}
          aria-label={`${ariaLabel} ${hourLabel}`}
          className="h-10 w-full bg-bg-primary px-3 font-mono text-sm tabular-nums"
        />
      </label>
      <label className="min-w-0 space-y-1">
        <span className="block font-mono text-[10px] uppercase tracking-wider text-text-muted">
          {minuteLabel}
        </span>
        <Select
          options={MINUTES.map((item) => ({ value: item, label: item }))}
          value={minute}
          onChange={(nextMinute) => onChange(`${hour}:${nextMinute}`)}
          aria-label={`${ariaLabel} ${minuteLabel}`}
          className="h-10 w-full bg-bg-primary px-3 font-mono text-sm tabular-nums"
        />
      </label>
    </div>
  );
}
