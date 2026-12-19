import type { BuildingDevice, ControllerNode } from "@/types";

export const LIGHT_STATUSES = ["on", "off", "syncing", "offline"] as const;
export type LightStatus = (typeof LIGHT_STATUSES)[number];

export function isDeviceOnline(
  device: BuildingDevice,
  controllerNodes: ControllerNode[],
): boolean {
  if (!device.isOnline) return false;
  const controllerId = device.controllerId ?? device.nodeCode;
  const parentNode = controllerNodes.find(
    (node) =>
      node.id === controllerId ||
      node.hardwareUid === controllerId ||
      node.id === device.nodeCode ||
      node.hardwareUid === device.nodeCode,
  );
  return parentNode?.isOnline !== false;
}

export function lightStatus(device: BuildingDevice, nodes: ControllerNode[]): LightStatus {
  if (!isDeviceOnline(device, nodes)) return "offline";
  if (
    device.commandStatus === "pending" ||
    (device.commandStatus === "idle" && device.targetState !== device.actualState)
  ) return "syncing";
  return device.actualState ? "on" : "off";
}
