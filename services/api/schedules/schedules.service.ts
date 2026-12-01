import type {
  BackendSchedule,
  BuildingDevice,
  ScheduleDay,
  ScheduleRule,
} from "@/types";
import { apiClient } from "../../http/client";

const API_DAY: Record<ScheduleDay, number> = {
  SUN: 0,
  MON: 1,
  TUE: 2,
  WED: 3,
  THU: 4,
  FRI: 5,
  SAT: 6,
};

function mapScheduleDay(day: number): ScheduleDay | undefined {
  return (["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const)[day];
}

function mapScheduleGroup(
  key: string,
  records: BackendSchedule[],
): ScheduleRule {
  const on = records.find((record) => record.actionState === "ON");
  const off = records.find((record) => record.actionState === "OFF");
  const representative = on ?? off;
  if (!representative) throw new Error("Schedule has no ON or OFF record.");
  const days = representative.daysOfWeek
    .map(mapScheduleDay)
    .filter((day): day is ScheduleDay => day !== undefined);
  return {
    id: `backend-${key.replace("\u0000", "-")}`,
    name: representative.name,
    targetType: "DEVICE",
    targetId: representative.deviceId,
    targetLabel: representative.device?.name ?? representative.deviceId,
    onTime: on?.timeOfDay.slice(0, 5) ?? "07:00",
    offTime: off?.timeOfDay.slice(0, 5) ?? "22:00",
    days,
    enabled: records.every((record) => record.isEnabled),
    backendEntries: [{
      deviceId: representative.deviceId,
      onId: on?.id,
      offId: off?.id,
    }],
  };
}

export async function getBackendSchedules(
  buildingId: string,
): Promise<ScheduleRule[]> {
  const records = await apiClient.get<BackendSchedule[]>(
    `/schedules?buildingId=${encodeURIComponent(buildingId)}`,
  );
  const grouped = new Map<string, BackendSchedule[]>();
  for (const record of records.filter(
    (item) =>
      !item.device ||
      item.device.category === "LIGHTING" ||
      item.device.category === "POWER_OUTLET",
  )) {
    const key = `${record.deviceId}\u0000${record.name}`;
    grouped.set(key, [...(grouped.get(key) ?? []), record]);
  }
  const rules = [...grouped.entries()].map(([key, group]) => ({
    rule: mapScheduleGroup(key, group),
    zone: group[0]?.device?.roomZone,
  }));
  const merged = new Map<string, ScheduleRule>();
  for (const { rule, zone } of rules) {
    const mergeKey = [
      rule.name,
      zone ?? rule.targetId,
      rule.onTime,
      rule.offTime,
      rule.days.join(","),
      rule.enabled,
    ].join("\u0000");
    const existing = merged.get(mergeKey);
    if (existing && zone) {
      existing.targetType = "ZONE";
      existing.targetId = zone;
      existing.targetLabel = zone;
      existing.backendEntries = [
        ...(existing.backendEntries ?? []),
        ...(rule.backendEntries ?? []),
      ];
    } else {
      merged.set(mergeKey, rule);
    }
  }
  return [...merged.values()];
}

function getTargetDevices(
  schedule: ScheduleRule,
  devices: BuildingDevice[],
): BuildingDevice[] {
  if (schedule.targetType === "DEVICE") {
    return devices.filter(
      (device) =>
        device.id === schedule.targetId &&
        device.category === "lighting" &&
        device.isAvailable,
    );
  }
  return devices.filter(
    (device) =>
      device.zone === schedule.targetId &&
      device.category === "lighting" &&
      device.isAvailable,
  );
}

async function createScheduleRecords(
  schedule: ScheduleRule,
  devices: BuildingDevice[],
): Promise<BackendSchedule[]> {
  const targets = getTargetDevices(schedule, devices);
  if (!targets.length) throw new Error("No devices match this schedule target.");
  const created: BackendSchedule[] = [];
  try {
    for (const device of targets) {
      for (const [actionState, timeOfDay] of [
        ["ON", schedule.onTime],
        ["OFF", schedule.offTime],
      ] as const) {
        created.push(
          await apiClient.post<BackendSchedule>("/schedules", {
            deviceId: device.id,
            name: schedule.name,
            actionState,
            timeOfDay,
            daysOfWeek: schedule.days.map((day) => API_DAY[day]),
            isEnabled: schedule.enabled,
          }),
        );
      }
    }
  } catch (error) {
    for (const record of created) {
      try {
        await apiClient.delete<unknown>(
          `/schedules/${encodeURIComponent(record.id)}`,
        );
      } catch (cleanupError) {
        console.error(
          "Could not roll back partially created schedule record",
          cleanupError,
        );
      }
    }
    throw error;
  }
  return created;
}

function getBackendEntries(records: BackendSchedule[]) {
  const entries = new Map<string, { onId?: string; offId?: string }>();
  for (const record of records) {
    const entry = entries.get(record.deviceId) ?? {};
    entry[record.actionState === "ON" ? "onId" : "offId"] = record.id;
    entries.set(record.deviceId, entry);
  }
  return [...entries.entries()].map(([deviceId, ids]) => ({ deviceId, ...ids }));
}

export async function createBackendSchedule(
  schedule: ScheduleRule,
  devices: BuildingDevice[],
): Promise<ScheduleRule> {
  const created = await createScheduleRecords(schedule, devices);
  return { ...schedule, backendEntries: getBackendEntries(created) };
}

export async function updateBackendSchedule(
  schedule: ScheduleRule,
  previous: ScheduleRule,
  devices: BuildingDevice[],
): Promise<ScheduleRule> {
  const targets = getTargetDevices(schedule, devices);
  if (!targets.length) throw new Error("No devices match this schedule target.");
  const targetIds = new Set(targets.map((device) => device.id));
  const previousEntries = previous.backendEntries ?? [];
  const sameTargets =
    previousEntries.length === targets.length &&
    previousEntries.every((entry) => targetIds.has(entry.deviceId));
  if (!sameTargets) {
    const created = await createBackendSchedule(schedule, devices);
    await deleteBackendSchedule(previous);
    return { ...created, id: schedule.id };
  }

  const entries = await Promise.all(
    previousEntries.map(async (entry) => {
      const updatedEntry = { ...entry };
      for (const [actionState, timeOfDay, key] of [
        ["ON", schedule.onTime, "onId"],
        ["OFF", schedule.offTime, "offId"],
      ] as const) {
        const id = updatedEntry[key];
        const body = {
          name: schedule.name,
          actionState,
          timeOfDay,
          daysOfWeek: schedule.days.map((day) => API_DAY[day]),
          isEnabled: schedule.enabled,
        };
        if (id) {
          await apiClient.patch(`/schedules/${encodeURIComponent(id)}`, body);
        } else {
          const created = await apiClient.post<BackendSchedule>("/schedules", {
            deviceId: entry.deviceId,
            ...body,
          });
          updatedEntry[key] = created.id;
        }
      }
      return updatedEntry;
    }),
  );
  return { ...schedule, backendEntries: entries };
}

export async function toggleBackendSchedule(
  schedule: ScheduleRule,
): Promise<void> {
  const ids = (schedule.backendEntries ?? []).flatMap((entry) =>
    [entry.onId, entry.offId].filter((id): id is string => Boolean(id)),
  );
  await Promise.all(
    ids.map((id) =>
      apiClient.patch(`/schedules/${encodeURIComponent(id)}`, {
        isEnabled: schedule.enabled,
      }),
    ),
  );
}

export async function deleteBackendSchedule(
  schedule: ScheduleRule,
): Promise<void> {
  const ids = (schedule.backendEntries ?? []).flatMap((entry) =>
    [entry.onId, entry.offId].filter((id): id is string => Boolean(id)),
  );
  await Promise.all(
    ids.map((id) => apiClient.delete<unknown>(`/schedules/${encodeURIComponent(id)}`)),
  );
}
