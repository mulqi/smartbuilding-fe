import { ALL_FLOORS } from "../config/constants";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Locale } from "../i18n/i18n";
import type { BuildingDevice } from "@/types";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function getUniqueFloorNames(floors: string[]): string[] {
  const seen = new Set<string>();
  const uniqueFloors: string[] = [];
  for (const floor of floors) {
    if (typeof floor !== "string") continue;
    const trimmedFloor = floor.trim();
    const normalizedFloor = trimmedFloor.toLowerCase();
    if (
      !trimmedFloor ||
      normalizedFloor === ALL_FLOORS.toLowerCase() ||
      seen.has(normalizedFloor)
    ) {
      continue;
    }
    seen.add(normalizedFloor);
    uniqueFloors.push(trimmedFloor);
  }
  return uniqueFloors;
}

export function groupDevicesByFloor<T extends Pick<BuildingDevice, "floor">>(
  devices: T[],
  buildingFloors: string[] = [],
): [string, T[]][] {
  const groups = new Map<string, T[]>();

  for (const device of devices) {
    const floorDevices = groups.get(device.floor);
    if (floorDevices) {
      floorDevices.push(device);
    } else {
      groups.set(device.floor, [device]);
    }
  }

  const floorOrder = new Map(buildingFloors.map((floor, index) => [floor, index]));
  return [...groups.entries()].sort(([floorA], [floorB]) => {
    const indexA = floorOrder.get(floorA);
    const indexB = floorOrder.get(floorB);
    if (indexA !== undefined || indexB !== undefined) {
      return (indexA ?? Number.MAX_SAFE_INTEGER) - (indexB ?? Number.MAX_SAFE_INTEGER);
    }
    return floorA.localeCompare(floorB);
  });
}

export function formatElapsedTime(
  timestamp: number,
  now: number,
  locale: Locale,
): string {
  const seconds = Math.max(1, Math.floor((now - timestamp) / 1000));
  const units =
    locale === "id"
      ? { second: "d", minute: "m", hour: "j", day: "h" }
      : { second: "s", minute: "m", hour: "h", day: "d" };
  if (seconds < 60) return `${seconds}${units.second}`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}${units.minute}`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}${units.hour}`;

  return `${Math.floor(hours / 24)}${units.day}`;
}
