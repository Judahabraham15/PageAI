import { mockResponse } from "@/lib/api";
import { resources, resourceTypeLabels, subjects } from "@/lib/learn-data";
import type { Resource, ResourceType } from "@/types";
import { localGet, localSet } from "@/lib/localStore";

const BOOKMARKS_KEY = "resource-bookmarks";
const UPLOADED_KEY = "uploaded-resources";
const LAST_OPENED_KEY = "resource-last-opened";

function readBookmarkIds(): string[] {
  return localGet<string[]>(BOOKMARKS_KEY, []);
}

function readUploaded(): Resource[] {
  return localGet<Resource[]>(UPLOADED_KEY, []);
}

function writeUploaded(list: Resource[]): void {
  localSet(UPLOADED_KEY, list);
}

/** resource id -> ISO timestamp it was last opened in the viewer. */
function readLastOpened(): Record<string, string> {
  return localGet<Record<string, string>>(LAST_OPENED_KEY, {});
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error("Couldn't read file"));
    reader.readAsDataURL(file);
  });
}

export interface UploadResourceRequest {
  title: string;
  subject: string;
  type: ResourceType;
  file?: File | null;
}

export const ResourceApi = {
  /**
   * GET /resources?type=&subject=&search=
   * The Resource Library shows exactly what's been uploaded via the Admin
   * page - there's no seed/demo data here.
   */
  async getResources(): Promise<Resource[]> {
    const bookmarked = new Set(readBookmarkIds());
    const all = [...readUploaded(), ...resources];
    const withPersistedBookmarks = all.map((r) => ({
      ...r,
      bookmarked: bookmarked.has(r.id) || r.bookmarked,
    }));
    return mockResponse(withPersistedBookmarks);
  },

  getTypeLabels(): Record<ResourceType, string> {
    return resourceTypeLabels;
  },

  getSubjectNames(): string[] {
    return subjects.map((s) => s.name);
  },

  /**
   * POST /resources/:id/bookmark
   */
  async toggleBookmark(id: string, bookmarked: boolean): Promise<{ success: true }> {
    const current = new Set(readBookmarkIds());
    if (bookmarked) current.add(id);
    else current.delete(id);
    localSet(BOOKMARKS_KEY, [...current]);
    return mockResponse({ success: true as const });
  },

  /**
   * GET /admin/resources
   * Everything uploaded via the Admin page so far, most recent first.
   */
  async getUploadedResources(): Promise<Resource[]> {
    return mockResponse([...readUploaded()].reverse());
  },

  /**
   * POST /admin/resources
   * Body: multipart { title, subject, type, file }
   * Admin-only: adds a new resource to the library. The file itself is
   * read into a data URL and stored alongside the metadata, so the
   * Resource Library can open it in an in-app viewer (see
   * components/learn/PdfViewerModal.tsx) instead of just listing it.
   *
   * This is browser storage (localStorage), so there's a practical size
   * ceiling - if the write doesn't fit, this throws instead of silently
   * losing the file.
   */
  async uploadResource(payload: UploadResourceRequest): Promise<Resource> {
    const fileDataUrl = payload.file ? await readFileAsDataUrl(payload.file) : undefined;

    const record: Resource = {
      id: `upload-${Date.now()}`,
      title: payload.title,
      subject: payload.subject,
      type: payload.type,
      size: payload.file ? formatSize(payload.file.size) : "—",
      bookmarked: false,
      ...(fileDataUrl ? { fileDataUrl, fileMimeType: payload.file?.type || "application/pdf" } : {}),
    };

    const before = readUploaded();
    writeUploaded([...before, record]);

    // localSet() is best-effort and swallows quota errors, so verify the
    // write actually landed before reporting success.
    const after = readUploaded();
    const saved = after.find((r) => r.id === record.id);
    if (!saved || (fileDataUrl && saved.fileDataUrl !== fileDataUrl)) {
      writeUploaded(before);
      throw new Error("That file is too large to store on this device. Try a smaller file.");
    }

    return mockResponse(record);
  },

  /**
   * POST /resources/:id/open
   * Records that a resource was opened in the viewer, so the dashboard's
   * "Continue learning" card can point at whatever was read most recently.
   * Called by PdfViewerModal whenever it mounts.
   */
  async markResourceOpened(id: string): Promise<void> {
    const current = readLastOpened();
    current[id] = new Date().toISOString();
    localSet(LAST_OPENED_KEY, current);
    return mockResponse(undefined);
  },

  /**
   * GET /resources/latest-opened
   * The most recently opened resource that still exists, or null if
   * nothing's been opened yet. Powers the dashboard's "Continue learning"
   * card.
   */
  async getLatestOpenedResource(): Promise<Resource | null> {
    const lastOpened = readLastOpened();
    const bookmarked = new Set(readBookmarkIds());
    const all = [...readUploaded(), ...resources];

    let latest: { resource: Resource; at: string } | null = null;
    for (const r of all) {
      const at = lastOpened[r.id];
      if (!at) continue;
      if (!latest || at > latest.at) {
        latest = { resource: { ...r, bookmarked: bookmarked.has(r.id) || r.bookmarked }, at };
      }
    }

    return mockResponse(latest?.resource ?? null);
  },

  /**
   * DELETE /admin/resources/:id
   * Admin-only: removes a resource that was uploaded via the Admin page.
   */
  async removeUploadedResource(id: string): Promise<void> {
    writeUploaded(readUploaded().filter((r) => r.id !== id));
    return mockResponse(undefined);
  },
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
