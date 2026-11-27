"use client";

import { Camera, ScanLine } from "lucide-react";
import { FLOORS, getDeviceName, getFloorLabel, getZoneName, TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import { PanelCard, StatusBadge } from "@/components/core";
import type { CctvPreviewCardProps } from "./CctvPreviewCard.interface";

export function CctvPreviewCard({ device }: CctvPreviewCardProps) {
  const openComingSoonModal = useUiStore((state) => state.openComingSoonModal);
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  const openPreview = () =>
    openComingSoonModal({
      title: t.systems.cctv,
      category: "cctv",
      note: t.comingSoon.notes.cctv,
    });
  return (
    <PanelCard padding="sm">
      <button type="button" onClick={openPreview} className="block w-full text-left">
        <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-md border border-border-subtle bg-bg-primary">
          <div className="absolute inset-3 rounded border border-border-subtle/50" />
          <div className="relative flex flex-col items-center gap-2 text-text-muted">
            <Camera size={24} strokeWidth={1.4} />
            <span className="font-telemetry text-[10px]">{t.cctv.noSignal}</span>
          </div>
          <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded bg-bg-primary/90 px-2 py-1 font-telemetry text-[10px] text-text-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-signal-crimson/80" /> {t.cctv.recording}
          </span>
          <span className="absolute bottom-3 right-3">
            <StatusBadge status="soon" label={t.cctv.comingSoon} />
          </span>
          <ScanLine className="absolute right-3 top-3 text-text-muted" size={15} strokeWidth={1.75} />
        </div>
        <div className="flex items-start justify-between gap-3 px-1 pb-1 pt-3">
          <div>
            <p className="text-sm font-medium">{getDeviceName(device.id, device.name, t)}</p>
            <p className="mt-1 text-xs text-text-muted">{getZoneName(device.zone, t)} · {getFloorLabel(FLOORS[device.floor] ?? FLOORS[0], t)}</p>
          </div>
          <span className="shrink-0 rounded border border-border-subtle px-2 py-1 font-telemetry text-[10px] text-text-secondary">{device.resolution}</span>
        </div>
        <p className="px-1 pb-1 pt-2 font-telemetry text-[10px] text-text-muted">{device.nodeCode}</p>
      </button>
    </PanelCard>
  );
}
