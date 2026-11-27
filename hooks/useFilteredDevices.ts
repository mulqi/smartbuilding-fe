"use client";

import { useMemo } from "react";
import { useBuildingStore } from "@/store";
import type { SystemCategory } from "@/types";

export function useFilteredDevices(category?: SystemCategory) {
  const devices = useBuildingStore((state) => state.devices);
  const selectedFloor = useBuildingStore((state) => state.selectedFloor);
  return useMemo(
    () =>
      devices.filter(
        (device) =>
          (selectedFloor === "All Floors" ||
            device.floor === Number(selectedFloor.replace("Floor ", ""))) &&
          (!category || device.category === category),
      ),
    [category, devices, selectedFloor],
  );
}
