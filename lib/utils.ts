import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { BuildingDevice } from "@/types";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function groupDevicesByFloor<T extends Pick<BuildingDevice, "floor">>(
  devices: T[],
): [number, T[]][] {
  const groups = new Map<number, T[]>();

  for (const device of devices) {
    const floorDevices = groups.get(device.floor);
    if (floorDevices) {
      floorDevices.push(device);
    } else {
      groups.set(device.floor, [device]);
    }
  }

  return [...groups.entries()].sort(([floorA], [floorB]) => floorA - floorB);
}

export function formatElapsedTime(timestamp: number, now: number): string {
  const seconds = Math.max(1, Math.floor((now - timestamp) / 1000));
  if (seconds < 60) return `${seconds}s`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;

  return `${Math.floor(hours / 24)}d`;
}
