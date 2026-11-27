import type { ComingSoonPayload, SystemCategory } from "@/types";

export const FLOORS = ["All Floors", "Floor 1", "Floor 2", "Floor 3"] as const;
export type FloorFilter = (typeof FLOORS)[number];
export const ALL_ZONES = "ALL";

export const SUBSYSTEMS: Record<
  SystemCategory,
  Omit<ComingSoonPayload, "category">
> = {
  lighting: {
    title: "Lighting & Power",
    note: "ESP32 relay integration is active for lighting controls.",
  },
  hvac: {
    title: "HVAC & Climate",
    note: "HVAC gateway and environmental sensor integration is scheduled for Phase 2.",
  },
  cctv: {
    title: "CCTV & Security",
    note: "Camera stream and recording gateway integration is scheduled for Phase 2.",
  },
  access: {
    title: "Access Control",
    note: "Door controller and credential management integration is scheduled for Phase 2.",
  },
};

export const CATEGORY_LABELS: Record<SystemCategory, string> = {
  lighting: "Lighting",
  hvac: "HVAC",
  cctv: "CCTV",
  access: "Access",
};
