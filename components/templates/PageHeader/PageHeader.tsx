"use client";

import { TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { PageHeaderProps } from "./PageHeader.interface";

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-text-muted">{t.pageHeader.eyebrow}</p>
        <h1 className="text-xl font-semibold tracking-[-0.02em] text-text-primary">{title}</h1>
        <p className="mt-1.5 text-sm text-text-secondary">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
