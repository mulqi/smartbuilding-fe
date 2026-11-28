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
}
