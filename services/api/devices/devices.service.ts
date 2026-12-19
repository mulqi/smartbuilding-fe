import type {
  BackendDevice,
  BuildingOverview,
  BuildingDevice,
  CommandResult,
  ControllerNode,
  Device,
  DeviceRegistrationInput,
  SwitchableDevice,
  SystemCategory,
} from "@/types";
import { CHANNEL_GPIO_PINS } from "@/lib";
import { apiClient } from "../../http/client";

import { USE_MOCK } from "../../http/config";

export { USE_MOCK };

const categoryFromApi: Record<BackendDevice["category"], SystemCategory> = {
  LIGHTING: "lighting",
  HVAC: "hvac",
  POWER_OUTLET: "lighting",
  SECURITY: "cctv",
  OTHER: "access",
};

const categoryToApi: Record<SystemCategory, BackendDevice["category"]> = {
  lighting: "LIGHTING",
  hvac: "HVAC",
  cctv: "SECURITY",
  access: "OTHER",
};

function readState(state: BackendDevice["reportedState"]): boolean | null {
  if (state === "ON" || state === true) return true;
  if (state === "OFF" || state === false) return false;
  return null;
}

const deviceDefaults = {
  reportedState: null,
  commandStatus: "idle",
  reportSource: "unknown",
  correlationId: null,
  lastCommandAt: null,
  lastReportedAt: null,
  learnedWatt: null,
  wattSource: "none",
  wattAt: null,
  wattAvailable: false,
} as const;

export function mapBackendDevice(device: BackendDevice): BuildingDevice {
  const category = categoryFromApi[device.category];
  const reportedState = readState(device.reportedState);
  const common = {
    id: device.id,
    nodeCode: device.node?.hardwareUid ?? device.nodeId,
    controllerId: device.node?.hardwareUid ?? device.nodeId,
    channel: device.channel,
    relayChannel: device.channel,
    gpioPin: CHANNEL_GPIO_PINS[device.channel - 1],
    contactMode: "NO" as const,
    mqttTopic: `gardavolt/${device.node?.hardwareUid ?? device.nodeId}/ch${device.channel}/command`,
    name: device.name,
    floor: device.floor,
    zone: device.roomZone,
    isOnline: device.node?.isOnline ?? false,
    currentWatt: device.currentWatt,
    lastHeartbeat: device.lastToggledAt ?? "Not connected",
    ratedWattage: device.ratedWatt,
    targetState: device.state === "ON",
    reportedState,
    // Compatibility for consumers that still require a boolean.
    actualState: reportedState ?? (device.state === "ON"),
    commandStatus: device.commandStatus ?? deviceDefaults.commandStatus,
    reportSource: device.reportSource ?? deviceDefaults.reportSource,
    correlationId: device.correlationId ?? null,
    lastCommandAt: device.lastCommandAt ?? null,
    lastReportedAt: device.lastReportedAt ?? null,
    errorMessage: device.errorMessage,
    learnedWatt: device.learnedWatt ?? null,
    wattSource: device.wattSource ?? deviceDefaults.wattSource,
    wattAt: device.wattAt ?? null,
    wattAvailable: device.wattAvailable ?? false,
  };
  if (category === "lighting") {
    return {
      ...common,
      category,
      isAvailable: true,
      wattage: device.ratedWatt,
    };
  }
  if (category === "cctv") {
    return {
      ...common,
      category,
      isAvailable: false,
      resolution: "1080p",
    };
  }
  return { ...common, category, isAvailable: false };
}

export function mapBackendOverviewDevices(
  overview: BuildingOverview,
  controllerNodes: ControllerNode[] = [],
) {
  return overview.devices.map((device) => {
    const mapped = mapBackendDevice(device);
    const node = controllerNodes.find((item) => item.id === device.nodeId);
    return node
      ? {
          ...mapped,
          isOnline: node.isOnline,
          lastHeartbeat: node.lastSeenAt ?? (node.isOnline ? mapped.lastHeartbeat : "Not connected"),
        }
      : mapped;
  });
}

const initialDevices: BuildingDevice[] = [
  {
    ...deviceDefaults,
    id: "light-l1-lobby",
    nodeCode: "ESP32_L1_01",
    name: "Lobby downlights",
    category: "lighting",
    floor: "Floor 1",
    zone: "Main Lobby",
    isOnline: true,
    isAvailable: true,
    targetState: true,
    actualState: true,
    wattage: 420,
    lastHeartbeat: "2026-11-28T03:07:00+07:00",
  },
  {
    ...deviceDefaults,
    id: "light-l1-west",
    nodeCode: "ESP32_L1_02",
    name: "West corridor",
    category: "lighting",
    floor: "Floor 1",
    zone: "West Wing",
    isOnline: true,
    isAvailable: true,
    targetState: true,
    actualState: true,
    wattage: 280,
    lastHeartbeat: "2026-11-28T03:06:52+07:00",
  },
  {
    ...deviceDefaults,
    id: "light-l1-meeting",
    nodeCode: "ESP32_L1_03",
    name: "Meeting suite",
    category: "lighting",
    floor: "Floor 1",
    zone: "Meeting Rooms",
    isOnline: false,
    isAvailable: true,
    targetState: false,
    actualState: false,
    wattage: 360,
    lastHeartbeat: "2026-11-28T02:51:09+07:00",
  },
  {
    ...deviceDefaults,
    id: "light-l2-open",
    nodeCode: "ESP32_L2_01",
    name: "Open office",
    category: "lighting",
    floor: "Floor 2",
    zone: "North Office",
    isOnline: true,
    isAvailable: true,
    targetState: true,
    actualState: true,
    wattage: 680,
    lastHeartbeat: "2026-11-28T03:06:58+07:00",
  },
  {
    ...deviceDefaults,
    id: "light-l2-lab",
    nodeCode: "ESP32_L2_02",
    name: "Prototype lab",
    category: "lighting",
    floor: "Floor 2",
    zone: "Engineering",
    isOnline: true,
    isAvailable: true,
    targetState: false,
    actualState: false,
    wattage: 520,
    lastHeartbeat: "2026-11-28T03:06:55+07:00",
  },
  {
    ...deviceDefaults,
    id: "light-l3-board",
    nodeCode: "ESP32_L3_01",
    name: "Boardroom",
    category: "lighting",
    floor: "Floor 3",
    zone: "Executive",
    isOnline: true,
    isAvailable: true,
    targetState: false,
    actualState: false,
    wattage: 310,
    lastHeartbeat: "2026-11-28T03:06:48+07:00",
  },
  {
    ...deviceDefaults,
    id: "light-l3-terrace",
    nodeCode: "ESP32_L3_02",
    name: "Terrace perimeter",
    category: "lighting",
    floor: "Floor 3",
    zone: "Outdoor",
    isOnline: true,
    isAvailable: true,
    targetState: true,
    actualState: true,
    wattage: 240,
    lastHeartbeat: "2026-11-28T03:06:42+07:00",
  },
  {
    ...deviceDefaults,
    id: "hvac-l1",
    nodeCode: "BMS_HVAC_L1",
    name: "Floor 1 climate",
    category: "hvac",
    floor: "Floor 1",
    zone: "Mechanical",
    isOnline: false,
    isAvailable: false,
    lastHeartbeat: "Not connected",
  },
  {
    ...deviceDefaults,
    id: "hvac-l2",
    nodeCode: "BMS_HVAC_L2",
    name: "Floor 2 climate",
    category: "hvac",
    floor: "Floor 2",
    zone: "Mechanical",
    isOnline: false,
    isAvailable: false,
    lastHeartbeat: "Not connected",
  },
  {
    ...deviceDefaults,
    id: "access-lobby",
    nodeCode: "BMS_ACC_L1",
    name: "Lobby entry",
    category: "access",
    floor: "Floor 1",
    zone: "Main Lobby",
    isOnline: false,
    isAvailable: false,
    lastHeartbeat: "Not connected",
  },
  {
    ...deviceDefaults,
    id: "camera-lobby",
    nodeCode: "CAM_L1_01",
    name: "Lobby overview",
    category: "cctv",
    floor: "Floor 1",
    zone: "Main Lobby",
    isOnline: false,
    isAvailable: false,
    resolution: "4K",
    lastHeartbeat: "Not connected",
  },
  {
    ...deviceDefaults,
    id: "camera-loading",
    nodeCode: "CAM_L1_02",
    name: "Loading bay",
    category: "cctv",
    floor: "Floor 1",
    zone: "Service Entrance",
    isOnline: false,
    isAvailable: false,
    resolution: "1080p",
    lastHeartbeat: "Not connected",
  },
];

export async function getDevices(): Promise<BuildingDevice[]> {
  if (!USE_MOCK) {
    const devices = await apiClient.get<BackendDevice[]>("/devices");
    return devices.map(mapBackendDevice);
  }
  return initialDevices.map((device) => ({ ...device }));
}

export async function createBackendDevice(
  input: DeviceRegistrationInput,
  buildingId: string,
  nodeId: string,
): Promise<BuildingDevice> {
  const device = await apiClient.post<BackendDevice>("/devices", {
    buildingId,
    nodeId,
    channel: input.channel,
    name: input.name,
    roomZone: input.zone,
    floor: input.floor,
    category: categoryToApi[input.category],
    ratedWatt: input.ratedWattage ?? 0,
  });
  return {
    ...mapBackendDevice(device),
    nodeCode: input.controllerId,
    controllerId: input.controllerId,
  };
}

export async function updateBackendDevice(
  deviceId: string,
  updates: Partial<Device>,
): Promise<BuildingDevice> {
  const body: {
    name?: string;
    roomZone?: string;
    floor?: string;
    floorNumber?: number;
    category?: BackendDevice["category"];
    ratedWatt?: number;
  } = {};
  if (updates.name !== undefined) body.name = updates.name;
  if (updates.zone !== undefined) body.roomZone = updates.zone;
  if (updates.floor !== undefined) {
    body.floor = updates.floor;
    const floorNumberMatch = updates.floor.match(/(?:^|\D)(\d+)(?:\D|$)/);
    if (floorNumberMatch) {
      body.floorNumber = Number(floorNumberMatch[1]);
    }
  }
  if (updates.category !== undefined) {
    body.category = categoryToApi[updates.category];
  }
  const wattage = updates.ratedWattage ?? updates.wattage;
  if (wattage !== undefined) body.ratedWatt = wattage;
  if (!Object.keys(body).length) {
    throw new Error("The backend does not support changes to controller wiring.");
  }
  const device = await apiClient.patch<BackendDevice>(
    `/devices/${encodeURIComponent(deviceId)}`,
    body,
  );
  return mapBackendDevice(device);
}

export async function deleteBackendDevice(deviceId: string): Promise<void> {
  await apiClient.delete<unknown>(`/devices/${encodeURIComponent(deviceId)}`);
}

export async function toggleBackendDevice(
  deviceId: string,
  targetState: boolean,
): Promise<CommandResult> {
  const result = await apiClient.patch<{
    id: string;
    state: BackendDevice["state"];
    commandPublished: boolean;
    commandError?: string | null;
    correlationId: string | null;
    commandStatus: CommandResult["commandStatus"];
    reportedState: BackendDevice["reportedState"];
  }>(
    `/devices/${encodeURIComponent(deviceId)}/toggle`,
    { state: targetState ? "ON" : "OFF" },
  );
  const reportedState = readState(result.reportedState);
  const target = result.state === "ON";
  return {
    deviceId: result.id,
    ok: result.commandPublished === true && result.commandStatus === "acked" &&
      result.id === deviceId && target === targetState && reportedState === target,
    correlationId: result.correlationId ?? null,
    targetState: target,
    reportedState,
    commandStatus: result.commandStatus,
    ...(result.commandError && { errorMessage: result.commandError }),
  };
}

// Bridge for the boolean store until it handles the command lifecycle.
export async function toggleConfirmedDevice(
  deviceId: string,
  targetState: boolean,
): Promise<boolean> {
  const result = await toggleBackendDevice(deviceId, targetState);
  if (!result.ok || result.reportedState === null) {
    throw new Error(result.errorMessage ?? `Command not confirmed (${result.commandStatus})`);
  }
  return result.reportedState;
}

export function createRegisteredDevice(
  input: DeviceRegistrationInput,
  devices: BuildingDevice[],
): BuildingDevice {
  const controllerModule = devices.find(
    (device) => (device.controllerId ?? device.nodeCode) === input.controllerId,
  );
  const common = {
    ...deviceDefaults,
    id: crypto.randomUUID(),
    nodeCode: input.controllerId,
    controllerId: input.controllerId,
    channel: input.channel,
    relayChannel: input.channel,
    gpioPin: CHANNEL_GPIO_PINS[input.channel - 1],
    contactMode: "NO" as const,
    mqttTopic: `gardavolt/${input.controllerId}/ch${input.channel}/command`,
    name: input.name.trim(),
    floor: input.floor,
    zone: input.zone.trim(),
    isOnline: controllerModule?.isOnline ?? false,
    lastHeartbeat: controllerModule?.isOnline
      ? new Date().toISOString()
      : "Not connected",
  };

  switch (input.category) {
    case "lighting":
      return {
        ...common,
        category: "lighting",
        isAvailable: true,
        targetState: false,
        actualState: false,
        wattage: input.ratedWattage ?? 0,
        ratedWattage: input.ratedWattage ?? 0,
      };
    case "cctv":
      return {
        ...common,
        category: "cctv",
        isAvailable: false,
        resolution: "1080p",
      };
    case "hvac":
    case "access":
      return {
        ...common,
        category: input.category,
        isAvailable: false,
      };
  }
}

export function updateRegisteredDevice(
  device: BuildingDevice,
  updates: Partial<Device>,
): BuildingDevice {
  const controllerId = updates.controllerId?.trim() ||
    device.controllerId ||
    device.nodeCode;
  const relayChannel =
    updates.relayChannel ??
    updates.channel ??
    device.relayChannel ??
    device.channel;
  const ratedWattage =
    updates.ratedWattage ??
    (device.category === "lighting" ? updates.wattage : undefined) ??
    device.ratedWattage ??
    (device.category === "lighting" ? device.wattage : undefined);
  const updated = {
    ...device,
    ...updates,
    category: device.category,
    nodeCode: updates.controllerId ? controllerId : device.nodeCode,
    controllerId,
    channel: relayChannel,
    relayChannel,
    gpioPin:
      relayChannel === undefined
        ? device.gpioPin
        : CHANNEL_GPIO_PINS[relayChannel - 1],
    mqttTopic:
      relayChannel === undefined
        ? device.mqttTopic
        : `gardavolt/${controllerId}/ch${relayChannel}/command`,
  };

  if (device.category === "lighting") {
    return {
      ...updated,
      category: "lighting",
      isAvailable: true,
      targetState: device.targetState,
      actualState: device.actualState,
      wattage: ratedWattage ?? device.wattage,
      ratedWattage: ratedWattage ?? device.wattage,
    };
  }
  if (device.category === "cctv") {
    return {
      ...updated,
      category: "cctv",
      isAvailable: false,
      resolution: device.resolution,
    };
  }
  return {
    ...updated,
    category: device.category,
    isAvailable: false,
  };
}

export async function reconcileDeviceState(
  device: SwitchableDevice,
  targetState: boolean,
): Promise<boolean> {
  await new Promise<void>((resolve) => window.setTimeout(resolve, 500));
  return targetState;
}
