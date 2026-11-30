"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/core";
import {
  FLOORS,
  getFloorLabel,
  interpolate,
  TECHNICIAN_MODULES,
  TRANSLATIONS,
} from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import type { BuildingDevice, Device, SystemCategory } from "@/types";
import type { AddDeviceModalProps } from "./AddDeviceModal.interface";

const CATEGORIES: SystemCategory[] = ["lighting", "hvac", "cctv", "access"];
const CHANNELS = [1, 2, 3, 4, 5, 6, 7, 8];
const NEW_MODULE = "new-module";

function getAvailableChannels(
  controllerId: string,
  devices: BuildingDevice[],
  excludeDeviceId?: string,
): number[] {
  const usedChannels = new Set(
    devices
      .filter(
        (device) =>
          device.id !== excludeDeviceId &&
          (device.controllerId ?? device.nodeCode) === controllerId,
      )
      .map((device) => device.relayChannel ?? device.channel ?? 1),
  );
  return CHANNELS.filter((channel) => !usedChannels.has(channel));
}

function getNextAvailableChannel(
  controllerId: string,
  devices: BuildingDevice[],
  excludeDeviceId?: string,
): number {
  return getAvailableChannels(controllerId, devices, excludeDeviceId)[0] ?? 0;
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
  const addDevice = useBuildingStore((state) => state.addDevice);
  const updateDevice = useBuildingStore((state) => state.updateDevice);
  const installedModules = controllerNodes.length
    ? controllerNodes.map((node) => ({
        id: node.hardwareUid,
        floor: node.floorNumber,
      }))
    : TECHNICIAN_MODULES;
  const canEditWiring = !device || process.env.NEXT_PUBLIC_USE_MOCK !== "false";
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  const initialControllerId =
    device?.controllerId ?? device?.nodeCode ?? TECHNICIAN_MODULES[0].id;
  const isInstalledModule = installedModules.some(
    (module) => module.id === initialControllerId,
  );
  const [name, setName] = useState(device?.name ?? "");
  const [category, setCategory] = useState<SystemCategory>(
    device?.category ?? "lighting",
  );
  const [floor, setFloor] = useState(device?.floor ?? 1);
  const [area, setArea] = useState(device?.zone ?? "");
  const [ratedWattage, setRatedWattage] = useState(() =>
    device?.category === "lighting"
      ? String(device.ratedWattage ?? device.wattage)
      : "",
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
        TECHNICIAN_MODULES[0].id,
        devices,
        device?.id,
      ),
  );
  const [error, setError] = useState("");

  const controllerId =
    moduleOption === NEW_MODULE
      ? newModuleCode.trim().toUpperCase()
      : moduleOption;
  const availableChannels = getAvailableChannels(
    controllerId,
    devices,
    device?.id,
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
        getNextAvailableChannel(installedModule.id, devices, device?.id),
      );
    } else {
      setSelectedChannel(1);
    }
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
              <select
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value as SystemCategory);
                  setError("");
                }}
                disabled={device !== undefined}
                className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active"
              >
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {t.addDevice.categories[item]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
              {t.addDevice.floor}
              <select
                value={floor}
                onChange={(event) => setFloor(Number(event.target.value))}
                disabled={!canEditWiring}
                className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active"
              >
                {[1, 2, 3].map((item) => (
                  <option key={item} value={item}>
                    {getFloorLabel(FLOORS[item] ?? FLOORS[0], t)}
                  </option>
                ))}
              </select>
            </label>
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

          {device?.category === "lighting" && (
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
              <select
                id="technician-module"
                value={moduleOption}
                onChange={(event) => handleModuleChange(event.target.value)}
                disabled={!canEditWiring}
                className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active"
              >
                {installedModules.map((module) => (
                  <option key={module.id} value={module.id}>
                    {interpolate(t.addDevice.moduleOption, {
                      floor: module.floor,
                      code: module.id,
                    })}
                  </option>
                ))}
                <option value={NEW_MODULE}>{t.addDevice.newModule}</option>
              </select>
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
                      getNextAvailableChannel(moduleCode, devices, device?.id),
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
              <select
                value={channel || ""}
                onChange={(event) => {
                  setSelectedChannel(Number(event.target.value));
                  setError("");
                }}
                disabled={
                  !canEditWiring || !controllerId || availableChannels.length === 0
                }
                aria-disabled={!canEditWiring}
                className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active disabled:opacity-50"
              >
                {CHANNELS.map((item) => (
                  <option
                    key={item}
                    value={item}
                    disabled={!availableChannels.includes(item)}
                  >
                    {interpolate(t.addDevice.portOption, {
                      channel: item,
                    })}
                  </option>
                ))}
              </select>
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
