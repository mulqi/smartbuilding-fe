"use client";

import { create } from "zustand";
import { toast } from "sonner";
import type {
  BackendBuilding,
  BuildingDevice,
  BuildingOverview,
  ControllerNode,
  Device,
  DeviceRegistrationInput,
  ScheduleDay,
  ScheduleRule,
  SwitchableDevice,
  TelemetryLog,
  TelemetrySummaryEntry,
  PowerTrendPoint,
} from "@/types";
import {
  createBackendDevice,
  createRegisteredDevice,
  deleteBackendDevice,
  getDevices,
  mapBackendOverviewDevices,
  reconcileDeviceState,
  toggleConfirmedDevice,
  updateBackendDevice,
  updateRegisteredDevice,
} from "@/services/api/devices";
import {
  createBackendSchedule,
  deleteBackendSchedule,
  getBackendSchedules,
  toggleBackendSchedule,
  updateBackendSchedule,
} from "@/services/api/schedules";
import {
  createControllerNode,
  deleteControllerNode as deleteControllerNodeRequest,
  getControllerNodes,
} from "@/services/api/nodes";
import { getBuildingOverview, getBuildings } from "@/services/api/buildings";
import { getTelemetryLogs, getTelemetrySummary } from "@/services/api/telemetry";
import { USE_MOCK } from "@/services/http";
import type { RealtimeEvent } from "@/services/realtime";
import {
  ALL_FLOORS,
  ALL_ZONES,
  buildingPermissions,
  getUniqueFloorNames,
  getDeviceName,
  getZoneName,
  interpolate,
  TRANSLATIONS,
  type FloorFilter,
  isDeviceOnline,
} from "@/lib";
import { useUiStore } from "../ui/useUIStore";
import { useAuthStore } from "../auth/useAuthStore";

function canManageDevices(
  { buildingId, building }: Pick<BuildingState, "buildingId" | "building">,
  floor?: string,
) {
  const permissions = buildingPermissions(useAuthStore.getState().adminUser, buildingId);
  return permissions.manageDevices && building?.id === buildingId &&
    (floor === undefined || getUniqueFloorNames(building.floors).includes(floor));
}

const ACTIVE_BUILDING_STORAGE_KEY = "gardavolt-active-building-id";

function readPersistedActiveBuildingId(): string | null {
  if (typeof window === "undefined") return null;
  return (
    window.localStorage.getItem(ACTIVE_BUILDING_STORAGE_KEY)?.trim() || null
  );
}

function persistActiveBuildingId(buildingId: string | null): void {
  if (typeof window === "undefined") return;
  if (buildingId) {
    window.localStorage.setItem(ACTIVE_BUILDING_STORAGE_KEY, buildingId);
  } else {
    window.localStorage.removeItem(ACTIVE_BUILDING_STORAGE_KEY);
  }
}

interface BuildingState {
  dashboardReady: boolean;
  devices: BuildingDevice[];
  schedules: ScheduleRule[];
  buildings: BackendBuilding[];
  buildingsLoading: boolean;
  buildingId: string | null;
  building: BackendBuilding | null;
  controllerNodes: ControllerNode[];
  overviewSummary: BuildingOverview["summary"] | null;
  liveTrend: PowerTrendPoint[];
  telemetrySummary: TelemetrySummaryEntry[];
  telemetrySummaryFailed: boolean;
  telemetryUpdatedAt: number | null;
  telemetryLogs: TelemetryLog[];
  connectionStatus: "connected" | "disconnected";
  selectedFloor: FloorFilter;
  selectedZone: string;
  lastReconciledAt: number | null;
  fetchDevices: () => Promise<void>;
  refreshActiveBuildingStatus: () => Promise<void>;
  setDashboardReady: (ready: boolean) => void;
  resetForLogout: () => void;
  refreshTelemetrySummary: () => Promise<void>;
  restoreActiveBuildingId: () => void;
  removeControllerNode: (nodeId: string) => Promise<void>;
  setAvailableBuildings: (buildings: BackendBuilding[]) => void;
  setActiveBuilding: (buildingId: string) => Promise<void>;
  addDevice: (device: DeviceRegistrationInput) => Promise<boolean>;
  updateDevice: (deviceId: string, updates: Partial<Device>) => Promise<boolean>;
  addSchedule: (schedule: Omit<ScheduleRule, "id">) => Promise<boolean>;
  toggleSchedule: (scheduleId: string, enabled?: boolean) => Promise<void>;
  updateSchedule: (schedule: ScheduleRule) => Promise<boolean>;
  deleteSchedule: (scheduleId: string) => Promise<void>;
  setSelectedFloor: (floor: FloorFilter) => void;
  setSelectedZone: (zone: string) => void;
  toggleDevice: (
    deviceId: string,
    targetState?: boolean,
    refreshTelemetry?: boolean,
  ) => Promise<boolean>;
  removeDevice: (deviceId: string) => Promise<void>;
  applyRealtimeEvent: (event: RealtimeEvent) => void;
  setConnectionStatus: (status: "connected" | "disconnected") => void;
  masterFloorOff: (floor?: string) => Promise<boolean>;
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

let buildingFetchSequence = 0;
let telemetryFetchSequence = 0;
let nodeStatusFetchSequence = 0;

export const useBuildingStore = create<BuildingState>((set, get) => ({
  dashboardReady: false,
  devices: [],
  schedules: USE_MOCK ? initialSchedules : [],
  buildings: [],
  buildingsLoading: true,
  buildingId: null,
  building: null,
  controllerNodes: [],
  overviewSummary: null,
  telemetrySummary: [],
  telemetrySummaryFailed: false,
  liveTrend: [],
  telemetryUpdatedAt: null,
  telemetryLogs: [],
  connectionStatus: USE_MOCK ? "connected" : "disconnected",
  selectedFloor: ALL_FLOORS,
  selectedZone: ALL_ZONES,
  lastReconciledAt: null,
  setDashboardReady: (ready) => set({ dashboardReady: ready }),
  resetForLogout: () => {
    persistActiveBuildingId(null);
    buildingFetchSequence += 1;
    telemetryFetchSequence += 1;
    set({
      dashboardReady: false,
      devices: [],
      schedules: USE_MOCK ? initialSchedules : [],
      buildings: [],
      buildingsLoading: true,
      buildingId: null,
      building: null,
      controllerNodes: [],
      overviewSummary: null,
      telemetrySummary: [],
      telemetrySummaryFailed: false,
      liveTrend: [],
      telemetryUpdatedAt: null,
      telemetryLogs: [],
      connectionStatus: USE_MOCK ? "connected" : "disconnected",
      selectedFloor: ALL_FLOORS,
      selectedZone: ALL_ZONES,
      lastReconciledAt: null,
    });
  },
  restoreActiveBuildingId: () => {
    const account = useAuthStore.getState().adminUser;
    const persistedBuildingId = readPersistedActiveBuildingId();
    const buildingId =
      account?.role === "SUPER_ADMIN"
        ? get().buildingId || persistedBuildingId
        : account?.buildingId ?? null;
    if (account) persistActiveBuildingId(buildingId);
    if (get().buildingId !== buildingId) {
      const building = get().buildings.find((item) => item.id === buildingId) ?? null;
      set({
        buildingId,
        building,
        devices: [],
        controllerNodes: [],
        schedules: [],
        overviewSummary: null,
        telemetrySummary: [],
        telemetrySummaryFailed: false,
        liveTrend: [],
        telemetryUpdatedAt: null,
        telemetryLogs: [],
        lastReconciledAt: null,
        selectedFloor: ALL_FLOORS,
      });
    }
  },
  removeControllerNode: async (nodeId) => {
    const buildingId = get().buildingId;
    if (!canManageDevices(get())) return;
    await deleteControllerNodeRequest(nodeId);
    set((state) => ({
      controllerNodes: state.controllerNodes.filter((node) => node.id !== nodeId),
    }));
    if (!buildingId) return;

    try {
      const controllerNodes = await getControllerNodes(buildingId);
      if (get().buildingId === buildingId)       set({ controllerNodes });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : TRANSLATIONS[useUiStore.getState().locale].notifications.loadFailed,
      );
    }
  },
  fetchDevices: async () => {
    const requestSequence = ++buildingFetchSequence;
    if (USE_MOCK) {
      const devices = await getDevices();
      const account = useAuthStore.getState().adminUser;
      const buildingId =
        account?.role === "SUPER_ADMIN"
          ? "gardavolt-hq"
          : account?.buildingId ?? "gardavolt-hq";
      const building: BackendBuilding = {
        id: buildingId,
        code:
          account?.building?.code ??
          (account?.role === "SUPER_ADMIN" ? "GARDA-HQ" : buildingId),
        name:
          account?.building?.name ??
          (account?.role === "SUPER_ADMIN" ? "GardaVolt HQ" : buildingId),
        address: account?.building?.address ?? null,
        timezone: "Asia/Jakarta",
        floors: account?.building?.floors ?? ["Floor 1", "Floor 2", "Floor 3"],
      };
      if (requestSequence === buildingFetchSequence) {
        const buildings = [building];
        set({
          devices,
          buildings,
          buildingsLoading: false,
          buildingId,
          building,
          connectionStatus: "connected",
        });
        persistActiveBuildingId(buildingId);
      }
      return;
    }
    const account = useAuthStore.getState().adminUser;
    const storedBuildingId = readPersistedActiveBuildingId();
    if (account?.role !== "SUPER_ADMIN") {
      persistActiveBuildingId(account?.buildingId ?? null);
      if (account?.buildingId && get().buildingId !== account.buildingId) {
        set({
          buildingId: account.buildingId,
          building: null,
          devices: [],
          controllerNodes: [],
          schedules: [],
          overviewSummary: null,
          telemetrySummary: [],
          telemetrySummaryFailed: false,
          liveTrend: [],
          telemetryUpdatedAt: null,
          telemetryLogs: [],
        });
      }
    } else if (!get().buildingId && storedBuildingId) {
      set({ buildingId: storedBuildingId });
    }
    if (get().buildings.length === 0) set({ buildingsLoading: true });

    let buildings: BackendBuilding[];
    try {
      buildings = await getBuildings();
    } catch (error) {
      if (requestSequence === buildingFetchSequence) {
        set({ buildingsLoading: false });
      }
      throw error;
    }
    if (requestSequence !== buildingFetchSequence) return;

    const currentBuildingId = get().buildingId || storedBuildingId;
    const preferredBuildingId =
      account?.role === "SUPER_ADMIN" ? currentBuildingId : account?.buildingId;
    const building =
      account?.role === "SUPER_ADMIN"
        ? buildings.find((item) => item.id === preferredBuildingId) ?? buildings[0]
        : buildings.find((item) => item.id === preferredBuildingId) ??
          (account?.buildingId
            ? {
                id: account.buildingId,
                code: account.building?.code ?? account.buildingId,
                name: account.building?.name ?? account.buildingId,
                address: account.building?.address ?? null,
                timezone: "Asia/Jakarta",
                floors: account.building?.floors ?? [],
              }
            : undefined);
    const selectedBuildingId =
      building?.id ??
      (account?.role === "SUPER_ADMIN" ? null : account?.buildingId ?? null);
    persistActiveBuildingId(selectedBuildingId);
    set({
      buildings,
      buildingsLoading: false,
      buildingId: selectedBuildingId,
      building: building ?? null,
    });
    if (!building) {
      set({
        devices: [],
        controllerNodes: [],
        schedules: [],
        overviewSummary: null,
        telemetrySummary: [],
        telemetrySummaryFailed: false,
        liveTrend: [],
        telemetryUpdatedAt: null,
        telemetryLogs: [],
      });
      return;
    }
    const [overview, controllerNodes, schedules, telemetrySummary, telemetryLogs] =
      await Promise.all([
        getBuildingOverview(building.id),
        getControllerNodes(building.id),
        getBackendSchedules(building.id),
        getTelemetrySummary(building.id).catch(() => null),
        getTelemetryLogs(building.id).catch(() => []),
      ]);
    if (
      requestSequence !== buildingFetchSequence ||
      get().buildingId !== building.id
    ) {
      return;
    }
    set({
      devices: mapBackendOverviewDevices(overview, controllerNodes),
      controllerNodes,
      schedules,
      overviewSummary: overview.summary,
      telemetrySummary: telemetrySummary ?? [],
      telemetrySummaryFailed: telemetrySummary === null,
      telemetryUpdatedAt: Date.now(),
      telemetryLogs,
      lastReconciledAt: Date.now(),
    });
  },
  refreshActiveBuildingStatus: async () => {
    const buildingId = get().buildingId;
    if (!buildingId || USE_MOCK) return;

    const requestSequence = ++nodeStatusFetchSequence;
    const [overview, controllerNodes] = await Promise.all([
      getBuildingOverview(buildingId),
      getControllerNodes(buildingId),
    ]);
    if (
      requestSequence !== nodeStatusFetchSequence ||
      get().buildingId !== buildingId
    ) {
      return;
    }

    set({
      devices: mapBackendOverviewDevices(overview, controllerNodes),
      controllerNodes,
      overviewSummary: overview.summary,
      telemetryUpdatedAt: Date.now(),
      lastReconciledAt: Date.now(),
    });
  },
  refreshTelemetrySummary: async () => {
    const buildingId = get().buildingId;
    if (!buildingId || USE_MOCK) return;

    // Keep the previous series visible until the new hourly buckets arrive.
    const requestSequence = ++telemetryFetchSequence;
    const summary = await getTelemetrySummary(buildingId).catch(() => null);
    if (
      requestSequence !== telemetryFetchSequence ||
      get().buildingId !== buildingId
    ) return;

    if (summary === null) {
      set({ telemetrySummaryFailed: true });
    } else {
      set({ telemetrySummary: summary, telemetrySummaryFailed: false });
    }
  },
  setAvailableBuildings: (buildings) => {
    const account = useAuthStore.getState().adminUser;
    const activeBuildingId = get().buildingId;
    const persistedBuildingId = readPersistedActiveBuildingId();
    const preferredBuildingId =
      account?.role === "SUPER_ADMIN"
        ? activeBuildingId || persistedBuildingId
        : account?.buildingId;
    const matchingBuilding = buildings.find(
      (building) => building.id === preferredBuildingId,
    );
    const nextBuildingId =
      account?.role === "SUPER_ADMIN"
        ? matchingBuilding?.id ?? buildings[0]?.id ?? null
        : account?.buildingId ?? null;
    const nextBuilding =
      buildings.find((building) => building.id === nextBuildingId) ?? null;
    persistActiveBuildingId(nextBuildingId);
    if (activeBuildingId !== nextBuildingId) {
      telemetryFetchSequence += 1;
      set({
        buildings,
        buildingsLoading: false,
        buildingId: nextBuildingId,
        building: nextBuilding,
        devices: [],
        controllerNodes: [],
        schedules: [],
        overviewSummary: null,
        telemetrySummary: [],
        telemetrySummaryFailed: false,
        liveTrend: [],
        telemetryUpdatedAt: null,
        telemetryLogs: [],
        lastReconciledAt: null,
        selectedFloor: ALL_FLOORS,
      });
    } else {
      set({
        buildings,
        buildingsLoading: false,
        buildingId: nextBuildingId,
        building: nextBuilding,
      });
    }
    if (activeBuildingId !== nextBuildingId) {
      void get().fetchDevices().catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : TRANSLATIONS[useUiStore.getState().locale].notifications.loadFailed,
        );
      });
    }
  },
  setActiveBuilding: async (buildingId) => {
    const account = useAuthStore.getState().adminUser;
    const allowed =
      buildingPermissions(account, get().buildingId).allBuildings &&
      get().buildings.some((building) => building.id === buildingId);
    if (!allowed) return;
    persistActiveBuildingId(buildingId);
    if (get().buildingId !== buildingId) {
      telemetryFetchSequence += 1;
      set({
        buildingId,
        building:
          get().buildings.find((building) => building.id === buildingId) ?? null,
        devices: [],
        controllerNodes: [],
        schedules: [],
        overviewSummary: null,
        telemetrySummary: [],
        telemetrySummaryFailed: false,
        liveTrend: [],
        telemetryUpdatedAt: null,
        telemetryLogs: [],
        lastReconciledAt: null,
        selectedFloor: ALL_FLOORS,
      });
    }
    try {
      await get().fetchDevices();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : TRANSLATIONS[useUiStore.getState().locale].notifications.loadFailed,
      );
    }
  },
  addDevice: async (registration) => {
    if (!canManageDevices(get(), registration.floor)) return false;
    const t = TRANSLATIONS[useUiStore.getState().locale];
    const controllerId = registration.controllerId.trim();
    const isValidControllerId = /^[A-Za-z0-9._:-]+$/.test(controllerId);
    const selectedModule = get().controllerNodes.find(
      (node) =>
        node.hardwareUid === controllerId || node.id === controllerId,
    );
    const totalPorts = selectedModule?.totalPorts ?? 4;
    if (!isValidControllerId) {
      toast.error(t.addDevice.validation.module);
      return false;
    }
    if (
      !Number.isInteger(registration.channel) ||
      registration.channel < 1 ||
      registration.channel > totalPorts
    ) {
      toast.error(t.addDevice.validation.channel);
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

    let newlyCreatedNode: ControllerNode | null = null;
    try {
      let device: BuildingDevice;
      if (USE_MOCK) {
        device = createRegisteredDevice(
          { ...registration, controllerId },
          devices,
        );
      } else {
        const buildingId = get().buildingId;
        if (!buildingId) throw new Error("No building is available for device registration.");
        let node = get().controllerNodes.find(
          (item) => item.hardwareUid === controllerId,
        );
        if (!node) {
          newlyCreatedNode = await createControllerNode({
            buildingId,
            hardwareUid: controllerId,
            name: `${registration.floor} controller`,
            floor: registration.floor,
            totalPorts: 4,
          });
          node = newlyCreatedNode;
        }
        const createdDevice = await createBackendDevice(
          registration,
          buildingId,
          node.id,
        );
        device = {
          ...createdDevice,
          isOnline: node.isOnline,
          lastHeartbeat:
            node.lastSeenAt ?? createdDevice.lastHeartbeat,
        };
      }
      set((state) => ({
        controllerNodes: newlyCreatedNode
          ? [...state.controllerNodes, newlyCreatedNode]
          : state.controllerNodes,
        devices: [...state.devices, device],
        lastReconciledAt: Date.now(),
      }));
      toast.success(
        interpolate(t.notifications.deviceAdded, { name: device.name }),
      );
      return true;
    } catch (error) {
      if (newlyCreatedNode) {
        try {
          await deleteControllerNodeRequest(newlyCreatedNode.id);
        } catch (cleanupError) {
          console.error("Could not remove controller node after device registration failed", cleanupError);
        }
      }
      toast.error(error instanceof Error ? error.message : t.notifications.deviceAdded);
      return false;
    }
  },
  updateDevice: async (deviceId, updates) => {
    if (!canManageDevices(get(), updates.floor)) return false;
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
    const selectedModule = get().controllerNodes.find(
      (node) =>
        node.hardwareUid === controllerId || node.id === controllerId,
    );
    const totalPorts = selectedModule?.totalPorts ?? 4;
    if (!/^[A-Za-z0-9._:-]+$/.test(controllerId)) {
      toast.error(t.addDevice.validation.module);
      return false;
    }
    if (
      !Number.isInteger(channel) ||
      channel < 1 ||
      channel > totalPorts
    ) {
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
    let updatedDevice: BuildingDevice;
    try {
      if (USE_MOCK) {
        updatedDevice = updateRegisteredDevice(currentDevice, normalizedUpdates);
      } else {
        const backendUpdates: Partial<Device> = {
          ...(updates.name !== undefined && { name: normalizedUpdates.name }),
          ...(updates.zone !== undefined && { zone: normalizedUpdates.zone }),
          ...(updates.floor !== undefined && { floor: updates.floor }),
          ...(updates.category !== undefined && {
            category: updates.category,
          }),
          ...(nextWattage !== undefined && {
            wattage: nextWattage,
            ratedWattage: nextWattage,
          }),
        };
        const saved = await updateBackendDevice(deviceId, backendUpdates);
        updatedDevice = {
          ...currentDevice,
          ...saved,
          ...(updates.floor !== undefined && { floor: updates.floor }),
          nodeCode: currentDevice.nodeCode,
          controllerId: currentDevice.controllerId,
          channel: currentDevice.channel,
          relayChannel: currentDevice.relayChannel,
          isOnline: currentDevice.isOnline,
          lastHeartbeat: currentDevice.lastHeartbeat,
          gpioPin: currentDevice.gpioPin,
          contactMode: currentDevice.contactMode,
          mqttTopic: currentDevice.mqttTopic,
        };
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t.notifications.deviceUpdated);
      return false;
    }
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
    if (nextWattage !== undefined) {
      void get().refreshTelemetrySummary();
    }
    if (!USE_MOCK && updates.floor !== undefined) {
      try {
        await get().refreshActiveBuildingStatus();
      } catch (error) {
        console.error("Device was saved, but building data refresh failed.", error);
        toast.error(
          error instanceof Error
            ? `Device saved, but active building data could not be refreshed: ${error.message}`
            : "Device saved, but active building data could not be refreshed.",
        );
        return true;
      }
    }
    toast.success(
      interpolate(t.notifications.deviceUpdated, {
        name: getDeviceName(updatedDevice.id, updatedDevice.name, t),
      }),
    );
    return true;
  },
  addSchedule: async (schedule) => {
    const t = TRANSLATIONS[useUiStore.getState().locale].schedules;
    const draft: ScheduleRule = { ...schedule, id: crypto.randomUUID() };
    try {
      const saved = USE_MOCK
        ? draft
        : await createBackendSchedule(draft, get().devices);
      set((state) => ({ schedules: [...state.schedules, saved] }));
      toast.success(t.created);
      return true;
    } catch {
      return false;
    }
  },
  toggleSchedule: async (scheduleId, requestedEnabled) => {
    const schedule = get().schedules.find((item) => item.id === scheduleId);
    if (!schedule) return;
    const enabled = requestedEnabled ?? !schedule.enabled;
    const updated = { ...schedule, enabled };
    set((state) => ({
      schedules: state.schedules.map((item) =>
        item.id === scheduleId ? updated : item,
      ),
    }));
    const t = TRANSLATIONS[useUiStore.getState().locale].schedules;
    try {
      if (!USE_MOCK) await toggleBackendSchedule(updated);
    } catch (error) {
      set((state) => ({
        schedules: state.schedules.map((item) =>
          item.id === scheduleId ? schedule : item,
        ),
      }));
      toast.error(error instanceof Error ? error.message : t.failed);
      return;
    }
    toast.success(
      interpolate(enabled ? t.enabledToast : t.disabledToast, {
        name: schedule.name,
      }),
    );
  },
  updateSchedule: async (schedule) => {
    const previous = get().schedules.find((item) => item.id === schedule.id);
    if (!previous) return false;
    const t = TRANSLATIONS[useUiStore.getState().locale].schedules;
    try {
      const saved = USE_MOCK
        ? schedule
        : await updateBackendSchedule(schedule, previous, get().devices);
      set((state) => ({
        schedules: state.schedules.map((item) =>
          item.id === schedule.id ? saved : item,
        ),
      }));
      toast.success(t.updated);
      return true;
    } catch {
      return false;
    }
  },
  deleteSchedule: async (scheduleId) => {
    const schedule = get().schedules.find((item) => item.id === scheduleId);
    if (!schedule) return;
    const t = TRANSLATIONS[useUiStore.getState().locale].schedules;
    try {
      if (!USE_MOCK) await deleteBackendSchedule(schedule);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t.failed);
      return;
    }
    set((state) => ({
      schedules: state.schedules.filter((item) => item.id !== scheduleId),
    }));
    toast.success(t.deleted);
  },
  setSelectedFloor: (selectedFloor) =>
    set({ selectedFloor, selectedZone: ALL_ZONES }),
  setSelectedZone: (selectedZone) => set({ selectedZone }),
  removeDevice: async (deviceId) => {
    if (!canManageDevices(get())) return;
    const device = get().devices.find((item) => item.id === deviceId);
    if (!device) return;

    const t = TRANSLATIONS[useUiStore.getState().locale];
    if (!USE_MOCK) {
      try {
        await deleteBackendDevice(deviceId);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : t.notifications.deviceRemoved);
        return;
      }
    }

    set((state) => ({
      devices: state.devices.filter((item) => item.id !== deviceId),
      schedules: state.schedules.flatMap((schedule) => {
        if (
          schedule.targetType === "DEVICE" &&
          (schedule.targetId === deviceId ||
            schedule.targetId === device.nodeCode)
        ) {
          return [];
        }
        if (!schedule.backendEntries) return [schedule];
        const backendEntries = schedule.backendEntries.filter(
          (entry) => entry.deviceId !== deviceId,
        );
        return backendEntries.length
          ? [{ ...schedule, backendEntries }]
          : [];
      }),
      lastReconciledAt: Date.now(),
    }));

    toast.success(
      interpolate(t.notifications.deviceRemoved, {
        name: getDeviceName(device.id, device.name, t),
      }),
    );
  },
  toggleDevice: async (deviceId, requestedState, refreshTelemetry = true) => {
    const device = get().devices.find((item) => item.id === deviceId);
    if (!device || device.category !== "lighting") return false;
    if (!isDeviceOnline(device, get().controllerNodes)) {
      const t = TRANSLATIONS[useUiStore.getState().locale];
      toast.warning(
        interpolate(t.notifications.nodeOffline, {
          roomName: getZoneName(device.zone, t),
        }),
      );
      return false;
    }
    const buildingId = get().buildingId;
    const targetState = requestedState ?? !device.targetState;
    set((state) => ({
      devices: state.devices.map((item) =>
        item.id === deviceId ? { ...item, targetState } : item,
      ),
    }));

    let actualState: boolean;
    try {
      actualState = USE_MOCK
        ? await reconcileDeviceState(device, targetState)
        : await toggleConfirmedDevice(deviceId, targetState);
    } catch (error) {
      set((state) => ({
        devices: state.devices.map((item) =>
          item.id === deviceId &&
          item.category === "lighting" &&
          item.targetState === targetState
            ? {
                ...item,
                targetState: device.targetState,
                actualState: device.actualState,
              }
            : item,
        ),
      }));
      toast.error(
        error instanceof Error
          ? error.message
          : TRANSLATIONS[useUiStore.getState().locale].notifications.commandFailed,
      );
      return false;
    }
    if (get().buildingId !== buildingId) return true;
    set((state) => {
      const currentDevice = state.devices.find((item) => item.id === deviceId);
      const activeDelta =
        currentDevice?.actualState === undefined
          ? 0
          : Number(actualState) - Number(currentDevice.actualState);
      return {
        devices: state.devices.map((item) =>
          item.id === deviceId && item.category === "lighting"
            ? {
                ...item,
                actualState,
                targetState: item.targetState === targetState
                  ? actualState
                  : item.targetState,
              }
            : item,
        ),
        overviewSummary: state.overviewSummary
          ? {
              ...state.overviewSummary,
              activeDevices: Math.max(
                0,
                state.overviewSummary.activeDevices + activeDelta,
              ),
            }
          : null,
        telemetryUpdatedAt: null,
      };
    });
    if (refreshTelemetry) {
      void get().refreshTelemetrySummary();
    }
    const reconciledDevice = get().devices.find(
      (item): item is SwitchableDevice =>
        item.id === deviceId && item.category === "lighting",
    );
    if (
      reconciledDevice &&
      reconciledDevice.targetState === reconciledDevice.actualState
    ) {
      set({ lastReconciledAt: Date.now() });
      const t = TRANSLATIONS[useUiStore.getState().locale];
      toast.success(
        interpolate(actualState ? t.notifications.nodeOn : t.notifications.nodeOff, {
          roomName: getZoneName(reconciledDevice.zone, t),
        }),
      );
    }
    return true;
  },
  masterFloorOff: async (floor) => {
    const devices = get().devices.filter(
      (device): device is SwitchableDevice =>
        device.category === "lighting" &&
        device.isAvailable &&
        isDeviceOnline(device, get().controllerNodes) &&
        (floor === undefined || device.floor === floor),
    );
    if (!devices.length) return false;
    const results = await Promise.all(
      devices.map((device) => get().toggleDevice(device.id, false, false)),
    );
    if (devices.length) void get().refreshTelemetrySummary();
    if (results.every(Boolean)) {
      set({ lastReconciledAt: Date.now() });
      const t = TRANSLATIONS[useUiStore.getState().locale];
      toast.success(interpolate(t.notifications.masterOff, { count: devices.length }));
      return true;
    }
    return false;
  },
  emergencyMasterOff: async () => {
    const success = await get().masterFloorOff();
    const notifications =
      TRANSLATIONS[useUiStore.getState().locale].notifications;
    if (success) toast.warning(notifications.emergencyOff);
    else toast.error(notifications.emergencyOffFailed);
  },
  applyRealtimeEvent: (event) => {
    if (event.type === "building:updated") {
      const { buildingId, building } = event.payload;
      const { floors } = building;
      const active = get().building;
      const merge = (item: BackendBuilding) =>
        item.id === buildingId ? { ...item, ...building } : item;
      set((state) => ({
        buildings: state.buildings.map(merge),
        building: state.building && merge(state.building),
      }));
      if (active?.id !== buildingId || (active.floors.length === floors.length &&
        active.floors.every((name, i) => name === floors[i]))) return;
      const { selectedFloor, setSelectedFloor, refreshActiveBuildingStatus } = get();
      if (selectedFloor !== ALL_FLOORS && !floors.includes(selectedFloor)) setSelectedFloor(ALL_FLOORS);
      void refreshActiveBuildingStatus().catch(() => {
        toast.error(TRANSLATIONS[useUiStore.getState().locale].notifications.loadFailed);
      });
      return;
    }
    const now = Date.now();
    const eventBuildingId =
      "buildingId" in event.payload ? event.payload.buildingId : undefined;
    if (eventBuildingId && eventBuildingId !== get().buildingId) return;
    switch (event.type) {
      case "device:updated": {
        const actualState = event.payload.state === "ON";
        set((state) => {
          const current = state.devices.find(
            (device) => device.id === event.payload.deviceId,
          );
          const activeDelta =
            current?.actualState === undefined
              ? 0
              : Number(actualState) - Number(current.actualState);
          return {
            devices: state.devices.map((device) =>
              device.id === event.payload.deviceId
                ? {
                    ...device,
                    currentWatt: event.payload.currentWatt,
                    lastHeartbeat:
                      event.payload.lastToggledAt ?? new Date(now).toISOString(),
                    actualState,
                    targetState: actualState,
                  }
                : device,
            ),
            overviewSummary: state.overviewSummary
              ? {
                  ...state.overviewSummary,
                  activeDevices: Math.max(
                    0,
                    state.overviewSummary.activeDevices + activeDelta,
                  ),
                }
              : null,
            telemetryUpdatedAt: null,
            lastReconciledAt: now,
          };
        });
        return;
      }
      case "node:status": {
        set((state) => {
          const node = state.controllerNodes.find(
            (item) => item.id === event.payload.id,
          );
          const onlineDelta = node
            ? Number(event.payload.isOnline) - Number(node.isOnline)
            : 0;
          return {
            controllerNodes: state.controllerNodes.map((item) =>
              item.id === event.payload.id
                ? {
                    ...item,
                    isOnline: event.payload.isOnline,
                    ipAddress: event.payload.ipAddress,
                    wifiRssi: event.payload.wifiRssi,
                    lastSeenAt: event.payload.lastSeenAt,
                  }
                : item,
            ),
            devices: state.devices.map((device) =>
              device.controllerId === event.payload.hardwareUid ||
              device.nodeCode === event.payload.hardwareUid
                ? {
                    ...device,
                    isOnline: event.payload.isOnline,
                    lastHeartbeat: event.payload.lastSeenAt ?? "Not connected",
                  }
                : device,
            ),
            overviewSummary: state.overviewSummary
              ? {
                  ...state.overviewSummary,
                  onlineNodes: Math.max(
                    0,
                    state.overviewSummary.onlineNodes + onlineDelta,
                  ),
                }
              : null,
            lastReconciledAt: now,
          };
        });
        return;
      }
      case "telemetry:updated":
        set((state) => ({
          // Keep the latest building reading per ten seconds for the short ranges.
          liveTrend: [
            ...state.liveTrend.filter(point =>
              point.timestamp > now - 3_600_000 &&
              Math.floor(point.timestamp / 10_000) !== Math.floor(now / 10_000)
            ),
            {
              timestamp: now,
              powerW: event.payload.totalBuildingWatt,
              currentA: event.payload.totalBuildingCurrentA ?? null,
            },
          ],
          devices: state.devices.map((device) =>
            device.id === event.payload.deviceId
              ? { ...device, currentWatt: event.payload.currentWatt }
              : device,
          ),
          overviewSummary: state.overviewSummary
            ? {
                ...state.overviewSummary,
                totalCurrentWatts: event.payload.totalBuildingWatt,
              }
            : null,
          telemetryUpdatedAt: now,
          lastReconciledAt: now,
        }));
        return;
      case "schedule:triggered": {
        const actualState = event.payload.actionState === "ON";
        set((state) => {
          const current = state.devices.find(
            (device) => device.id === event.payload.deviceId,
          );
          const activeDelta =
            current?.actualState === undefined
              ? 0
              : Number(actualState) - Number(current.actualState);
          return {
            devices: state.devices.map((device) =>
              device.id === event.payload.deviceId
                ? { ...device, actualState, targetState: actualState }
                : device,
            ),
            overviewSummary: state.overviewSummary
              ? {
                  ...state.overviewSummary,
                  activeDevices: Math.max(
                    0,
                    state.overviewSummary.activeDevices + activeDelta,
                  ),
                }
              : null,
            telemetryUpdatedAt: null,
            lastReconciledAt: now,
          };
        });
      }
    }
  },
  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
}));
