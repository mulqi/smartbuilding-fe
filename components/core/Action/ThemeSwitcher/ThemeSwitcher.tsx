"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { cn, TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { Theme } from "@/store/ui/useUIStore";
import type { ThemeSwitcherProps } from "./ThemeSwitcher.interface";

function isTheme(value: string | null): value is Theme {
  return value === "dark" || value === "light";
}

export function ThemeSwitcher({ className }: ThemeSwitcherProps) {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("smartbuilding-theme");
    setTheme(isTheme(storedTheme) ? storedTheme : "light");
  }, [setTheme]);

  const label =
    theme === "dark" ? t.themeSwitcher.switchToLight : t.themeSwitcher.switchToDark;
  const ThemeIcon = theme === "dark" ? Sun : Moon;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={theme === "light"}
      onClick={toggleTheme}
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-bg-surface text-text-secondary hover:border-border-active hover:bg-bg-elevated hover:text-text-primary",
        className,
      )}
    >
      <ThemeIcon size={16} strokeWidth={1.75} />
    </button>
  );
}
