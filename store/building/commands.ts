import type { BuildingDevice, CommandResult, SwitchableDevice } from "@/types";
import type { RealtimeEvent } from "@/services/realtime";

type Payload<T extends RealtimeEvent["type"]> = Extract<RealtimeEvent, { type: T }>["payload"];
export type DeviceUpdate = Payload<"device:updated">;

export function withWatts(
  device: BuildingDevice,
  update: DeviceUpdate | Payload<"telemetry:updated"> | BuildingDevice,
): BuildingDevice {
  if (device.wattAt && (!update.wattAt || Date.parse(update.wattAt) < Date.parse(device.wattAt))) {
    return device;
  }
  return {
    ...device,
    currentWatt: update.currentWatt,
    wattAt: update.wattAt ?? device.wattAt,
    wattSource: update.wattSource ?? device.wattSource,
    wattAvailable: update.wattAvailable ?? device.wattAvailable,
    learnedWatt: update.learnedWatt === undefined ? device.learnedWatt : update.learnedWatt,
  };
}

export function isOld(device: BuildingDevice, at: string | null | undefined) {
  if (!at) return false;
  const time = Date.parse(at);
  return !Number.isFinite(time) ||
    (device.lastCommandAt !== null && time < Date.parse(device.lastCommandAt)) ||
    (device.lastReportedAt !== null && time < Date.parse(device.lastReportedAt));
}

type Report = Pick<DeviceUpdate,
  "lastReportedAt" | "correlationId" | "commandStatus" | "reportedState" | "reportSource" | "errorMessage"
> & Partial<Pick<DeviceUpdate, "state" | "lastToggledAt" | "source">>;

export function reconcileReport(device: SwitchableDevice, update: Report): SwitchableDevice {
  const at = update.lastReportedAt ?? update.lastToggledAt;
  const pending = device.commandStatus === "pending";
  const matches = !!device.correlationId && update.correlationId === device.correlationId;
  if (pending && !matches) return device;
  // A timeout snapshot can still carry the last report from before this command.
  const status = update.commandStatus;
  const failure = status === "failed" || status === "timeout";
  if (isOld(device, at)) {
    if (!pending || !failure) return device;
    return { ...device, commandStatus: status, errorMessage: update.errorMessage };
  }
  if (!pending && !at && (device.lastCommandAt || device.lastReportedAt)) return device;
  if (!pending && !matches && device.lastCommandAt &&
      (update.correlationId || !update.lastReportedAt)) return device;

  const source = update.reportSource ?? (update.source === "mqtt" ? "mqtt" : "unknown");
  // A published target by itself is not a device report.
  const raw = update.reportedState === undefined && (source === "mqtt" || status === "acked")
    ? update.state : update.reportedState;
  const reported = raw === true || raw === "ON" ? true :
    raw === false || raw === "OFF" ? false : null;
  if (!pending && status === "idle" && !update.correlationId && reported !== null && at) {
    return {
      ...device, actualState: reported, reportedState: reported, targetState: reported,
      lastReportedAt: at, reportSource: source, commandStatus: "idle",
      correlationId: null, errorMessage: undefined,
    };
  }
  if (!pending && (failure || status === "pending")) return device;
  if (reported === null && !failure) return device;
  const confirmed = reported === device.targetState && status !== "pending";
  return {
    ...device,
    targetState: !pending && device.commandStatus === "idle" && reported !== null
      ? reported : device.targetState,
    actualState: reported ?? device.actualState,
    reportedState: reported ?? device.reportedState,
    lastReportedAt: reported === null ? device.lastReportedAt : at ?? new Date().toISOString(),
    reportSource: reported === null ? device.reportSource : source,
    commandStatus: !pending ? device.commandStatus :
      failure ? status : confirmed ? "acked" : status === "acked" ? "failed" : "pending",
    errorMessage: pending ? update.errorMessage : device.errorMessage,
  };
}

export function mergeSnapshot(previous: BuildingDevice[], incoming: BuildingDevice[]) {
  const current = new Map(previous.map((device) => [device.id, device]));
  const merged = incoming.map((next) => {
    const prior = current.get(next.id);
    if (prior?.category !== "lighting" || next.category !== "lighting") return next;
    if (!prior.lastCommandAt && !prior.lastReportedAt && prior.commandStatus !== "pending") {
      return next;
    }
    // A full overview may have advanced past a missed terminal socket event.
    const waitingForId = prior.commandStatus === "pending" && !prior.correlationId;
    if (!waitingForId && next.lastCommandAt && next.correlationId !== prior.correlationId &&
        !isOld(prior, next.lastCommandAt) &&
        (!prior.lastCommandAt || Date.parse(next.lastCommandAt) > Date.parse(prior.lastCommandAt))) {
      return next;
    }
    if (!waitingForId && prior.commandStatus === "pending" && next.commandStatus === "idle" &&
        !next.correlationId && next.lastCommandAt === prior.lastCommandAt &&
        next.lastReportedAt && !isOld(prior, next.lastReportedAt)) return next;
    const staleCommand = next.lastCommandAt && prior.lastCommandAt &&
      Date.parse(next.lastCommandAt) < Date.parse(prior.lastCommandAt);
    const report = staleCommand ? prior : reconcileReport(prior, {
      ...next,
      reportSource: next.reportSource === "unknown" ? "polling" : next.reportSource,
    });
    const watts = prior.commandStatus === "pending" && report === prior && !next.wattAt
      ? prior : withWatts(prior, next);
    return {
      ...next,
      currentWatt: watts.currentWatt,
      wattAt: watts.wattAt,
      wattSource: watts.wattSource,
      wattAvailable: watts.wattAvailable,
      learnedWatt: watts.learnedWatt,
      targetState: report.targetState,
      actualState: report.actualState,
      reportedState: report.reportedState,
      reportSource: report.reportSource,
      commandStatus: report.commandStatus,
      correlationId: report.correlationId,
      lastCommandAt: report.lastCommandAt,
      lastReportedAt: report.lastReportedAt,
      errorMessage: report.errorMessage,
    };
  });
  return merged;
}

export function commandResult(device: SwitchableDevice): CommandResult {
  return {
    deviceId: device.id,
    ok: device.commandStatus === "acked" && device.reportedState === device.targetState,
    targetState: device.targetState,
    reportedState: device.reportedState,
    commandStatus: device.commandStatus,
    correlationId: device.correlationId,
    errorMessage: device.errorMessage,
  };
}

export function aggregateCommands(results: CommandResult[]) {
  const unsuccessful = results.filter((r) => r.commandStatus === "failed" || r.commandStatus === "timeout");
  return {
    acked: results.filter((r) => r.ok && r.commandStatus === "acked").length,
    failed: unsuccessful.filter((r) => r.commandStatus === "failed").length,
    timeout: unsuccessful.filter((r) => r.commandStatus === "timeout").length,
    pending: results.filter((r) => r.commandStatus === "pending").length,
    failedDeviceIds: unsuccessful.map((r) => r.deviceId),
  };
}
