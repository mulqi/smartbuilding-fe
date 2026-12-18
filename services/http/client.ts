import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { getAccessToken, handleUnauthorized } from "./authToken";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

export class ApiClientError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
    readonly details?: unknown,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readError(
  payload: unknown,
  status: number,
  retryAfterHeader: string | null,
) {
  if (!isRecord(payload)) {
    return new ApiClientError(`API request failed with status ${status}`, status);
  }
  const error = payload.error;
  if (typeof error === "string") {
    return new ApiClientError(error, status, undefined, undefined, parseRetryAfter(retryAfterHeader));
  }
  if (isRecord(error)) {
    const details = error.details;
    const detailsRetryAfter =
      isRecord(details) && typeof details.retryAfterSeconds === "number"
        ? details.retryAfterSeconds
        : undefined;
    return new ApiClientError(
      typeof error.message === "string"
        ? error.message
        : `API request failed with status ${status}`,
      status,
      typeof error.code === "string" ? error.code : undefined,
      details,
      detailsRetryAfter ?? parseRetryAfter(retryAfterHeader),
    );
  }
  return new ApiClientError(
    `API request failed with status ${status}`,
    status,
    undefined,
    undefined,
    parseRetryAfter(retryAfterHeader),
  );
}

function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.ceil(parsed) : undefined;
}

export const http = axios.create({
  baseURL: API_URL.replace(/\/$/, ""),
  withCredentials: true,
  headers: { Accept: "application/json" },
});

http.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  else config.headers.delete("Authorization");
  return config;
});

http.interceptors.response.use(
  (response) => {
    if (response.config.responseType === "blob" && response.data instanceof Blob) return response;
    const payload: unknown = response.data;
    if (!isRecord(payload) || payload.success !== true || !("data" in payload)) {
      throw new ApiClientError(
        `API returned an invalid response for ${response.config.url ?? "request"}`,
        response.status,
      );
    }
    return response;
  },
  (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error;
    const response = error.response;
    const status = response?.status ?? 0;
    const normalized = response
      ? readError(response.data, status, response.headers["retry-after"] ?? null)
      : new ApiClientError(error.message || "Network request failed", status);
    if (
      status === 401 &&
      !error.config?.url?.replace(/^\//, "").startsWith("auth/login")
    ) handleUnauthorized();
    return Promise.reject(normalized);
  },
);

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  try {
    const config: AxiosRequestConfig = { method, url: path, data: body };
    const response = await http.request<unknown>(config);
    return (response.data as { data: T }).data;
  } catch (error) {
    if (error instanceof ApiClientError) throw error;
    if (error instanceof AxiosError) throw new ApiClientError(error.message, error.response?.status ?? 0);
    throw error;
  }
}

export const apiClient = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  patch: <T>(path: string, body: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
};
