"use client";

import { useMemo } from "react";
import { useBuildingStore } from "@/store";

export function useBuildingMetrics() {
  const devices = useBuildingStore((state) => state.devices);
  return useMemo(() => {
    const lights = devices.filter((device) => device.category === "lighting");
    const onlineNodes = lights.filter((device) => device.isOnline).length;
    const activeLights = lights.filter(
      (device) => device.isOnline && device.actualState,
    );
    return {
      activeLights: activeLights.length,
      totalWattage: activeLights.reduce((total, device) => total + device.wattage, 0),
      onlineNodes,
      activeSubsystems: new Set(
        lights.filter((device) => device.isOnline).map((device) => device.category),
      ).size,
    };
  }, [devices]);
}
