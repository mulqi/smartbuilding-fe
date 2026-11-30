"use client";

import { useMemo } from "react";
import { useBuildingStore } from "@/store";

export function useBuildingMetrics() {
  const devices = useBuildingStore((state) => state.devices);
  const overviewSummary = useBuildingStore((state) => state.overviewSummary);
  return useMemo(() => {
    const lights = devices.filter((device) => device.category === "lighting");
    const activeLights = lights.filter(
      (device) => device.isOnline && device.actualState,
    );
    const activeDevices = devices.filter(
      (device) =>
        device.isOnline &&
        device.isAvailable &&
        (device.category !== "lighting" || device.actualState),
    );
    const connectedDevices = devices.filter((device) => device.isOnline);
    return {
      activeDevices: overviewSummary?.activeDevices ?? activeDevices.length,
      totalWattage:
        overviewSummary?.totalCurrentWatts ??
        activeLights.reduce((total, device) => total + device.wattage, 0),
      connectedDevices: overviewSummary?.onlineNodes ?? connectedDevices.length,
      activeSubsystems: new Set(
        connectedDevices
          .filter((device) => device.isAvailable)
          .map((device) => device.category),
      ).size,
    };
  }, [devices, overviewSummary]);
}
