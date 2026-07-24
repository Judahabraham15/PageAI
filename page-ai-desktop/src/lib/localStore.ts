/**
 * Local persistence - the actual data store behind Mistake Book, Study
 * Guides, Resource bookmarks, and Settings. Everything in this app runs
 * fully offline with no backend (see lib/api/config.ts), so "saving" means
 * writing to this device's localStorage, not a network round trip.
 *
 * Kept deliberately tiny: JSON in, JSON out, namespaced keys, safe against
 * a missing/blocked localStorage (falls back to an in-memory Map for that
 * session so the app doesn't crash, it just won't persist across restarts).
 */

const NAMESPACE = "pageai";

const memoryFallback = new Map<string, string>();

function storageAvailable(): boolean {
  try {
    const testKey = `${NAMESPACE}:__test__`;
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

const hasStorage = typeof window !== "undefined" && storageAvailable();

function key(name: string): string {
  return `${NAMESPACE}:${name}`;
}

export function localGet<T>(name: string, fallback: T): T {
  try {
    const raw = hasStorage
      ? window.localStorage.getItem(key(name))
      : (memoryFallback.get(key(name)) ?? null);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function localSet<T>(name: string, value: T): void {
  try {
    const raw = JSON.stringify(value);
    if (hasStorage) window.localStorage.setItem(key(name), raw);
    else memoryFallback.set(key(name), raw);
  } catch {
    // best-effort - a failed write just means this particular change
    // won't persist, not a crash
  }
}

export function localRemove(name: string): void {
  try {
    if (hasStorage) window.localStorage.removeItem(key(name));
    else memoryFallback.delete(key(name));
  } catch {
    // ignore
  }
}
