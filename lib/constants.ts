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
