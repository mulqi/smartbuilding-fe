"use client";
import { useBuildingPermissions } from "@/hooks";

import { createElement, useState } from "react";
import {
  Check,
  Minus,
  WifiOff,
  Lightbulb,
  ArrowUpRight,
  Camera,
  Clock,
  Columns,
  DoorClosed,
  LampCeiling,
  LampDesk,
  Lock,
  PanelTop,
  Spotlight,
  Thermometer,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import {
  lightStatus,
  formatDevicePower,
  cn,
  getDeviceName,
  getZoneName,
  TRANSLATIONS,
} from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import { PanelCard, TactileSwitch } from "@/components/core";
import type { SystemCategory } from "@/types";
import { DeviceCommandStatus } from "../DeviceCommandStatus";
import { DeleteDeviceModal } from "../DeleteDeviceModal";
import type { DeviceCardProps } from "./DeviceCard.interface";

function getDeviceIcon(device: DeviceCardProps["device"]): LucideIcon {
  const context = `${device.id} ${device.name} ${device.zone}`.toLowerCase();

  if (device.category === "lighting") {
    if (/corridor|west wing/.test(context)) return Columns;
    if (/perimeter|terrace|outdoor/.test(context)) return PanelTop;
    if (/office|lab|engineering/.test(context)) return LampDesk;
    if (/downlight|lobby|meeting|boardroom/.test(context)) return LampCeiling;
    return Spotlight;
  }

  switch (device.category) {
    case "hvac":
      return Thermometer;
    case "cctv":
      return Camera;
    case "access":
      return /door|entry|lobby/.test(context) ? DoorClosed : Lock;
  }
}

function getDeviceIconColor(category: SystemCategory, isActiveCircuit: boolean): string {
  switch (category) {
    case "lighting":
      return isActiveCircuit ? "text-amber-400/90" : "text-text-muted";
    case "hvac":
      return "text-sky-400/75";
    case "access":
      return "text-indigo-400/75";
    case "cctv":
      return "text-text-muted";
  }
}

const statusIcons = { on: Check, off: Minus, syncing: Clock, offline: WifiOff };

export function DeviceCard({ device, compact }: DeviceCardProps) {
  const toggleDevice = useBuildingStore((state) => state.toggleDevice);
  const removeDevice = useBuildingStore((state) => state.removeDevice);
  const controllerNodes = useBuildingStore((state) => state.controllerNodes);
  const { manageDevices } = useBuildingPermissions();
  const openComingSoonModal = useUiStore((state) => state.openComingSoonModal);
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const isLighting = device.category === "lighting";
  const status = lightStatus(device, controllerNodes);
  const StatusIcon = statusIcons[status];
  const isOnline = status !== "offline";
  const isActiveCircuit = isLighting && isOnline && device.actualState;
  const isSyncing = isLighting && status === "syncing";
  const unsuccessful = device.commandStatus === "failed" || device.commandStatus === "timeout";
  const connectionLabel = isOnline ? t.devices.online : t.devices.offline;
  const categoryLabel = t.categories[device.category];
  const activeSchedule = useBuildingStore((state) => {
    const matchingSchedules = state.schedules.filter(
      (schedule) =>
        schedule.enabled &&
        ((schedule.targetType === "DEVICE" &&
          (schedule.targetId === device.id || schedule.targetId === device.nodeCode)) ||
          (schedule.targetType === "ZONE" && schedule.targetId === device.zone)),
    );
    return (
      matchingSchedules.find((schedule) => schedule.targetType === "DEVICE") ??
      matchingSchedules.find((schedule) => schedule.targetType === "ZONE")
    );
  });
  const scheduleLabel = activeSchedule
    ? `${t.schedules.activeSchedule}: ${activeSchedule.onTime} - ${activeSchedule.offTime}`
    : "";

  const openModule = (category: SystemCategory) => {
    openComingSoonModal({
      title: t.systems[category],
      category,
      note: t.comingSoon.notes[category],
    });
  };

  const control = isLighting ? (
    <span title={!isOnline ? t.lightingPage.offline : undefined} className="inline-flex">
      <TactileSwitch
        checked={unsuccessful ? device.actualState : device.targetState}
        disabled={!isOnline || isSyncing}
        isSyncing={isSyncing}
        label={t.devices.toggleLabel.replace(
          "{{name}}",
          getDeviceName(device.id, device.name, t),
        )}
        onCheckedChange={(checked) => void toggleDevice(device.id, checked)}
      />
    </span>
  ) : null;
  return (
    <PanelCard
      data-status={compact ? status : undefined}
      className={cn(
        compact && "lighting-card",
        "col-span-12 transition-colors sm:col-span-6 xl:col-span-4",
        isLighting &&
          (isActiveCircuit
            ? "border-border-active bg-bg-surface"
            : "border-border-subtle bg-bg-primary"),
        !device.isAvailable && "cursor-pointer hover:border-border-active",
      )}
      onClick={!device.isAvailable ? () => openModule(device.category) : undefined}
    >
      {compact && isLighting ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="light-symbol">
              <Lightbulb size={18} strokeWidth={1.75} />
            </span>
            {control}
          </div>
          <h4 className="mt-3 break-words text-sm font-semibold">
            {getDeviceName(device.id, device.name, t)}
          </h4>
          <p className="mt-1 break-words text-xs text-text-secondary">
            {device.floor} · {getZoneName(device.zone, t)}
          </p>
          <span role="status" className="light-status">
            <StatusIcon size={16} strokeWidth={1.75} />
            {device.commandStatus === "pending" && isOnline ? t.lightCommand.awaiting : t.lightingPage[status]}
          </span>
        </>
      ) : (
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-subtle",
                isActiveCircuit
                  ? "bg-bg-elevated text-text-secondary"
                  : "bg-bg-primary text-text-muted",
                getDeviceIconColor(device.category, isActiveCircuit),
              )}
            >
              {createElement(getDeviceIcon(device), {
                size: 16,
                className: "h-4 w-4 shrink-0",
                strokeWidth: 1.75,
              })}
            </span>
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <p className="min-w-0 truncate text-sm font-medium">
                  {getDeviceName(device.id, device.name, t)}
                </p>
                <span
                  role="img"
                  aria-label={connectionLabel}
                  title={connectionLabel}
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    isOnline ? "bg-emerald-500/85" : "bg-red-600/80"
                  }`}
                />
              </div>
              <p className="mt-1 text-xs text-text-muted">
                {categoryLabel} · {getZoneName(device.zone, t)}
              </p>
            </div>
          </div>
          <span className="shrink-0 whitespace-nowrap text-[10px] font-mono uppercase tracking-wider text-text-muted">
            {categoryLabel}
            {!device.isAvailable && ` · ${t.devices.phase2}`}
          </span>
        </div>
      )}
      {isLighting && (!compact || !isSyncing) && (
        <DeviceCommandStatus device={device} online={isOnline} />
      )}
      <div
        className={
          compact
            ? "light-telemetry"
            : "mt-5 flex items-center justify-between gap-3 border-t border-border-subtle pt-4"
        }
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {isLighting && (
            <>
              <p
                className={cn(
                  "shrink-0 whitespace-nowrap font-mono text-lg font-semibold tracking-tight tabular-nums",
                  isActiveCircuit ? "text-text-primary" : "text-text-muted",
                )}
              >
                {formatDevicePower(device, isOnline, locale)}
              </p>
              <span aria-hidden="true" className="font-mono text-[11px] text-border-active">
                |
              </span>
            </>
          )}
          <p
            title={device.nodeCode}
            className="min-w-0 truncate font-mono text-[11px] tabular-nums text-text-muted"
          >
            {device.nodeCode}
            {device.channel ? ` · CH${device.channel}` : ""}
          </p>
          {!compact && isSyncing && device.commandStatus !== "pending" && (
            <span className="shrink-0 animate-pulse font-mono text-[10px] text-text-muted">
              {t.devices.synchronizing}
            </span>
          )}
          {manageDevices && (
            <button
              type="button"
              aria-label={`${t.deleteDevice.removeFor}: ${getDeviceName(device.id, device.name, t)}`}
              title={t.deleteDevice.title}
              onClick={(event) => {
                event.stopPropagation();
                setDeleteModalOpen(true);
              }}
              className="shrink-0 rounded p-1 text-text-muted transition-colors hover:text-red-400 focus-visible:outline-2 focus-visible:outline-border-active"
            >
              <Trash2 size={14} className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
          {activeSchedule && (
            <span
              role="img"
              aria-label={scheduleLabel}
              title={scheduleLabel}
              className="shrink-0 text-text-muted"
            >
              <Clock size={12} className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
            </span>
          )}
        </div>
        {isLighting ? (
          compact ? null : (
            control
          )
        ) : (
          <span className="flex shrink-0 items-center gap-1 text-xs text-text-muted">
            {t.devices.details}
            <ArrowUpRight size={14} className="shrink-0" />
          </span>
        )}
      </div>
      {manageDevices && (
        <DeleteDeviceModal
          device={device}
          open={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={(deviceId) => {
            void removeDevice(deviceId);
            setDeleteModalOpen(false);
          }}
        />
      )}
    </PanelCard>
  );
}
