"use client";

import { useState, type FormEvent } from "react";
import { useBuildingPermissions, useModalDialog } from "@/hooks";
import { Building2, LockKeyhole } from "lucide-react";
import { Button, Select } from "@/components/core";
import {
  controllerPortCount,
  getUniqueFloorNames,
  interpolate,
  TECHNICIAN_MODULES,
  TRANSLATIONS,
} from "@/lib";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";
import type { BuildingDevice, Device, SystemCategory } from "@/types";
import type { AddDeviceModalProps } from "./AddDeviceModal.interface";

const CATEGORIES: SystemCategory[] = ["lighting", "hvac", "cctv", "access"];
const NEW_MODULE = "new-module";

function getAvailableChannels(
  controllerId: string,
  devices: BuildingDevice[],
  totalPorts: number,
  excludeDeviceId?: string,
): number[] {
  const portCount = controllerPortCount(totalPorts);
  const usedChannels = new Set(
    devices
      .filter(
        (device) =>
          device.id !== excludeDeviceId &&
          (device.controllerId ?? device.nodeCode) === controllerId,
      )
      .map((device) => device.relayChannel ?? device.channel),
  );
  return Array.from({ length: portCount }, (_, index) => index + 1).filter(
    (channel) => !usedChannels.has(channel),
  );
}

function getNextAvailableChannel(
  controllerId: string,
  devices: BuildingDevice[],
  totalPorts: number,
  excludeDeviceId?: string,
): number {
  return getAvailableChannels(
    controllerId,
    devices,
    totalPorts,
    excludeDeviceId,
  )[0] ?? 0;
}

export function AddDeviceModal({
  open,
  onClose,
  device,
}: AddDeviceModalProps) {
  const { manageDevices } = useBuildingPermissions();
  const buildingId = useBuildingStore((state) => state.buildingId);
  return open && manageDevices ? (
    <AddDeviceForm key={device?.id ?? buildingId} device={device} onClose={onClose} />
  ) : null;
}

function AddDeviceForm({
  onClose,
  device,
}: Pick<AddDeviceModalProps, "device" | "onClose">) {
  const devices = useBuildingStore((state) => state.devices);
  const controllerNodes = useBuildingStore((state) => state.controllerNodes);
  const buildings = useBuildingStore((state) => state.buildings);
  const buildingId = useBuildingStore((state) => state.buildingId);
  const setActiveBuilding = useBuildingStore((state) => state.setActiveBuilding);
  const adminUser = useAuthStore((state) => state.adminUser);
  const addDevice = useBuildingStore((state) => state.addDevice);
  const updateDevice = useBuildingStore((state) => state.updateDevice);
  const activeBuilding = useBuildingStore((state) => state.building);
  const { allBuildings } = useBuildingPermissions();
  const installedModules = controllerNodes.length
    ? controllerNodes.map((node) => ({
        id: node.hardwareUid,
        floor: node.floor,
        totalPorts: node.totalPorts,
      }))
    : process.env.NEXT_PUBLIC_USE_MOCK !== "false"
      ? TECHNICIAN_MODULES.map((module) => ({ ...module, totalPorts: controllerPortCount() }))
      : [];
  const canEditWiring = !device || process.env.NEXT_PUBLIC_USE_MOCK !== "false";
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  const floorOptions = getUniqueFloorNames(activeBuilding?.floors ?? []);
  const initialControllerId =
    device?.controllerId ??
    device?.nodeCode ??
    installedModules[0]?.id ??
    "";
  const isInstalledModule = installedModules.some(
    (module) => module.id === initialControllerId,
  );
  const initialModule = installedModules.find(
    (module) => module.id === initialControllerId,
  );
  const [name, setName] = useState(device?.name ?? "");
  const [category, setCategory] = useState<SystemCategory>(
    device?.category ?? "lighting",
  );
  const [selectedFloor, setFloor] = useState(device?.floor.trim() ?? initialModule?.floor);
  const floor = selectedFloor && floorOptions.includes(selectedFloor)
    ? selectedFloor
    : floorOptions[0] ?? "";
  const [area, setArea] = useState(device?.zone ?? "");
  const [moduleOption, setModuleOption] = useState<string>(
    isInstalledModule ? initialControllerId : NEW_MODULE,
  );
  const [newModuleCode, setNewModuleCode] = useState(
    isInstalledModule ? "" : initialControllerId,
  );
  const [selectedChannel, setSelectedChannel] = useState(() =>
    device?.relayChannel ??
      device?.channel ??
      getNextAvailableChannel(
        initialControllerId,
        devices,
        controllerPortCount(initialModule?.totalPorts),
        device?.id,
      ),
  );
  const [error, setError] = useState("");

  const controllerId =
    moduleOption === NEW_MODULE
      ? newModuleCode.trim().toUpperCase()
      : moduleOption;
  const selectedModule = installedModules.find(
    (module) => module.id === controllerId,
  );
  const selectedPortCount = controllerPortCount(selectedModule?.totalPorts);
  const availableChannels = getAvailableChannels(
    controllerId,
    devices,
    selectedPortCount,
    device?.id,
  );
  const portOptions = Array.from(
    { length: selectedPortCount },
    (_, index) => index + 1,
  );
  const channel = availableChannels.includes(selectedChannel)
    ? selectedChannel
    : availableChannels[0] ?? 0;

  const dialog = useModalDialog();
  const [saving, setSaving] = useState(false);

  const handleModuleChange = (nextOption: string) => {
    setModuleOption(nextOption);
    const installedModule = installedModules.find(
      (module) => module.id === nextOption,
    );
    if (installedModule) {
      setFloor(installedModule.floor);
      setSelectedChannel(
        getNextAvailableChannel(
          installedModule.id,
          devices,
          controllerPortCount(installedModule.totalPorts),
          device?.id,
        ),
      );
    } else {
      setSelectedChannel(0);
    }
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || !floor) return;
    const trimmedName = name.trim();
    const trimmedArea = area.trim();
    if (!trimmedName) {
      setError(t.addDevice.validation.name);
      return;
    }
    if (!trimmedArea) {
      setError(t.addDevice.validation.area);
      return;
    }
    if (!/^[A-Za-z0-9._:-]+$/.test(controllerId)) {
      setError(t.addDevice.validation.module);
      return;
    }
    if (!availableChannels.includes(channel)) {
      setError(t.addDevice.validation.channel);
      return;
    }

    setSaving(true);
    const wasAdded = await (device
      ? updateDevice(device.id, {
          name: trimmedName,
          floor,
          zone: trimmedArea,
          controllerId,
          channel,
          relayChannel: channel,
        } satisfies Partial<Device>)
      : addDevice({
          name: trimmedName,
          category,
          floor,
          zone: trimmedArea,
          controllerId,
          channel,
        }));
    if (wasAdded) onClose();
    else setSaving(false);
  };

  return (
    <dialog ref={dialog} className="confirm-dialog" style={{width:"min(36rem, calc(100vw - 2rem))"}} aria-labelledby="add-device-title"
      onCancel={event=>{event.preventDefault();if(!saving)onClose()}}
      onClick={event=>{if(event.target===event.currentTarget&&!saving)onClose()}}>
      <div className="p-5">
        <h2
          id="add-device-title"
          className="text-lg font-semibold tracking-tight text-text-primary"
        >
          {device ? t.addDevice.editTitle : t.addDevice.title}
        </h2>
        <form onSubmit={handleSubmit}><fieldset disabled={saving} className="mt-5 min-w-0 space-y-4">
          <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
            {t.topbar.building}
            {allBuildings && !device ? (
              <Select
                options={buildings.map((item) => ({
                  value: item.id,
                  label: `${item.code} · ${item.name}`,
                }))}
                value={buildingId ?? ""}
                onChange={(value) => {
                  void setActiveBuilding(value);
                }}
                aria-label={t.topbar.building}
                className="h-10 w-full bg-bg-primary px-3 text-sm"
              />
            ) : (
              <span className="flex h-10 items-center gap-2 rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-secondary">
                <LockKeyhole size={14} className="shrink-0 text-text-muted" />
                <Building2 size={14} className="shrink-0" />
                <span className="truncate">
                  {activeBuilding?.code ?? activeBuilding?.name ?? adminUser?.buildingId ?? ""}
                </span>
              </span>
            )}
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
              {t.addDevice.name}
              <input
                type="text"
                required
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setError("");
                }}
                placeholder={t.addDevice.namePlaceholder}
                className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-border-active"
              />
            </label>
            <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
              {t.addDevice.category}
              <Select
                options={CATEGORIES.map((item) => ({
                  value: item,
                  label: t.addDevice.categories[item],
                }))}
                value={category}
                onChange={(value) => {
                  setCategory(value as SystemCategory);
                  setError("");
                }}
                disabled={device !== undefined}
                aria-label={t.addDevice.category}
                className="h-10 w-full bg-bg-primary px-3 text-sm"
              />
            </label>
            <div className="space-y-1.5 text-xs font-medium text-text-secondary">
              <span className="block">{t.addDevice.floor}</span>
              <Select
                options={floorOptions.map((item) => ({
                  value: item,
                  label: item,
                }))}
                disabled={!floorOptions.length}
                placeholder={t.buildingsPage.noFloors}
                value={floor}
                onChange={setFloor}
                aria-label={t.addDevice.floor}
                className="h-10 w-full bg-bg-primary px-3 text-sm"
              />
              {!floorOptions.length && <p>{t.buildingsPage.floorHint}</p>}
            </div>
            <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
              {t.addDevice.area}
              <input
                type="text"
                required
                value={area}
                onChange={(event) => {
                  setArea(event.target.value);
                  setError("");
                }}
                placeholder={t.addDevice.areaPlaceholder}
                className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-border-active"
              />
            </label>
          </div>

          {category === "lighting" && (
            <p className="status-online rounded-lg border border-border-subtle p-3 text-sm">{t.addDevice.sensorHelp}</p>
          )}

          {category !== "lighting" && (
            <p className="rounded-md border border-signal-amber/20 bg-signal-amber/5 px-3 py-2 text-xs leading-5 text-signal-amber/90">
              {t.addDevice.phaseTwoNote}
            </p>
          )}

          <fieldset className="space-y-3 rounded-md border border-border-subtle p-3">
            <legend className="px-1 text-xs font-medium text-text-secondary">
              {t.addDevice.module}
            </legend>
            <p className="text-[11px] leading-4 text-text-muted">
              {t.addDevice.moduleHelp}
            </p>
            <label
              htmlFor="technician-module"
              className="block space-y-1.5 text-xs font-medium text-text-secondary"
            >
              {t.addDevice.moduleSelect}
              <Select
                options={[
                  ...installedModules.map((module) => ({
                    value: module.id,
                    label: interpolate(t.addDevice.moduleOption, {
                      floor: module.floor,
                      code: module.id,
                    }),
                  })),
                  { value: NEW_MODULE, label: t.addDevice.newModule },
                ]}
                value={moduleOption}
                onChange={handleModuleChange}
                disabled={!canEditWiring}
                aria-label={t.addDevice.moduleSelect}
                className="h-10 w-full bg-bg-primary px-3 text-sm"
              />
            </label>

            {moduleOption === NEW_MODULE && (
              <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
                {t.addDevice.moduleCode}
                <input
                  type="text"
                  required
                  value={newModuleCode}
                  disabled={!canEditWiring}
                  onChange={(event) => {
                    const moduleCode = event.target.value.trim().toUpperCase();
                    setNewModuleCode(moduleCode);
                    setSelectedChannel(
                      getNextAvailableChannel(
                        moduleCode,
                        devices,
                        controllerPortCount(installedModules.find((m) => m.id === moduleCode)?.totalPorts),
                        device?.id,
                      ),
                    );
                    setError("");
                  }}
                  placeholder={t.addDevice.moduleCodePlaceholder}
                  className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 font-mono text-sm text-text-primary outline-none placeholder:font-sans placeholder:text-text-muted focus:border-border-active"
                />
              </label>
            )}

            <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
              {t.addDevice.channel}
              <Select
                options={portOptions.map((item) => {
                  const isInUse = !availableChannels.includes(item);
                  return {
                    value: String(item),
                    label: `${interpolate(t.addDevice.portOption, {
                      channel: item,
                    })}${isInUse ? " (In use)" : ""}`,
                    disabled: isInUse,
                  };
                })}
                value={channel ? String(channel) : ""}
                onChange={(value) => {
                  setSelectedChannel(Number(value));
                  setError("");
                }}
                disabled={
                  !canEditWiring || !controllerId || availableChannels.length === 0
                }
                aria-disabled={!canEditWiring}
                aria-label={t.addDevice.channel}
                className="h-10 w-full bg-bg-primary px-3 text-sm"
              />
            </label>
            {controllerId && !selectedPortCount && (
              <p role="status" className="overview-warning text-xs">{t.addDevice.portsUnknown}</p>
            )}
            {controllerId && channel > 0 && (
              <p className="font-mono text-[10px] tabular-nums text-text-muted">
                {interpolate(t.addDevice.autoConfigured, {
                  controller: controllerId,
                  channel,
                })}
              </p>
            )}
          </fieldset>

          {error && (
            <p role="alert" className="text-xs text-signal-crimson">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={onClose}>
              {t.addDevice.cancel}
            </Button>
            <Button
              type="submit"
              className="admin-primary"
              disabled={
                !floor ||
                !name.trim() ||
                !area.trim() ||
                !controllerId ||
                channel === 0 ||
                !availableChannels.includes(channel)
              }
            >
              {device ? t.addDevice.update : t.addDevice.save}
            </Button>
          </div>
        </fieldset></form>
      </div>
    </dialog>
  );
}
