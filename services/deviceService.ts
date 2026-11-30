import type {
  BackendDevice,
  BuildingOverview,
  BuildingDevice,
  ControllerNode,
  Device,
  DeviceRegistrationInput,
  SwitchableDevice,
  SystemCategory,
} from "@/types";
import { CHANNEL_GPIO_PINS } from "@/lib";
import { apiClient } from "./apiClient";

export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";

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

export function mapBackendDevice(device: BackendDevice): BuildingDevice {
  const category = categoryFromApi[device.category];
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
    floor: device.floorNumber,
    zone: device.roomZone,
    isOnline: device.node?.isOnline ?? false,
    currentWatt: device.currentWatt,
    lastHeartbeat: device.node?.isOnline
      ? device.lastToggledAt ?? new Date().toISOString()
      : "Not connected",
    ratedWattage: device.ratedWatt,
    targetState: device.state === "ON",
    actualState: device.state === "ON",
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
  const devices = overview.floors.length
    ? overview.floors.flatMap((floor) => floor.devices)
    : overview.devices;
  return devices.map((device) => {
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
    id: "light-l1-lobby",
    nodeCode: "ESP32_L1_01",
    name: "Lobby downlights",
    category: "lighting",
    floor: 1,
    zone: "Main Lobby",
    isOnline: true,
    isAvailable: true,
    targetState: true,
    actualState: true,
    wattage: 420,
    lastHeartbeat: "2026-11-28T03:07:00+07:00",
  },
  {
    id: "light-l1-west",
    nodeCode: "ESP32_L1_02",
    name: "West corridor",
    category: "lighting",
    floor: 1,
    zone: "West Wing",
    isOnline: true,
    isAvailable: true,
    targetState: true,
    actualState: true,
    wattage: 280,
    lastHeartbeat: "2026-11-28T03:06:52+07:00",
  },
  {
    id: "light-l1-meeting",
    nodeCode: "ESP32_L1_03",
    name: "Meeting suite",
    category: "lighting",
    floor: 1,
    zone: "Meeting Rooms",
    isOnline: false,
    isAvailable: true,
    targetState: false,
    actualState: false,
    wattage: 360,
    lastHeartbeat: "2026-11-28T02:51:09+07:00",
  },
  {
    id: "light-l2-open",
    nodeCode: "ESP32_L2_01",
    name: "Open office",
    category: "lighting",
    floor: 2,
    zone: "North Office",
    isOnline: true,
    isAvailable: true,
    targetState: true,
    actualState: true,
    wattage: 680,
    lastHeartbeat: "2026-11-28T03:06:58+07:00",
  },
  {
    id: "light-l2-lab",
    nodeCode: "ESP32_L2_02",
    name: "Prototype lab",
    category: "lighting",
    floor: 2,
    zone: "Engineering",
    isOnline: true,
    isAvailable: true,
    targetState: false,
    actualState: false,
    wattage: 520,
    lastHeartbeat: "2026-11-28T03:06:55+07:00",
  },
  {
    id: "light-l3-board",
    nodeCode: "ESP32_L3_01",
    name: "Boardroom",
    category: "lighting",
    floor: 3,
    zone: "Executive",
    isOnline: true,
    isAvailable: true,
    targetState: false,
    actualState: false,
    wattage: 310,
    lastHeartbeat: "2026-11-28T03:06:48+07:00",
  },
  {
    id: "light-l3-terrace",
    nodeCode: "ESP32_L3_02",
    name: "Terrace perimeter",
    category: "lighting",
    floor: 3,
    zone: "Outdoor",
    isOnline: true,
    isAvailable: true,
    targetState: true,
    actualState: true,
    wattage: 240,
    lastHeartbeat: "2026-11-28T03:06:42+07:00",
  },
  {
    id: "hvac-l1",
    nodeCode: "BMS_HVAC_L1",
    name: "Floor 1 climate",
    category: "hvac",
    floor: 1,
    zone: "Mechanical",
    isOnline: false,
    isAvailable: false,
    lastHeartbeat: "Not connected",
  },
  {
    id: "hvac-l2",
    nodeCode: "BMS_HVAC_L2",
    name: "Floor 2 climate",
    category: "hvac",
    floor: 2,
    zone: "Mechanical",
    isOnline: false,
    isAvailable: false,
    lastHeartbeat: "Not connected",
  },
  {
    id: "access-lobby",
    nodeCode: "BMS_ACC_L1",
    name: "Lobby entry",
    category: "access",
    floor: 1,
    zone: "Main Lobby",
    isOnline: false,
    isAvailable: false,
    lastHeartbeat: "Not connected",
  },
  {
    id: "camera-lobby",
    nodeCode: "CAM_L1_01",
    name: "Lobby overview",
    category: "cctv",
    floor: 1,
    zone: "Main Lobby",
    isOnline: false,
    isAvailable: false,
    resolution: "4K",
    lastHeartbeat: "Not connected",
  },
  {
    id: "camera-loading",
    nodeCode: "CAM_L1_02",
    name: "Loading bay",
    category: "cctv",
    floor: 1,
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

export async function getControllerNodes(
  buildingId: string,
): Promise<ControllerNode[]> {
  return apiClient.get<ControllerNode[]>(
    `/nodes?buildingId=${encodeURIComponent(buildingId)}`,
  );
}

export async function createControllerNode(input: {
  buildingId: string;
  hardwareUid: string;
  name: string;
  floorNumber: number;
}): Promise<ControllerNode> {
  return apiClient.post<ControllerNode>("/nodes", input);
}

export async function deleteControllerNode(nodeId: string): Promise<void> {
  await apiClient.delete<unknown>(`/nodes/${encodeURIComponent(nodeId)}`);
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
    floorNumber: input.floor,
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
    category?: BackendDevice["category"];
    ratedWatt?: number;
  } = {};
  if (updates.name !== undefined) body.name = updates.name;
  if (updates.zone !== undefined) body.roomZone = updates.zone;
  if (updates.category !== undefined) {
    body.category = categoryToApi[updates.category];
  }
  const wattage = updates.ratedWattage ?? updates.wattage;
  if (wattage !== undefined) body.ratedWatt = wattage;
  if (!Object.keys(body).length) {
    throw new Error("The backend does not support changes to floor or controller wiring.");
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
): Promise<boolean> {
  const result = await apiClient.patch<{ id: string; state: "ON" | "OFF" }>(
    `/devices/${encodeURIComponent(deviceId)}/toggle`,
    { state: targetState ? "ON" : "OFF" },
  );
  return result.state === "ON";
}

export function createRegisteredDevice(
  input: DeviceRegistrationInput,
  devices: BuildingDevice[],
): BuildingDevice {
  const controllerModule = devices.find(
    (device) => (device.controllerId ?? device.nodeCode) === input.controllerId,
  );
  const common = {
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
  if (!device.isOnline) {
    return false;
  }
  await new Promise<void>((resolve) => window.setTimeout(resolve, 500));
  return targetState;
}
