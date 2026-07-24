import fs from "node:fs";
import path from "node:path";

/**
 * Minimal JSON-file persistence for the whole backend.
 *
 * This mirrors the same idea as the frontend's src/lib/localStore.ts
 * (namespaced key -> JSON value, read/write helpers, safe fallbacks) but
 * backed by a file on disk instead of window.localStorage, since this runs
 * server-side.
 *
 * It's intentionally simple - a single JSON file, loaded into memory once
 * and written back on every change. That's plenty for a single-user
 * desktop-companion backend like this one. If/when this needs to support
 * many concurrent users, swap this module for a real database (Postgres,
 * SQLite via better-sqlite3/Prisma, etc.) - every route only talks to the
 * `db` object below, so that swap is isolated to this file.
 */

const DATA_DIR = path.join(__dirname, "..", "..", "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

export interface Db {
  [collection: string]: unknown;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadFromDisk(): Db {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    return {};
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    return raw.trim() ? (JSON.parse(raw) as Db) : {};
  } catch {
    // Corrupt or unreadable file - start fresh rather than crash the server.
    return {};
  }
}

let cache: Db = loadFromDisk();

function persist(): void {
  ensureDataDir();
  fs.writeFileSync(DB_FILE, JSON.stringify(cache, null, 2), "utf-8");
}

/** Read a collection, seeding it with `fallback` (and persisting that seed)
 *  the first time it's accessed. */
export function getCollection<T>(name: string, fallback: T): T {
  if (!(name in cache)) {
    cache[name] = fallback;
    persist();
  }
  return cache[name] as T;
}

/** Overwrite a whole collection. */
export function setCollection<T>(name: string, value: T): void {
  cache[name] = value;
  persist();
}

/** Reset the entire store (used only by tests/dev tooling). */
export function resetStore(): void {
  cache = {};
  if (fs.existsSync(DB_FILE)) fs.unlinkSync(DB_FILE);
}
