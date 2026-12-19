"use client";

import { create } from "zustand";
import { toast } from "sonner";
import type {
  BackendBuilding,
  BuildingDevice,
  BuildingOverview,
  CommandResult,
  MeterUpdatedEvent,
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
  toggleBackendDevice,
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
  lightStatus,
  controllerPortCount,
} from "@/lib";
import {
  aggregateCommands, commandResult, isOld, mergeSnapshot, reconcileReport, withWatts,
  type DeviceUpdate,
} from "./commands";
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
  metersByNode: Record<string, MeterUpdatedEvent>;
  telemetrySummary: TelemetrySummaryEntry[];
  telemetrySummaryFailed: boolean;
  telemetryUpdatedAt: number | null;
  lastSyncedAt: number | null;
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
  ) => Promise<CommandResult>;
  runLightBatch: (ids: string[], target: boolean) => Promise<CommandResult[]>;
  removeDevice: (deviceId: string) => Promise<void>;
  applyRealtimeEvent: (event: RealtimeEvent) => void;
  setConnectionStatus: (status: "connected" | "disconnected") => void;
  masterFloorOff: (floor?: string) => Promise<CommandResult[]>;
  emergencyMasterOff: () => Promise<CommandResult[]>;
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

const inFlight = new Map<string, DeviceUpdate[]>();

function resetBuildingData() {
  inFlight.clear();
  nodeStatusFetchSequence++;
  telemetryFetchSequence++;
  return {
    devices: [], controllerNodes: [], schedules: [], overviewSummary: null,
    telemetrySummary: [], telemetrySummaryFailed: false, liveTrend: [],
    metersByNode: {}, telemetryUpdatedAt: null, lastSyncedAt: null, telemetryLogs: [], lastReconciledAt: null,
  };
}

function latestSample(previous: number | null, ...timestamps: (string | null | undefined)[]) {
  let latest = previous;
  for (const timestamp of timestamps) {
    if (!timestamp) continue;
    const time = Date.parse(timestamp);
    if (Number.isFinite(time) && (latest === null || time > latest)) latest = time;
  }
  return latest;
}

function overviewTelemetry(state: BuildingState, overview: BuildingOverview) {
  const metersByNode: BuildingState["metersByNode"] = {};
  const nodes = new Set(overview.nodes.map((node) => node.id));
  for (const meter of overview.meters ?? []) {
    if (meter.buildingId === state.buildingId && nodes.has(meter.nodeId) &&
        Number.isFinite(Date.parse(meter.sampledAt))) metersByNode[meter.nodeId] = meter;
  }
  // A live sample can arrive while the overview request is in flight.
  for (const meter of Object.values(state.metersByNode)) {
    const incoming = metersByNode[meter.nodeId];
    if (nodes.has(meter.nodeId) && (!incoming || Date.parse(meter.sampledAt) > Date.parse(incoming.sampledAt))) {
      metersByNode[meter.nodeId] = meter;
    }
  }
  return {
    metersByNode,
    telemetryUpdatedAt: latestSample(state.telemetryUpdatedAt,
      ...Object.values(metersByNode).map((m) => m.sampledAt), ...overview.devices.map((d) => d.wattAt)),
    lastSyncedAt: Date.now(),
  };
}

function deviceChange(state: BuildingState, previous: BuildingDevice, next: BuildingDevice) {
  const delta = Number(!!next.actualState) - Number(!!previous.actualState);
  return {
    devices: state.devices.map((item) => item.id === previous.id ? next : item),
    telemetryUpdatedAt: latestSample(state.telemetryUpdatedAt, next.wattAt),
    overviewSummary: state.overviewSummary && {
      ...state.overviewSummary,
      activeDevices: Math.max(0, state.overviewSummary.activeDevices + delta),
    },
    lastReconciledAt: next.commandStatus === "pending" ? state.lastReconciledAt : Date.now(),
  };
}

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
  metersByNode: {},
  telemetryUpdatedAt: null,
  lastSyncedAt: null,
  telemetryLogs: [],
  connectionStatus: USE_MOCK ? "connected" : "disconnected",
  selectedFloor: ALL_FLOORS,
  selectedZone: ALL_ZONES,
  lastReconciledAt: null,
  setDashboardReady: (ready) => set({ dashboardReady: ready }),
  resetForLogout: () => {
    persistActiveBuildingId(null);
    buildingFetchSequence += 1;
    set({
      ...resetBuildingData(),
      dashboardReady: false,
      schedules: USE_MOCK ? initialSchedules : [],
      buildings: [],
      buildingsLoading: true,
      buildingId: null,
      building: null,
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
        ...resetBuildingData(),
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
          ...(get().buildingId !== buildingId ? resetBuildingData() : {}),
          devices: get().buildingId === buildingId ? mergeSnapshot(get().devices, devices) : devices,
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
          ...resetBuildingData(),
        });
      }
    } else if (!get().buildingId && storedBuildingId) {
      set({ ...resetBuildingData(), buildingId: storedBuildingId });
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
      ...(get().buildingId !== selectedBuildingId ? resetBuildingData() : {}),
      buildingId: selectedBuildingId,
      building: building ?? null,
    });
    if (!building) {
      set({
        ...resetBuildingData(),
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
      devices: mergeSnapshot(get().devices, mapBackendOverviewDevices(overview, controllerNodes)),
      controllerNodes,
      schedules,
      overviewSummary: overview.summary,
      telemetrySummary: telemetrySummary ?? [],
      telemetrySummaryFailed: telemetrySummary === null,
      ...overviewTelemetry(get(), overview),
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
      devices: mergeSnapshot(get().devices, mapBackendOverviewDevices(overview, controllerNodes)),
      controllerNodes,
      overviewSummary: overview.summary,
      ...overviewTelemetry(get(), overview),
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
      set({
        buildings,
        buildingsLoading: false,
        buildingId: nextBuildingId,
        building: nextBuilding,
        ...resetBuildingData(),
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
      set({
        buildingId,
        building:
          get().buildings.find((building) => building.id === buildingId) ?? null,
        ...resetBuildingData(),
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
    const totalPorts = controllerPortCount(selectedModule?.totalPorts);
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
        (device.channel ?? device.relayChannel) === registration.channel,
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
        let node = selectedModule;
        if (!node) {
          newlyCreatedNode = await createControllerNode({
            buildingId,
            hardwareUid: controllerId,
            name: `${registration.floor} controller`,
            floor: registration.floor,
            totalPorts,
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
      currentDevice.channel;
    const selectedModule = get().controllerNodes.find(
      (node) =>
        node.hardwareUid === controllerId || node.id === controllerId,
    );
    const totalPorts = controllerPortCount(selectedModule?.totalPorts);
    if (!/^[A-Za-z0-9._:-]+$/.test(controllerId)) {
      toast.error(t.addDevice.validation.module);
      return false;
    }
    if (
      channel === undefined ||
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
        (device.relayChannel ?? device.channel) === channel,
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
        device.id === deviceId ? mergeSnapshot([device], [updatedDevice])[0] : device,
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
    const buildingId = get().buildingId;
    const targetState = requestedState ?? !(device?.reportedState ?? device?.actualState);
    const t = TRANSLATIONS[useUiStore.getState().locale];
    const reject = (errorMessage = t.notifications.commandFailed): CommandResult => ({
      deviceId, targetState, ok: false, correlationId: null,
      reportedState: device?.reportedState ?? null, commandStatus: "failed", errorMessage,
    });
    if (!buildingId || device?.category !== "lighting" || !device.isAvailable) return reject();
    const status = lightStatus(device, get().controllerNodes);
    if (status === "syncing" || inFlight.has(deviceId)) return reject();
    if (status === "offline") {
      const message = interpolate(t.notifications.nodeOffline, { roomName: getZoneName(device.zone, t) });
      toast.warning(message);
      return reject(message);
    }

    // The server assigns the ID. Buffer reports that race the HTTP response.
    const early: DeviceUpdate[] = [];
    inFlight.set(deviceId, early);
    const lastCommandAt = new Date(Math.max(
      Date.now(),
      device.lastReportedAt ? Date.parse(device.lastReportedAt) || 0 : 0,
    )).toISOString();
    set((state) => ({
      devices: state.devices.map((item) => item.id !== deviceId ? item : {
        ...item, targetState, lastCommandAt, commandStatus: "pending",
        correlationId: null, errorMessage: undefined,
      }),
    }));

    let result: CommandResult;
    try {
      if (USE_MOCK) {
        const reportedState = await reconcileDeviceState(device, targetState);
        result = {
          deviceId, targetState, reportedState, ok: true,
          correlationId: crypto.randomUUID(), commandStatus: "acked",
        };
      } else {
        result = await toggleBackendDevice(deviceId, targetState);
      }
    } catch (error) {
      result = reject(error instanceof Error ? error.message : undefined);
    }
    if (inFlight.get(deviceId) !== early || get().buildingId !== buildingId) return reject();
    inFlight.delete(deviceId);
    const current = get().devices.find((item) => item.id === deviceId);
    if (current?.category !== "lighting" || current.commandStatus !== "pending") return reject();
    if (result.deviceId !== deviceId || result.targetState !== targetState ||
        (result.correlationId && result.correlationId === device.correlationId)) {
      result = reject();
    }
    const acked = result.commandStatus === "acked" && !!result.correlationId &&
      result.ok && result.reportedState === targetState;
    const pending = result.commandStatus === "pending" && !!result.correlationId;
    const commandStatus = acked ? "acked" : pending ? "pending" :
      result.commandStatus === "timeout" ? "timeout" : "failed";
    const reported = result.correlationId ? result.reportedState : null;
    let next: SwitchableDevice = {
      ...current,
      commandStatus,
      correlationId: result.correlationId,
      reportedState: reported ?? current.reportedState,
      actualState: reported ?? current.actualState,
      reportSource: reported === null ? current.reportSource : "rest",
      lastCommandAt: result.lastCommandAt ?? lastCommandAt,
      lastReportedAt: result.lastReportedAt ?? (acked ? new Date().toISOString() : current.lastReportedAt),
      errorMessage: result.errorMessage ?? (acked || pending ? undefined : t.notifications.commandFailed),
    };
    for (const update of early) {
      if (update.correlationId !== result.correlationId || !pending) continue;
      const reconciled = withWatts(reconcileReport(next, update), update);
      if (reconciled.category === "lighting") next = reconciled;
    }
    set(deviceChange(get(), current, next));
    const outcome = commandResult(next);
    if (outcome.ok) {
      toast.success(interpolate(next.actualState ? t.notifications.nodeOn : t.notifications.nodeOff, {
        roomName: getZoneName(next.zone, t),
      }));
    } else if (next.commandStatus !== "pending") {
      toast.error(next.errorMessage ?? t.notifications.commandFailed);
    }
    if (refreshTelemetry) void get().refreshTelemetrySummary();
    return outcome;
  },
  runLightBatch: async (ids, target) => {
    const buildingId = get().buildingId;
    const results = await Promise.all(ids.map((id) => get().toggleDevice(id, target, false)));
    if (buildingId === get().buildingId && ids.length) void get().refreshTelemetrySummary();
    return results;
  },
  masterFloorOff: async (floor) => {
    const ids = get().devices.filter((device) =>
      device.category === "lighting" && device.isAvailable &&
      isDeviceOnline(device, get().controllerNodes) &&
      (floor === undefined || device.floor === floor),
    ).map((device) => device.id);
    const buildingId = get().buildingId;
    const results = await get().runLightBatch(ids, false);
    if (buildingId === get().buildingId && results.length && results.every((result) => result.ok)) {
      const t = TRANSLATIONS[useUiStore.getState().locale];
      toast.success(interpolate(t.notifications.masterOff, { count: results.length }));
    }
    return results;
  },
  emergencyMasterOff: async () => {
    const buildingId = get().buildingId;
    const results = await get().masterFloorOff();
    if (buildingId === get().buildingId) {
      const notifications = TRANSLATIONS[useUiStore.getState().locale].notifications;
      const summary = aggregateCommands(results);
      if (summary.acked > 0 && summary.acked === results.length) toast.warning(notifications.emergencyOff);
      else if (!results.length || summary.failed || summary.timeout) toast.error(notifications.emergencyOffFailed);
    }
    return results;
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
    if (!get().buildingId || event.payload.buildingId !== get().buildingId) return;
    switch (event.type) {
      case "meter:updated": {
        const meter = event.payload;
        const previous = get().metersByNode[meter.nodeId];
        const sampled = Date.parse(meter.sampledAt);
        if (!Number.isFinite(sampled) || (previous && sampled < Date.parse(previous.sampledAt))) return;
        set((state) => ({
          metersByNode: { ...state.metersByNode, [meter.nodeId]: meter },
          telemetryUpdatedAt: latestSample(state.telemetryUpdatedAt, meter.sampledAt),
        }));
        return;
      }
      case "device:updated": {
        const update = event.payload;
        const current = get().devices.find((item) => item.id === update.deviceId);
        if (!current) return;
        if (current.commandStatus === "pending" && !current.correlationId) {
          if (update.correlationId) inFlight.get(current.id)?.push(update);
          return;
        }
        if (isOld(current, update.lastReportedAt ?? update.lastToggledAt)) return;
        const next = current.category === "lighting" ? reconcileReport(current, update) : current;
        if (next === current && (current.commandStatus === "pending" ||
            (current.correlationId && update.correlationId !== current.correlationId))) return;
        set(deviceChange(get(), current, withWatts(next, update)));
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
      case "telemetry:updated": {
        const { powerAvailable, partial, stale, totalBuildingWatt } = event.payload;
        const available = powerAvailable ?? get().overviewSummary?.powerAvailable;
        const powerW = available === false ? null : totalBuildingWatt;
        const timestamp = event.payload.sampledAt ?? event.payload.wattAt;
        const sampled = timestamp ? Date.parse(timestamp) : now;
        if (!Number.isFinite(sampled)) return;
        // Different meters can sample out of order. Only the building trend is global.
        const latest = get().liveTrend.at(-1)?.timestamp ?? 0;
        const device = get().devices.find((item) => item.id === event.payload.deviceId);
        if (device?.wattAt && sampled < Date.parse(device.wattAt)) return;
        set((state) => ({
          // Keep the latest building reading per ten seconds for the short ranges.
          liveTrend: sampled < latest ? state.liveTrend : [
            ...state.liveTrend.filter(point =>
              point.timestamp > sampled - 3_600_000 &&
              Math.floor(point.timestamp / 10_000) !== Math.floor(sampled / 10_000)
            ),
            {
              timestamp: sampled,
              powerW,
              partial,
              stale,
              currentA: event.payload.totalBuildingCurrentA ?? null,
            },
          ],
          devices: state.devices.map((device) =>
            device.id === event.payload.deviceId
              ? withWatts(device, event.payload)
              : device,
          ),
          overviewSummary: state.overviewSummary
            ? {
                ...state.overviewSummary,
                totalCurrentWatts: powerW,
                powerAvailable: available,
                partial: partial ?? state.overviewSummary.partial,
                stale: stale ?? state.overviewSummary.stale,
              }
            : null,
          telemetryUpdatedAt: latestSample(state.telemetryUpdatedAt, timestamp),
          lastReconciledAt: now,
        }));
        return;
      }
      case "schedule:triggered": {
        const { deviceId, correlationId, executedAt, actionState } = event.payload;
        const current = get().devices.find((item) => item.id === deviceId);
        // A trigger is a target, never evidence that the relay switched.
        if (!correlationId || current?.category !== "lighting" ||
            current.commandStatus === "pending" || current.correlationId === correlationId ||
            isOld(current, executedAt)) return;
        set(deviceChange(get(), current, {
          ...current, targetState: actionState === "ON", commandStatus: "pending",
          correlationId, lastCommandAt: executedAt, errorMessage: undefined,
        }));
      }
    }
  },
  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
}));
