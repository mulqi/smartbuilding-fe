"use client";

import { useMemo } from "react";
import { ALL_ZONES } from "@/lib";
import { useBuildingStore } from "@/store";
import type { SystemCategory } from "@/types";

export function useFilteredDevices(category?: SystemCategory) {
  const devices = useBuildingStore((state) => state.devices);
  const selectedFloor = useBuildingStore((state) => state.selectedFloor);
  const selectedZone = useBuildingStore((state) => state.selectedZone);
  return useMemo(
    () =>
      devices.filter(
        (device) =>
          (selectedFloor === "All Floors" ||
            device.floor === Number(selectedFloor.replace("Floor ", ""))) &&
          (selectedZone === ALL_ZONES || device.zone === selectedZone) &&
          (!category || device.category === category),
      ),
    [category, devices, selectedFloor, selectedZone],
  );
}
