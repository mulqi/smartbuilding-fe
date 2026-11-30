const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

export class ApiClientError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readError(payload: unknown, status: number) {
  if (!isRecord(payload)) {
    return new ApiClientError(`API request failed with status ${status}`, status);
  }
  const error = payload.error;
  if (typeof error === "string") {
    return new ApiClientError(error, status);
  }
  if (isRecord(error)) {
    return new ApiClientError(
      typeof error.message === "string"
        ? error.message
        : `API request failed with status ${status}`,
      status,
      typeof error.code === "string" ? error.code : undefined,
    );
  }
  return new ApiClientError(`API request failed with status ${status}`, status);
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await fetch(
    `${API_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`,
    {
      method,
      credentials: "include",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    },
  );
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiClientError(
      `API returned an invalid response for ${path}`,
      response.status,
    );
  }
  if (
    !response.ok ||
    !isRecord(payload) ||
    payload.success !== true ||
    !("data" in payload)
  ) {
    if (response.ok) {
      throw new ApiClientError(
        `API returned an invalid response for ${path}`,
        response.status,
      );
    }
    throw readError(payload, response.status);
  }
  return payload.data as T;
}

export const apiClient = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  patch: <T>(path: string, body: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
};
