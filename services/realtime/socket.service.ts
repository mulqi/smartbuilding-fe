import { io } from "socket.io-client";
import type { BuildingRecord, ControllerNode } from "@/types";
import { getAccessToken, handleUnauthorized } from "../http/authToken";
import { USE_MOCK } from "../http/config";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:5000";

export type RealtimeEvent =
  | {
      type: "building:updated";
      payload: { buildingId: string; building: BuildingRecord };
    }
  | {
      type: "device:updated";
      payload: {
        deviceId: string;
        buildingId: string;
        floor: string;
        state: "ON" | "OFF";
        currentWatt: number;
        lastToggledAt: string | null;
        source: string;
      };
    }
  | {
      type: "node:status";
      payload: Pick<
        ControllerNode,
        "id" | "hardwareUid" | "buildingId" | "floor" | "isOnline" | "ipAddress" | "wifiRssi" | "lastSeenAt"
      >;
    }
  | {
      type: "telemetry:updated";
      payload: {
        buildingId: string;
        floor: string;
        deviceId: string;
        currentWatt: number;
        totalBuildingWatt: number;
        totalBuildingCurrentA?: number;
      };
    }
  | {
      type: "schedule:triggered";
      payload: {
        scheduleId: string;
        deviceId: string;
        buildingId: string;
        deviceName: string;
        actionState: "ON" | "OFF";
        executedAt: string;
      };
    };

type ConnectionStatus = "connected" | "disconnected";
let connectionStatus: ConnectionStatus = USE_MOCK ? "connected" : "disconnected";

export const realtimeService = {
  getBrokerStatus(): ConnectionStatus {
    return connectionStatus;
  },

  connect(
    onEvent: (event: RealtimeEvent) => void,
    onStatus: (status: ConnectionStatus) => void,
  ): () => void {
    if (USE_MOCK) return () => undefined;
    const socket = io(WS_URL, {
      withCredentials: true,
      auth: { token: getAccessToken() },
    });
    const setStatus = (status: ConnectionStatus) => {
      connectionStatus = status;
      onStatus(status);
    };
    socket.on("connect", () => setStatus("connected"));
    socket.on("disconnect", () => setStatus("disconnected"));
    socket.on("connect_error", (error) => {
      console.error("Socket.IO connection failed.", error);
      setStatus("disconnected");
      if (error.message.toLowerCase().includes("unauthorized")) {
        handleUnauthorized();
      }
    });
    socket.on("building:updated", (payload: Extract<RealtimeEvent, { type: "building:updated" }>["payload"]) =>
      onEvent({ type: "building:updated", payload }),
    );
    socket.on("device:updated", (payload: Extract<RealtimeEvent, { type: "device:updated" }>["payload"]) =>
      onEvent({ type: "device:updated", payload }),
    );
    socket.on("node:status", (payload: Extract<RealtimeEvent, { type: "node:status" }>["payload"]) =>
      onEvent({ type: "node:status", payload }),
    );
    socket.on("telemetry:updated", (payload: Extract<RealtimeEvent, { type: "telemetry:updated" }>["payload"]) =>
      onEvent({ type: "telemetry:updated", payload }),
    );
    socket.on("schedule:triggered", (payload: Extract<RealtimeEvent, { type: "schedule:triggered" }>["payload"]) =>
      onEvent({ type: "schedule:triggered", payload }),
    );
    return () => {
      socket.disconnect();
      setStatus("disconnected");
    };
  },
};
