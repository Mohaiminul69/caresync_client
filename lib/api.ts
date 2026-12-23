import { authClient } from "@/lib/auth-client";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string
  ) {
    super(message);
  }
}

async function authorized(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const { data } = await authClient.token();
  if (data?.token) headers.set("Authorization", `Bearer ${data.token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`/api${path}`, { ...init, headers });
}

/** Browser fetch to the API with the user's JWT attached. */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await authorized(path, init);
  const body = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, body?.error?.message ?? "Something went wrong.", body?.error?.code);
  }
  return body as T;
}

/** Downloads a file from an authenticated endpoint (e.g. a CSV export). */
export async function apiDownload(path: string, filename: string) {
  const res = await authorized(path);
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.error?.message ?? "Download failed.", body?.error?.code);
  }
  const url = URL.createObjectURL(await res.blob());
  const link = Object.assign(document.createElement("a"), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}

type StreamEvent<T> =
  | { type: "delta"; text: string }
  | { type: "done"; data: T }
  | { type: "error"; code?: string; message: string };

/**
 * POSTs to an endpoint that streams newline-delimited JSON events, calling onDelta
 * for each piece of text and resolving with the final "done" payload.
 */
export async function apiStream<T>(path: string, body: unknown, onDelta: (text: string) => void): Promise<T> {
  const res = await authorized(path, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok || !res.body) {
    const json = await res.json().catch(() => null);
    throw new ApiError(res.status, json?.error?.message ?? "Something went wrong.", json?.error?.code);
  }

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (value) buffer += value;
    // Handle every complete line; keep a partial last line for the next read.
    const lines = buffer.split("\n");
    buffer = done ? "" : (lines.pop() ?? "");
    for (const line of lines) {
      if (!line.trim()) continue;
      const event = JSON.parse(line) as StreamEvent<T>;
      if (event.type === "delta") onDelta(event.text);
      else if (event.type === "done") return event.data;
      else throw new ApiError(502, event.message, event.code);
    }
    if (done) throw new ApiError(502, "The connection closed before the reply finished.");
  }
}
