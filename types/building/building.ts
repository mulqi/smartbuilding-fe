export type SystemCategory = "lighting" | "hvac" | "cctv" | "access";
export type ScheduleTargetType = "ZONE" | "DEVICE";
export type ScheduleDay =
  | "MON"
  | "TUE"
  | "WED"
  | "THU"
  | "FRI"
  | "SAT"
  | "SUN";

export interface BaseDevice {
  id: string;
  nodeCode: string;
  controllerId?: string;
  channel?: number;
  relayChannel?: number;
  gpioPin?: number;
  ratedWattage?: number;
  contactMode?: "NO";
  mqttTopic?: string;
  name: string;
  category: SystemCategory;
  floor: number;
  zone: string;
  isOnline: boolean;
  isAvailable: boolean;
  lastHeartbeat: string;
  currentWatt?: number;
  targetState?: boolean;
  actualState?: boolean;
}

export interface Device extends BaseDevice {
  category: SystemCategory;
  isAvailable: boolean;
  targetState?: boolean;
  actualState?: boolean;
  wattage?: number;
  resolution?: "1080p" | "4K";
}

export interface SwitchableDevice extends BaseDevice {
  category: "lighting";
  isAvailable: true;
  targetState: boolean;
  actualState: boolean;
  wattage: number;
}

export interface DeviceRegistrationInput {
  name: string;
  category: SystemCategory;
  floor: number;
  zone: string;
  controllerId: string;
  channel: number;
  ratedWattage?: number;
}

export interface CctvDevice extends BaseDevice {
  category: "cctv";
  isAvailable: false;
  resolution: "1080p" | "4K";
}

export interface UpcomingDevice extends BaseDevice {
  category: "hvac" | "access";
  isAvailable: false;
}

export type BuildingDevice = SwitchableDevice | CctvDevice | UpcomingDevice;

export interface ComingSoonPayload {
  title: string;
  category: SystemCategory;
  note: string;
}

export interface ScheduleRule {
  id: string;
  name: string;
  targetType: ScheduleTargetType;
  targetId: string;
  targetLabel: string;
  onTime: string;
  offTime: string;
  days: ScheduleDay[];
  enabled: boolean;
  backendEntries?: {
    deviceId: string;
    onId?: string;
    offId?: string;
  }[];
}

export interface ControllerNode {
  id: string;
  buildingId: string;
  hardwareUid: string;
  name: string;
  floorNumber: number;
  isOnline: boolean;
  ipAddress: string | null;
  wifiRssi: number | null;
  lastSeenAt: string | null;
}

export interface BackendBuilding {
  id: string;
  code: string;
  name: string;
  address: string | null;
  timezone: string;
  _count?: { nodes: number; devices: number };
}

export interface BackendDevice {
  id: string;
  buildingId: string;
  nodeId: string;
  channel: number;
  name: string;
  roomZone: string;
  floorNumber: number;
  category: "LIGHTING" | "HVAC" | "POWER_OUTLET" | "SECURITY" | "OTHER";
  state: "ON" | "OFF";
  ratedWatt: number;
  currentWatt: number;
  lastToggledAt: string | null;
  node?: Pick<ControllerNode, "id" | "name" | "hardwareUid" | "isOnline">;
}

export interface BuildingOverview extends BackendBuilding {
  nodes: Pick<ControllerNode, "id" | "isOnline">[];
  devices: BackendDevice[];
  summary: {
    totalDevices: number;
    activeDevices: number;
    onlineNodes: number;
    totalCurrentWatts: number;
  };
  floors: { floorNumber: number; devices: BackendDevice[] }[];
}

export interface BackendSchedule {
  id: string;
  deviceId: string;
  name: string;
  actionState: "ON" | "OFF";
  timeOfDay: string;
  daysOfWeek: number[];
  isEnabled: boolean;
  device?: Pick<
    BackendDevice,
    "id" | "name" | "floorNumber" | "roomZone" | "category" | "state"
  >;
}

export interface TelemetrySummaryEntry {
  recordedHour: string;
  energyWh: number;
  kWh: number;
  avgWatt: number;
}

export interface TelemetryLog {
  id: string;
  deviceId: string;
  state: "ON" | "OFF";
  source: string;
  note: string | null;
  createdAt: string;
  device: Pick<BackendDevice, "id" | "name" | "floorNumber" | "roomZone">;
}
