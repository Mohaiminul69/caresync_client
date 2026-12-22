const API_URL = process.env.API_URL ?? "http://localhost:5000";

export class ServerApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

/** Server-side GET straight to the API (no proxy hop). Public endpoints only. */
export async function serverGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}/api${path}`, { cache: "no-store" });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ServerApiError(res.status, body?.error?.message ?? "Request failed.");
  }
  return body as T;
}
