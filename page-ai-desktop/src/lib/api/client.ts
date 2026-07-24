import { MOCK_LATENCY_MS } from "./config";
import { ApiError } from "./errors";

// This app runs entirely against local mock data (see the comment in
// ./config.ts) - there is no backend, so there's no axios instance, no
// auth token storage, and no request/response interceptors to maintain.
// Every service in /services calls `mockResponse` (or, to simulate an
// error state, `mockFailure`) directly.

/** Resolves `data` after MOCK_LATENCY_MS, simulating a real round trip so
 *  loading states behave the same way they will if a real API is ever
 *  wired in behind these same service functions. */
export function mockResponse<T>(
  data: T,
  latency = MOCK_LATENCY_MS,
): Promise<T> {
  if (latency <= 0) return Promise.resolve(data);
  return new Promise((resolve) => setTimeout(() => resolve(data), latency));
}

/** Simulates a failure, for exercising error states in the UI during
 *  development (e.g. `mockFailure("Email already in use")`). */
export function mockFailure(
  message: string,
  code: ApiError["code"] = "VALIDATION_ERROR",
  latency = MOCK_LATENCY_MS,
): Promise<never> {
  return new Promise((_, reject) =>
    setTimeout(() => reject(new ApiError(message, code)), latency),
  );
}
