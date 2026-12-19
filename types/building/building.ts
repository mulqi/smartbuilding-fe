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

export type CommandStatus = "idle" | "pending" | "acked" | "failed" | "timeout";
export type ReportSource = "mqtt" | "rest" | "polling" | "unknown";
export type WattSource = "learned" | "rated" | "measured" | "none";

export interface CommandResult {
  deviceId: string;
  ok: boolean;
  lastCommandAt?: string | null;
  lastReportedAt?: string | null;
  correlationId: string | null;
  targetState: boolean;
  reportedState: boolean | null;
  commandStatus: CommandStatus;
  errorMessage?: string;
}

export interface BaseDevice {
  reportedState: boolean | null;
  commandStatus: CommandStatus;
  reportSource: ReportSource;
  correlationId: string | null;
  lastCommandAt: string | null;
  lastReportedAt: string | null;
  errorMessage?: string;
  learnedWatt: number | null;
  wattSource: WattSource;
  wattAt: string | null;
  wattAvailable: boolean;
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
  floor: string;
  zone: string;
  isOnline: boolean;
  isAvailable: boolean;
  lastHeartbeat: string;
  currentWatt?: number | null;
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
  floor: string;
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
  floor: string;
  totalPorts: number;
  isOnline: boolean;
  ipAddress: string | null;
  wifiRssi: number | null;
  lastSeenAt: string | null;
}

export type BackendBuilding = import("../auth").BuildingRecord;

export interface BackendDevice {
  id: string;
  buildingId: string;
  nodeId: string;
  channel: number;
  name: string;
  roomZone: string;
  floor: string;
  category: "LIGHTING" | "HVAC" | "POWER_OUTLET" | "SECURITY" | "OTHER";
  state: "ON" | "OFF";
  ratedWatt: number;
  currentWatt: number | null;
  learnedWatt?: number | null;
  wattSource?: WattSource | null;
  wattAt?: string | null;
  wattAvailable?: boolean | null;
  reportedState?: "ON" | "OFF" | boolean | null;
  commandStatus?: CommandStatus;
  reportSource?: ReportSource;
  correlationId?: string | null;
  lastCommandAt?: string | null;
  lastReportedAt?: string | null;
  errorMessage?: string;
  lastToggledAt: string | null;
  node?: Pick<ControllerNode, "id" | "name" | "hardwareUid" | "isOnline">;
}

export interface BuildingOverview extends BackendBuilding {
  meters?: MeterUpdatedEvent[];
  nodes: Pick<ControllerNode, "id" | "isOnline">[];
  devices: BackendDevice[];
  summary: {
    totalDevices: number;
    activeDevices: number;
    onlineNodes: number;
    totalCurrentWatts: number | null;
    powerAvailable?: boolean;
    partial?: boolean;
    stale?: boolean;
  };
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
    "id" | "name" | "floor" | "roomZone" | "category" | "state"
  >;
}

export interface PowerReading {
  watts: number | null;
  partial: boolean;
  estimated: boolean;
}

export interface FloorPowerReading extends PowerReading {
  name: string;
  zones: readonly string[];
}

export type TrendRange = "15m" | "1h" | "24h" | "7h";

export interface TelemetryPoint {
  /** Unix time in milliseconds. */
  timestamp: number | null;
  watts: number | null;
  voltage: number | null;
  current: number | null;
  frequency: number | null;
  powerFactor: number | null;
  partial?: boolean;
  stale?: boolean;
  alarms?: string[];
}

export interface MeterUpdatedEvent {
  buildingId: string;
  nodeId: string;
  sampledAt: string;
  watts: number | null;
  voltage: number | null;
  current: number | null;
  frequency: number | null;
  powerFactor: number | null;
  powerAvailable: boolean;
  partial: boolean;
  stale: boolean;
  alarms: string[];
}

export interface PowerTrendPoint {
  /** Unix time in milliseconds. Missing readings are distinct from zero. */
  timestamp: number;
  powerW: number | null;
  currentA: number | null;
  partial?: boolean;
  stale?: boolean;
}

export interface TelemetrySummaryEntry {
  avgCurrentA?: number | null;
  recordedHour: string;
  energyWh: number | null;
  kWh: number | null;
  avgWatt: number | null;
  partial?: boolean;
  stale?: boolean;
}

export interface TelemetryLog {
  id: string;
  deviceId: string;
  state: "ON" | "OFF";
  source: string;
  note: string | null;
  createdAt: string;
  device: Pick<BackendDevice, "id" | "name" | "floor" | "roomZone">;
}
