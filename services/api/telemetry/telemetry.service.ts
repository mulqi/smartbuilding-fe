import type { TelemetryLog, TelemetrySummaryEntry } from "@/types";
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
