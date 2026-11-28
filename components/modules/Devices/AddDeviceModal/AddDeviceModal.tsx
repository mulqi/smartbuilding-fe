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
import type { BuildingDevice, SystemCategory } from "@/types";
import type { AddDeviceModalProps } from "./AddDeviceModal.interface";

const CATEGORIES: SystemCategory[] = ["lighting", "hvac", "cctv", "access"];
const CHANNELS = [1, 2, 3, 4, 5, 6, 7, 8];
const NEW_MODULE = "new-module";

function getAvailableChannels(
  controllerId: string,
  devices: BuildingDevice[],
): number[] {
  const usedChannels = new Set(
    devices
      .filter(
        (device) =>
          (device.controllerId ?? device.nodeCode) === controllerId,
      )
      .map((device) => device.channel ?? 1),
  );
  return CHANNELS.filter((channel) => !usedChannels.has(channel));
}

function getNextAvailableChannel(
  controllerId: string,
  devices: BuildingDevice[],
): number {
  return getAvailableChannels(controllerId, devices)[0] ?? 0;
}

export function AddDeviceModal({ open, onClose }: AddDeviceModalProps) {
  return (
    <AnimatePresence>
      {open && <AddDeviceForm key="add-device" onClose={onClose} />}
    </AnimatePresence>
  );
}

function AddDeviceForm({ onClose }: Pick<AddDeviceModalProps, "onClose">) {
  const devices = useBuildingStore((state) => state.devices);
  const addDevice = useBuildingStore((state) => state.addDevice);
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  const [name, setName] = useState("");
  const [category, setCategory] = useState<SystemCategory>("lighting");
  const [floor, setFloor] = useState(1);
  const [area, setArea] = useState("");
  const [moduleOption, setModuleOption] = useState<string>(
    TECHNICIAN_MODULES[0].id,
  );
  const [newModuleCode, setNewModuleCode] = useState("");
  const [selectedChannel, setSelectedChannel] = useState(() =>
    getNextAvailableChannel(TECHNICIAN_MODULES[0].id, devices),
  );
  const [error, setError] = useState("");

  const controllerId =
    moduleOption === NEW_MODULE ? newModuleCode.trim().toUpperCase() : moduleOption;
  const availableChannels = getAvailableChannels(controllerId, devices);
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
    const installedModule = TECHNICIAN_MODULES.find(
      (module) => module.id === nextOption,
    );
    if (installedModule) {
      setFloor(installedModule.floor);
      setSelectedChannel(getNextAvailableChannel(installedModule.id, devices));
    } else {
      setSelectedChannel(1);
    }
    setError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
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
    if (!/^[A-Za-z0-9_-]+$/.test(controllerId)) {
      setError(t.addDevice.validation.module);
      return;
    }
    if (!availableChannels.includes(channel)) {
      setError(t.addDevice.validation.channel);
      return;
    }

    const wasAdded = addDevice({
      name: trimmedName,
      category,
      floor,
      zone: trimmedArea,
      controllerId,
      channel,
    });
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
          {t.addDevice.title}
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
                className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active"
              >
                {TECHNICIAN_MODULES.map((module) => (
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
                  onChange={(event) => {
                    const moduleCode = event.target.value.trim().toUpperCase();
                    setNewModuleCode(moduleCode);
                    setSelectedChannel(
                      getNextAvailableChannel(moduleCode, devices),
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
                disabled={!controllerId || availableChannels.length === 0}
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
              {t.addDevice.save}
            </Button>
          </div>
        </form>
      </motion.section>
    </motion.div>
  );
}
