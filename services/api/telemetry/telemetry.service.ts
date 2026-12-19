import type { TelemetryLog, TelemetryPoint, TelemetrySummaryEntry } from "@/types";
import { apiClient } from "../../http/client";

export async function getTelemetrySummary(
  buildingId: string,
  hours = 24,
): Promise<TelemetrySummaryEntry[]> {
  return apiClient.get<TelemetrySummaryEntry[]>(
    `/telemetry/summary?buildingId=${encodeURIComponent(buildingId)}&hours=${hours}`,
  );
}

export async function getTelemetryLogs(
  buildingId: string,
  limit = 30,
): Promise<TelemetryLog[]> {
  return apiClient.get<TelemetryLog[]>(
    `/telemetry/logs?buildingId=${encodeURIComponent(buildingId)}&limit=${limit}`,
  );
}

interface HistorySlot {
  recordedAt: string | null;
  powerW: number | null;
  currentA: number | null;
  partial: boolean;
  voltageV?: number | null;
  frequencyHz?: number | null;
  powerFactor?: number | null;
  stale?: boolean;
  alarms?: string[];
}

export async function getTelemetryHistory(
  buildingId: string,
  range: string,
  nodeId?: string,
): Promise<TelemetryPoint[]> {
  const query = new URLSearchParams({ buildingId, range });
  if (nodeId !== undefined) query.set("nodeId", nodeId);
  const slots = await apiClient.get<HistorySlot[]>(`/telemetry/history?${query}`);
  return slots.map((slot) => {
    const timestamp = slot.recordedAt === null ? null : Date.parse(slot.recordedAt);
    return {
      timestamp: timestamp !== null && Number.isFinite(timestamp) ? timestamp : null,
      watts: slot.powerW ?? null,
      voltage: slot.voltageV ?? null,
      current: slot.currentA ?? null,
      frequency: slot.frequencyHz ?? null,
      powerFactor: slot.powerFactor ?? null,
      partial: slot.partial,
      ...(slot.stale !== undefined && { stale: slot.stale }),
      ...(slot.alarms !== undefined && { alarms: slot.alarms }),
    };
  });
}
