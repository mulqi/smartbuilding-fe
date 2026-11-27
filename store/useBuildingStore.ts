"use client";

import { create } from "zustand";
import { toast } from "sonner";
import type { BuildingDevice, SwitchableDevice } from "@/types";
import { getDevices, reconcileDeviceState } from "@/services";
import {
  ALL_ZONES,
  getZoneName,
  interpolate,
  TRANSLATIONS,
  type FloorFilter,
} from "@/lib";
import { useUiStore } from "./useUiStore";

interface BuildingState {
  devices: BuildingDevice[];
  selectedFloor: FloorFilter;
  selectedZone: string;
  lastReconciledAt: number | null;
  fetchDevices: () => Promise<void>;
  setSelectedFloor: (floor: FloorFilter) => void;
  setSelectedZone: (zone: string) => void;
  toggleDevice: (deviceId: string, targetState?: boolean) => Promise<void>;
  masterFloorOff: (floor?: number) => Promise<void>;
  emergencyMasterOff: () => Promise<void>;
}

export const useBuildingStore = create<BuildingState>((set, get) => ({
  devices: [],
  selectedFloor: "All Floors",
  selectedZone: ALL_ZONES,
  lastReconciledAt: null,
  fetchDevices: async () => {
    const devices = await getDevices();
    set({ devices });
  },
  setSelectedFloor: (selectedFloor) =>
    set({ selectedFloor, selectedZone: ALL_ZONES }),
  setSelectedZone: (selectedZone) => set({ selectedZone }),
  toggleDevice: async (deviceId, requestedState) => {
    const device = get().devices.find((item) => item.id === deviceId);
    if (!device || device.category !== "lighting") return;
    if (!device.isOnline) {
      const t = TRANSLATIONS[useUiStore.getState().locale];
      toast.warning(
        interpolate(t.notifications.nodeOffline, {
          roomName: getZoneName(device.zone, t),
        }),
      );
      return;
    }

    const targetState = requestedState ?? !device.targetState;
    set((state) => ({
      devices: state.devices.map((item) =>
        item.id === deviceId ? { ...item, targetState } : item,
      ),
    }));

    const actualState = await reconcileDeviceState(device, targetState);
    set((state) => ({
      devices: state.devices.map((item) =>
        item.id === deviceId && item.category === "lighting" && item.targetState === targetState
          ? { ...item, actualState }
          : item,
      ),
    }));
    const reconciledDevice = get().devices.find(
      (item): item is SwitchableDevice =>
        item.id === deviceId && item.category === "lighting",
    );
    if (reconciledDevice?.targetState === targetState) {
      set({ lastReconciledAt: Date.now() });
      const t = TRANSLATIONS[useUiStore.getState().locale];
      toast.success(
        interpolate(targetState ? t.notifications.nodeOn : t.notifications.nodeOff, {
          roomName: getZoneName(reconciledDevice.zone, t),
        }),
      );
    }
  },
  masterFloorOff: async (floor) => {
    const devices = get().devices.filter(
      (device): device is SwitchableDevice =>
        device.category === "lighting" &&
        device.isAvailable &&
        device.isOnline &&
        (floor === undefined || device.floor === floor),
    );
    await Promise.all(devices.map((device) => get().toggleDevice(device.id, false)));
    set({ lastReconciledAt: Date.now() });
    const t = TRANSLATIONS[useUiStore.getState().locale];
    toast.success(interpolate(t.notifications.masterOff, { count: devices.length }));
  },
  emergencyMasterOff: async () => {
    await get().masterFloorOff();
    toast.warning(TRANSLATIONS[useUiStore.getState().locale].notifications.emergencyOff);
  },
}));
