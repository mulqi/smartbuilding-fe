"use client";

import { ArrowUpRight, Lightbulb, Thermometer, DoorOpen } from "lucide-react";
import { FLOORS, getDeviceName, getFloorLabel, getZoneName, TRANSLATIONS } from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import { PanelCard, StatusBadge, TactileSwitch } from "@/components/core";
import type { SystemCategory } from "@/types";
import type { DeviceCardProps } from "./DeviceCard.interface";

const categoryIcons = {
  lighting: Lightbulb,
  hvac: Thermometer,
  cctv: ArrowUpRight,
  access: DoorOpen,
};

export function DeviceCard({ device }: DeviceCardProps) {
  const toggleDevice = useBuildingStore((state) => state.toggleDevice);
  const openComingSoonModal = useUiStore((state) => state.openComingSoonModal);
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  const isLighting = device.category === "lighting";
  const isSyncing =
    isLighting && device.targetState !== device.actualState;
  const ModuleIcon = categoryIcons[device.category];
  const powerStateLabel = isLighting
    ? device.actualState
      ? t.devices.powerOn
      : t.devices.powerOff
    : "";
  const openModule = (category: SystemCategory) => {
    openComingSoonModal({
      title: t.systems[category],
      category,
      note: t.comingSoon.notes[category],
    });
  };
  const connectionLabel = device.isOnline
    ? t.devices.online
    : t.devices.offline;

  return (
    <PanelCard
      className={`col-span-12 transition-colors sm:col-span-6 xl:col-span-4 ${device.isAvailable ? "" : "cursor-pointer hover:border-border-active"}`}
      onClick={!device.isAvailable ? () => openModule(device.category) : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-subtle ${isLighting && !device.actualState ? "bg-bg-surface text-text-muted" : "bg-bg-elevated text-text-secondary"}`}>
            <ModuleIcon size={17} strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{getDeviceName(device.id, device.name, t)}</p>
            <p className="mt-1 text-xs text-text-muted">{getZoneName(device.zone, t)} · {getFloorLabel(FLOORS[device.floor] ?? FLOORS[0], t)}</p>
          </div>
        </div>
        {isLighting ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <StatusBadge
              status={device.isOnline ? "online" : "offline"}
              label={connectionLabel}
              className="whitespace-nowrap"
            />
            {device.isOnline && isSyncing && (
              <StatusBadge status="syncing" label={t.devices.syncing} />
            )}
          </div>
        ) : (
          <StatusBadge status="soon" label={t.devices.phase2} />
        )}
      </div>
      <div className="mt-5 flex items-end justify-between border-t border-border-subtle pt-4">
        <div>
          <p className="font-telemetry text-xs text-text-muted">{device.nodeCode}</p>
          {isLighting ? (
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <p className={`font-telemetry text-xs tabular-nums ${device.actualState ? "text-text-secondary" : "text-text-muted"}`}>
                {device.actualState ? device.wattage : 0} W
              </p>
              {device.isOnline && (
                <span className={`inline-flex h-5 items-center rounded border px-1.5 font-telemetry text-[9px] font-semibold tracking-wider ${device.actualState ? "border-signal-emerald/30 bg-signal-emerald/10 text-signal-emerald" : "border-border-subtle bg-bg-elevated text-text-muted"}`}>
                  {powerStateLabel}
                </span>
              )}
              {isSyncing && (
                <span className="text-xs text-signal-amber">
                  {t.devices.synchronizing}
                </span>
              )}
            </div>
          ) : (
            <p className="mt-1 text-xs text-text-secondary">{t.categories[device.category]} {t.devices.module}</p>
          )}
        </div>
        {isLighting ? (
          <TactileSwitch
            checked={device.targetState}
            disabled={!device.isOnline}
            isSyncing={isSyncing}
            label={t.devices.toggleLabel.replace("{{name}}", getDeviceName(device.id, device.name, t))}
            onCheckedChange={(checked) => void toggleDevice(device.id, checked)}
          />
        ) : (
          <span className="flex items-center gap-1 text-xs text-text-muted">{t.devices.details} <ArrowUpRight size={14} /></span>
        )}
      </div>
    </PanelCard>
  );
}
