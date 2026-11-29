const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export const apiClient = {
  async get<T>(path: string): Promise<T> {
    const response = await fetch(
      `${API_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`,
      { credentials: "include" },
    );
    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }
    return response.json() as Promise<T>;
  },
  async post(path: string, body?: unknown): Promise<void> {
    const response = await fetch(
      `${API_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      },
    );
    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }
  },
};
