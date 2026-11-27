export type SystemCategory = "lighting" | "hvac" | "cctv" | "access";

export interface BaseDevice {
  id: string;
  nodeCode: string;
  name: string;
  category: SystemCategory;
  floor: number;
  zone: string;
  isOnline: boolean;
  isAvailable: boolean;
  lastHeartbeat: string;
}

export interface SwitchableDevice extends BaseDevice {
  category: "lighting";
  isAvailable: true;
  targetState: boolean;
  actualState: boolean;
  wattage: number;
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
