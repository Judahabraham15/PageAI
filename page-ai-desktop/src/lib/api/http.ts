import { API_BASE_URL } from "./config";

export class ApiError extends Error {
  status: number;
  body?: unknown;
  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

interface FetchApiOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  /** Default is generous on purpose - per the Gemma integration handoff,
   *  AI routes can take up to ~2-3 min on CPU-only inference. Pass a
   *  shorter value for quick CRUD calls (practice, settings, etc). */
  timeoutMs?: number;
}

/** Thin fetch wrapper for the real Page.AI backend. */
export async function fetchApi<T>(path: string, options: FetchApiOptions = {}): Promise<T> {
  const { method = "GET", body, timeoutMs = 180_000 } = options;

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      // Don't set Content-Type for FormData - the browser needs to add its
      // own boundary, which it can only do if it sets the header itself.
      headers: body !== undefined && !isFormData ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? (isFormData ? (body as FormData) : JSON.stringify(body)) : undefined,
      signal: controller.signal,
    });

    if (!res.ok) {
      let errBody: unknown;
      try {
        errBody = await res.json();
      } catch {
        errBody = await res.text().catch(() => undefined);
      }
      const message =
        (errBody as { error?: { message?: string } })?.error?.message ??
        `Request failed: ${method} ${path} (${res.status})`;
      throw new ApiError(message, res.status, errBody);
    }

    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiError(`Request timed out: ${method} ${path}`, 0);
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

function safeJsonParse<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

/**
 * Streaming variant for /ai/chat/stream. Matches the real ai.routes.ts SSE
 * framing: `data: {"token":"..."}\n\n` per chunk, then either
 * `event: done\ndata: {}\n\n` or `event: error\ndata: {"message":"..."}\n\n`.
 * (This is sent over a POST + ReadableStream rather than EventSource, since
 * EventSource can't carry a request body - so we parse the SSE framing by
 * hand instead of using the EventSource API.)
 */
export async function fetchApiStream(
  path: string,
  body: unknown,
  onToken: (token: string) => void,
  timeoutMs = 180_000,
): Promise<void> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!res.ok || !res.body) {
      const text = await res.text().catch(() => "");
      throw new ApiError(`Stream request failed: ${path} (${res.status}) ${text}`, res.status);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      // SSE events are separated by a blank line. Keep any trailing
      // incomplete event in the buffer for the next chunk.
      const events = buffer.split("\n\n");
      buffer = events.pop() ?? "";

      for (const raw of events) {
        let eventType = "message";
        let data = "";
        for (const line of raw.split("\n")) {
          if (line.startsWith("event:")) eventType = line.slice("event:".length).trim();
          else if (line.startsWith("data:")) data += line.slice("data:".length).trim();
        }
        if (!data) continue;

        if (eventType === "done") return;
        if (eventType === "error") {
          const parsed = safeJsonParse<{ message?: string }>(data);
          throw new ApiError(parsed?.message ?? "Stream failed", 0);
        }
        const parsed = safeJsonParse<{ token?: string }>(data);
        if (parsed?.token) onToken(parsed.token);
      }
    }
  } finally {
    clearTimeout(timeout);
  }
}