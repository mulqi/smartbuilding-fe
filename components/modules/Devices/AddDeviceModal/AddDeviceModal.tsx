"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, LockKeyhole } from "lucide-react";
import { Button, Select } from "@/components/core";
import {
  interpolate,
  TECHNICIAN_MODULES,
  TRANSLATIONS,
} from "@/lib";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";
import type { BuildingDevice, Device, SystemCategory } from "@/types";
import type { AddDeviceModalProps } from "./AddDeviceModal.interface";

const CATEGORIES: SystemCategory[] = ["lighting", "hvac", "cctv", "access"];
const NEW_MODULE = "new-module";

function getUniqueFloorNames(floors: string[]): string[] {
  const seen = new Set<string>();
  const uniqueFloors: string[] = [];
  for (const floor of floors) {
    if (typeof floor !== "string") continue;
    const trimmedFloor = floor.trim();
    const normalizedFloor = trimmedFloor.toLowerCase();
    if (!trimmedFloor || seen.has(normalizedFloor)) continue;
    seen.add(normalizedFloor);
    uniqueFloors.push(trimmedFloor);
  }
  return uniqueFloors;
}

function getAvailableChannels(
  controllerId: string,
  devices: BuildingDevice[],
  totalPorts = 4,
  excludeDeviceId?: string,
): number[] {
  const portCount = Number.isFinite(totalPorts)
    ? Math.max(0, Math.floor(totalPorts))
    : 4;
  const usedChannels = new Set(
    devices
      .filter(
        (device) =>
          device.id !== excludeDeviceId &&
          (device.controllerId ?? device.nodeCode) === controllerId,
      )
      .map((device) => device.relayChannel ?? device.channel ?? 1),
  );
  return Array.from({ length: portCount }, (_, index) => index + 1).filter(
    (channel) => !usedChannels.has(channel),
  );
}

function getNextAvailableChannel(
  controllerId: string,
  devices: BuildingDevice[],
  totalPorts = 4,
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
  return (
    <AnimatePresence>
      {open && (
        <AddDeviceForm
          key={device?.id ?? "add-device"}
          device={device}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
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
  const activeBuilding = buildings.find((item) => item.id === buildingId);
  const installedModules = controllerNodes.length
    ? controllerNodes.map((node) => ({
        id: node.hardwareUid,
        floor: node.floor,
        totalPorts: node.totalPorts,
      }))
    : process.env.NEXT_PUBLIC_USE_MOCK !== "false"
      ? TECHNICIAN_MODULES.map((module) => ({ ...module, totalPorts: 4 }))
      : [];
  const canEditWiring = !device || process.env.NEXT_PUBLIC_USE_MOCK !== "false";
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  const floorNames = getUniqueFloorNames([
    ...(activeBuilding?.floors.length ? activeBuilding.floors : ["Floor 1"]),
    ...devices.map((item) => item.floor),
    ...controllerNodes.map((node) => node.floor),
  ]);
  const availableFloors = floorNames.length ? floorNames : ["Floor 1"];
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
  const [floor, setFloor] = useState(
    device?.floor.trim() || availableFloors[0] || "Floor 1",
  );
  const [extraFloors, setExtraFloors] = useState<string[]>([]);
  const [floorDraft, setFloorDraft] = useState("");
  const [area, setArea] = useState(device?.zone ?? "");
  const [ratedWattage, setRatedWattage] = useState(() =>
    device?.category === "lighting"
      ? String(device.ratedWattage ?? device.wattage)
      : "0",
  );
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
        initialModule?.totalPorts ?? 4,
        device?.id,
      ),
  );
  const [error, setError] = useState("");
  const floorOptions = getUniqueFloorNames([...availableFloors, ...extraFloors]);

  const controllerId =
    moduleOption === NEW_MODULE
      ? newModuleCode.trim().toUpperCase()
      : moduleOption;
  const selectedModule = installedModules.find(
    (module) => module.id === controllerId,
  );
  const selectedTotalPorts = selectedModule?.totalPorts ?? 4;
  const selectedPortCount = Number.isFinite(selectedTotalPorts)
    ? Math.max(0, Math.floor(selectedTotalPorts))
    : 4;
  const availableChannels = getAvailableChannels(
    controllerId,
    devices,
    selectedTotalPorts,
    device?.id,
  );
  const portOptions = Array.from(
    { length: selectedPortCount },
    (_, index) => index + 1,
  );
  const channel = availableChannels.includes(selectedChannel)
    ? selectedChannel
    : availableChannels[0] ?? 0;

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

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
          installedModule.totalPorts ?? 4,
          device?.id,
        ),
      );
    } else {
      setSelectedChannel(1);
    }
    setError("");
  };

  const addFloor = () => {
    const nextFloor = floorDraft.trim();
    if (!nextFloor) return;
    const existingFloor = floorOptions.find(
      (item) => item.toLowerCase() === nextFloor.toLowerCase(),
    );
    if (!existingFloor) {
      setExtraFloors((current) => [...current, nextFloor]);
    }
    setFloor(existingFloor ?? nextFloor);
    setFloorDraft("");
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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

    const wasAdded = await (device
      ? updateDevice(device.id, {
          name: trimmedName,
          floor,
          zone: trimmedArea,
          controllerId,
          channel,
          relayChannel: channel,
          ...(category === "lighting" && {
            wattage: Number(ratedWattage) || 0,
            ratedWattage: Number(ratedWattage) || 0,
          }),
        } satisfies Partial<Device>)
      : addDevice({
          name: trimmedName,
          category,
          floor,
          zone: trimmedArea,
          controllerId,
          channel,
          ...(category === "lighting" && {
            ratedWattage: Number(ratedWattage),
          }),
        }));
    if (wasAdded) onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-bg-primary/80 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-device-title"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
        className="my-auto w-full max-w-xl rounded-lg border border-border-subtle bg-bg-surface p-5 sm:p-6"
      >
        <h2
          id="add-device-title"
          className="text-lg font-semibold tracking-tight text-text-primary"
        >
          {device ? t.addDevice.editTitle : t.addDevice.title}
        </h2>
        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
            {t.topbar.building}
            {adminUser?.role === "SUPER_ADMIN" ? (
              <Select
                options={buildings.map((item) => ({
                  value: item.id,
                  label: `${item.code} · ${item.name}`,
                }))}
                value={buildingId ?? ""}
                onChange={(value) => {
                  const selectedBuilding = buildings.find(
                    (item) => item.id === value,
                  );
                  const selectedBuildingFloors = getUniqueFloorNames(
                    selectedBuilding?.floors ?? [],
                  );
                  setExtraFloors([]);
                  setFloor(selectedBuildingFloors[0] ?? "Floor 1");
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
                value={floor}
                onChange={setFloor}
                aria-label={t.addDevice.floor}
                className="h-10 w-full bg-bg-primary px-3 text-sm"
              />
              <span className="flex gap-2">
                <input
                  type="text"
                  value={floorDraft}
                  onChange={(event) => setFloorDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addFloor();
                    }
                  }}
                  placeholder={t.buildingsPage.floorPlaceholder}
                  className="h-9 min-w-0 flex-1 rounded-md border border-border-subtle bg-bg-primary px-3 text-xs text-text-primary outline-none placeholder:text-text-muted focus:border-border-active"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={!floorDraft.trim()}
                  onClick={addFloor}
                >
                  {t.buildingsPage.addFloor}
                </Button>
              </span>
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
            <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
              {t.addDevice.ratedWattage}
              <input
                type="number"
                min={0}
                step={1}
                value={ratedWattage}
                onChange={(event) => setRatedWattage(event.target.value)}
                className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 font-mono text-sm tabular-nums text-text-primary outline-none focus:border-border-active"
              />
            </label>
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
                        4,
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
              variant="primary"
              disabled={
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
        </form>
      </motion.section>
    </motion.div>
  );
}
