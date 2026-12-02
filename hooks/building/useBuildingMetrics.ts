"use client";

import { useEffect, useMemo, useState } from "react";
import { useBuildingStore } from "@/store";

export function useBuildingMetrics() {
  const devices = useBuildingStore((state) => state.devices);
  const overviewSummary = useBuildingStore((state) => state.overviewSummary);
  const telemetryUpdatedAt = useBuildingStore(
    (state) => state.telemetryUpdatedAt,
  );
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (telemetryUpdatedAt === null) return;
    const updateTime = () => setNow(Date.now());
    updateTime();
    const intervalId = window.setInterval(updateTime, 5_000);
    return () => window.clearInterval(intervalId);
  }, [telemetryUpdatedAt]);

  return useMemo(() => {
    const activeDevices = devices.filter(
      (device) =>
        device.isOnline &&
        device.isAvailable &&
        (device.category !== "lighting" || device.actualState),
    );
    const connectedDevices = devices.filter((device) => device.isOnline);
    const activePowerWattage = devices.reduce(
      (total, device) =>
        device.actualState
          ? total +
            (device.ratedWattage ??
              (device.category === "lighting" ? device.wattage : 0))
          : total,
      0,
    );
    const liveSensorWattage = overviewSummary?.totalCurrentWatts ?? 0;
    const liveSensorIsFresh =
      telemetryUpdatedAt !== null &&
      now !== null &&
      now - telemetryUpdatedAt < 30_000;
    return {
      activeDevices: overviewSummary?.activeDevices ?? activeDevices.length,
      totalWattage:
        liveSensorIsFresh && liveSensorWattage > 0
          ? liveSensorWattage
          : activePowerWattage,
      connectedDevices: overviewSummary?.onlineNodes ?? connectedDevices.length,
      activeSubsystems: new Set(
        connectedDevices
          .filter((device) => device.isAvailable)
          .map((device) => device.category),
      ).size,
    };
  }, [devices, now, overviewSummary, telemetryUpdatedAt]);
}
