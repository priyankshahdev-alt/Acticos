const API_BASE = (import.meta.env.VITE_API_BASE || "").replace(/\/+$/, "");

export type Admin = {
  id: string;
  email: string;
  name: string;
  role: string;
  projects: Array<"infotech" | "international" | "sports">;
};

type Envelope<T> = {
  success: boolean;
  data?: T;
  error?: { message?: string };
  message?: string;
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  options: { token?: string | null; method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Cannot reach the API. Check that the merged server is running.", 0);
  }

  let json: Envelope<T> | null = null;
  try {
    json = (await response.json()) as Envelope<T>;
  } catch {
    // non-JSON response
  }

  if (!response.ok || !json?.success) {
    throw new ApiError(
      json?.error?.message || json?.message || `Request failed (${response.status})`,
      response.status,
    );
  }

  return json.data as T;
}

export const tokenStore = {
  get: () => localStorage.getItem("acticos_admin_token"),
  set: (token: string) => localStorage.setItem("acticos_admin_token", token),
  clear: () => localStorage.removeItem("acticos_admin_token"),
};
