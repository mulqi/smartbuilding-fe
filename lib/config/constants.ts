import type { BackendBuilding, ComingSoonPayload, SystemCategory } from "@/types";

export const ALL_FLOORS = "__all_floors__";
export type FloorFilter = string;
export const ALL_ZONES = "ALL";

export const SUBSYSTEMS: Record<
  SystemCategory,
  Omit<ComingSoonPayload, "category">
> = {
  lighting: {
    title: "Lighting & Power",
    note: "Lighting controls are ready to use.",
  },
  hvac: {
    title: "Climate control",
    note: "Room temperature controls will be available in a future update.",
  },
  cctv: {
    title: "Camera security",
    note: "Live camera viewing will be available in a future update.",
  },
  access: {
    title: "Door access",
    note: "Door access controls will be available in a future update.",
  },
};

export const CATEGORY_LABELS: Record<SystemCategory, string> = {
  lighting: "Lighting",
  hvac: "Climate control",
  cctv: "Cameras",
  access: "Door access",
};

export const TECHNICIAN_MODULES = [
  { id: "ESP32_L1_01", floor: "Floor 1" },
  { id: "ESP32_L2_01", floor: "Floor 2" },
  { id: "ESP32_L3_01", floor: "Floor 3" },
] as const;

export const CHANNEL_GPIO_PINS = [26, 27, 14, 12, 33, 32, 25, 23] as const;

export function buildingOption({ id, code, name }: BackendBuilding) {
  return { value: id, label: code || name };
}
