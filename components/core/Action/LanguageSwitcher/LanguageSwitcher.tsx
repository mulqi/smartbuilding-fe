"use client";

import { cn, EN, ID } from "@/lib";
import { useUiStore } from "@/store";
import type { LanguageSwitcherProps } from "./LanguageSwitcher.interface";

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const locale = useUiStore((state) => state.locale);
  const setLocale = useUiStore((state) => state.setLocale);
  const label = locale === "id" ? ID.languageSwitcher.label : EN.languageSwitcher.label;

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex h-9 shrink-0 items-center rounded-md border border-border-subtle bg-bg-surface p-0.5",
        className,
      )}
    >
      {(["en", "id"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={locale === option}
          onClick={() => setLocale(option)}
          className={cn(
            "h-full min-w-7 rounded px-2 font-telemetry text-[10px] font-medium transition-colors",
            locale === option
              ? "bg-bg-elevated text-accent-primary"
              : "text-text-muted hover:text-text-secondary",
          )}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
