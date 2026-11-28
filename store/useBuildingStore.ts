"use client";

import { create } from "zustand";
import { toast } from "sonner";
import type {
  BuildingDevice,
  Device,
  DeviceRegistrationInput,
  ScheduleDay,
  ScheduleRule,
  SwitchableDevice,
} from "@/types";
import {
  createRegisteredDevice,
  getDevices,
  reconcileDeviceState,
  updateRegisteredDevice,
} from "@/services";
import {
  ALL_ZONES,
  getDeviceName,
  getZoneName,
  interpolate,
  TRANSLATIONS,
  type FloorFilter,
} from "@/lib";
import { useUiStore } from "./useUiStore";

interface BuildingState {
  devices: BuildingDevice[];
  schedules: ScheduleRule[];
  selectedFloor: FloorFilter;
  selectedZone: string;
  lastReconciledAt: number | null;
  fetchDevices: () => Promise<void>;
  addDevice: (device: DeviceRegistrationInput) => boolean;
  updateDevice: (deviceId: string, updates: Partial<Device>) => boolean;
  addSchedule: (schedule: Omit<ScheduleRule, "id">) => void;
  toggleSchedule: (scheduleId: string, enabled?: boolean) => void;
  updateSchedule: (schedule: ScheduleRule) => void;
  deleteSchedule: (scheduleId: string) => void;
  setSelectedFloor: (floor: FloorFilter) => void;
  setSelectedZone: (zone: string) => void;
  toggleDevice: (deviceId: string, targetState?: boolean) => Promise<void>;
  removeDevice: (deviceId: string) => void;
  masterFloorOff: (floor?: number) => Promise<void>;
  emergencyMasterOff: () => Promise<void>;
}

const EVERY_DAY: ScheduleDay[] = [
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
  "SAT",
  "SUN",
];
const WEEKDAYS: ScheduleDay[] = ["MON", "TUE", "WED", "THU", "FRI"];

const initialSchedules: ScheduleRule[] = [
  {
    id: "schedule-main-lobby",
    name: "Main Lobby Operational Hours",
    targetType: "ZONE",
    targetId: "Main Lobby",
    targetLabel: "Main Lobby",
    onTime: "07:00",
    offTime: "22:00",
    days: EVERY_DAY,
    enabled: true,
  },
  {
    id: "schedule-office-workday",
    name: "Office Workday Lighting",
    targetType: "DEVICE",
    targetId: "light-l2-open",
    targetLabel: "Open office",
    onTime: "07:30",
    offTime: "19:00",
    days: WEEKDAYS,
    enabled: true,
  },
];

export const useBuildingStore = create<BuildingState>((set, get) => ({
  devices: [],
  schedules: initialSchedules,
  selectedFloor: "All Floors",
  selectedZone: ALL_ZONES,
  lastReconciledAt: null,
  fetchDevices: async () => {
    const devices = await getDevices();
    set({ devices });
  },
  addDevice: (registration) => {
    const t = TRANSLATIONS[useUiStore.getState().locale];
    const controllerId = registration.controllerId.trim();
    const isValidControllerId = /^[A-Za-z0-9_-]+$/.test(controllerId);
    if (
      !isValidControllerId ||
      !Number.isInteger(registration.channel) ||
      registration.channel < 1 ||
      registration.channel > 8
    ) {
      toast.error(t.addDevice.validation.module);
      return false;
    }

    const devices = get().devices;
    const channelInUse = devices.some(
      (device) =>
        (device.controllerId ?? device.nodeCode) === controllerId &&
        (device.channel ?? 1) === registration.channel,
    );
    if (channelInUse) {
      toast.error(t.notifications.channelAlreadyUsed);
      return false;
    }

    const device = createRegisteredDevice(
      { ...registration, controllerId },
      devices,
    );
    set((state) => ({
      devices: [...state.devices, device],
      lastReconciledAt: Date.now(),
    }));
    toast.success(
      interpolate(t.notifications.deviceAdded, { name: device.name }),
    );
    return true;
  },
  updateDevice: (deviceId, updates) => {
    const currentDevice = get().devices.find((device) => device.id === deviceId);
    if (!currentDevice) return false;

    const t = TRANSLATIONS[useUiStore.getState().locale];
    const controllerId = (
      updates.controllerId ??
      currentDevice.controllerId ??
      currentDevice.nodeCode
    ).trim();
    const channel =
      updates.relayChannel ??
      updates.channel ??
      currentDevice.relayChannel ??
      currentDevice.channel ??
      1;
    if (
      !/^[A-Za-z0-9_-]+$/.test(controllerId)
    ) {
      toast.error(t.addDevice.validation.module);
      return false;
    }
    if (!Number.isInteger(channel) || channel < 1 || channel > 8) {
      toast.error(t.addDevice.validation.channel);
      return false;
    }
    const nextWattage = updates.ratedWattage ?? updates.wattage;
    if (
      nextWattage !== undefined &&
      (!Number.isFinite(nextWattage) || nextWattage < 0)
    ) {
      toast.error(t.addDevice.validation.wattage);
      return false;
    }
    const channelInUse = get().devices.some(
      (device) =>
        device.id !== deviceId &&
        (device.controllerId ?? device.nodeCode) === controllerId &&
        (device.relayChannel ?? device.channel ?? 1) === channel,
    );
    if (channelInUse) {
      toast.error(t.notifications.channelAlreadyUsed);
      return false;
    }

    const normalizedUpdates = {
      ...updates,
      name: updates.name?.trim() ?? currentDevice.name,
      zone: updates.zone?.trim() ?? currentDevice.zone,
      controllerId,
      channel,
      relayChannel: channel,
    };
    if (!normalizedUpdates.name) {
      toast.error(t.addDevice.validation.name);
      return false;
    }
    const updatedDevice = updateRegisteredDevice(
      currentDevice,
      normalizedUpdates,
    );
    const nameChanged = updatedDevice.name !== currentDevice.name;
    const controllerChanged =
      updatedDevice.nodeCode !== currentDevice.nodeCode;
    set((state) => ({
      devices: state.devices.map((device) =>
        device.id === deviceId ? updatedDevice : device,
      ),
      schedules: state.schedules.map((schedule) => {
        if (
          schedule.targetType !== "DEVICE" ||
          (schedule.targetId !== currentDevice.id &&
            schedule.targetId !== currentDevice.nodeCode)
        ) {
          return schedule;
        }
        return {
          ...schedule,
          targetId:
            controllerChanged && schedule.targetId === currentDevice.nodeCode
              ? updatedDevice.nodeCode
              : schedule.targetId,
          targetLabel: nameChanged ? updatedDevice.name : schedule.targetLabel,
        };
      }),
      lastReconciledAt: Date.now(),
    }));
    toast.success(
      interpolate(t.notifications.deviceUpdated, {
        name: getDeviceName(updatedDevice.id, updatedDevice.name, t),
      }),
    );
    return true;
  },
  addSchedule: (schedule) => {
    set((state) => ({
      schedules: [...state.schedules, { ...schedule, id: crypto.randomUUID() }],
    }));
    toast.success(TRANSLATIONS[useUiStore.getState().locale].schedules.created);
  },
  toggleSchedule: (scheduleId, requestedEnabled) => {
    const schedule = get().schedules.find((item) => item.id === scheduleId);
    if (!schedule) return;
    const enabled = requestedEnabled ?? !schedule.enabled;
    set((state) => ({
      schedules: state.schedules.map((item) =>
        item.id === scheduleId ? { ...item, enabled } : item,
      ),
    }));
    const t = TRANSLATIONS[useUiStore.getState().locale].schedules;
    toast.success(
      interpolate(enabled ? t.enabledToast : t.disabledToast, {
        name: schedule.name,
      }),
    );
  },
  updateSchedule: (schedule) => {
    if (!get().schedules.some((item) => item.id === schedule.id)) return;
    set((state) => ({
      schedules: state.schedules.map((item) =>
        item.id === schedule.id ? schedule : item,
      ),
    }));
    toast.success(TRANSLATIONS[useUiStore.getState().locale].schedules.updated);
  },
  deleteSchedule: (scheduleId) => {
    if (!get().schedules.some((item) => item.id === scheduleId)) return;
    set((state) => ({
      schedules: state.schedules.filter((item) => item.id !== scheduleId),
    }));
    toast.success(TRANSLATIONS[useUiStore.getState().locale].schedules.deleted);
  },
  setSelectedFloor: (selectedFloor) =>
    set({ selectedFloor, selectedZone: ALL_ZONES }),
  setSelectedZone: (selectedZone) => set({ selectedZone }),
  removeDevice: (deviceId) => {
    const device = get().devices.find((item) => item.id === deviceId);
    if (!device) return;

    set((state) => ({
      devices: state.devices.filter((item) => item.id !== deviceId),
      schedules: state.schedules.filter(
        (schedule) =>
          schedule.targetType !== "DEVICE" || schedule.targetId !== deviceId,
      ),
      lastReconciledAt: Date.now(),
    }));

    const t = TRANSLATIONS[useUiStore.getState().locale];
    toast.success(
      interpolate(t.notifications.deviceRemoved, {
        name: getDeviceName(device.id, device.name, t),
      }),
    );
  },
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
