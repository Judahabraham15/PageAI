import { useRef, useState } from "react";
import PageHeader from "@/components/learn/PageHeader";
import { Icon } from "@/components/dashboard/icons";
import PdfViewerModal from "@/components/learn/PdfViewerModal";
import { useApi } from "@/hooks/useApi";
import { ResourceApi } from "@/services/resource.api";
import type { Resource, ResourceType } from "@/types";

export default function AdminUploadResourcesPage() {
  const { data: uploaded, refetch } = useApi(() => ResourceApi.getUploadedResources(), []);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewing, setPreviewing] = useState<Resource | null>(null);

  const typeLabels = ResourceApi.getTypeLabels();
  const typeEntries = Object.entries(typeLabels) as [ResourceType, string][];
  const subjectNames = ResourceApi.getSubjectNames();

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState(subjectNames[0] ?? "");
  const [type, setType] = useState<ResourceType>(typeEntries[0]?.[0] ?? "notes");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = title.trim().length > 0 && subject && type && !submitting;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      await ResourceApi.uploadResource({ title: title.trim(), subject, type, file });
      setTitle("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2500);
      refetch();
    } catch {
      setError("Couldn't upload that resource. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    await ResourceApi.removeUploadedResource(id);
    refetch();
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        icon="upload"
        title="Upload resources"
        description="Add curriculum notes, past questions, and other material to the Resource Library."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="glass-card rounded-3xl p-6">
          <h3 className="font-display text-[1.05rem] font-semibold text-ink">New resource</h3>
          <p className="mt-1 text-xs text-ink-soft">It'll appear in the Resource Library right away.</p>

          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-ink-soft">Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Organic Chemistry Formula Sheet"
                className="w-full rounded-xl border border-ink/10 bg-surface-1 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-ink-soft">Subject</span>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-ink/10 bg-surface-1 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
                >
                  {subjectNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-ink-soft">Type</span>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as ResourceType)}
                  className="w-full rounded-xl border border-ink/10 bg-surface-1 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
                >
                  {typeEntries.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-ink-soft">File</span>
              <input
                ref={fileInputRef}
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="w-full rounded-xl border border-dashed border-ink/15 bg-surface-1 px-3.5 py-2.5 text-sm text-ink-soft file:mr-3 file:rounded-full file:border-0 file:bg-signal-soft file:px-3.5 file:py-1.5 file:text-xs file:font-medium file:text-signal-deep focus:border-signal/40 focus:outline-none"
              />
            </label>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={!canSubmit}
                className="inline-flex items-center gap-2 rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-white transition-transform hover:-translate-y-0.5 hover:bg-signal-deep disabled:opacity-50 disabled:hover:translate-y-0"
              >
                <Icon name="upload" className="h-4 w-4" />
                {submitting ? "Uploading..." : "Upload resource"}
              </button>
              {justAdded && <span className="text-xs font-medium text-moss">Added.</span>}
              {error && <span className="text-xs font-medium text-ember">{error}</span>}
            </div>
          </form>
        </div>

        <div className="glass-card rounded-3xl p-2">
          <div className="flex items-center justify-between px-4 pt-4">
            <h3 className="font-display text-[1.05rem] font-semibold text-ink">Uploaded by you</h3>
            <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-faint">
              {uploaded?.length ?? 0} total
            </span>
          </div>

          {!uploaded || uploaded.length === 0 ? (
            <div className="flex flex-col items-center gap-2 p-8 text-center">
              <Icon name="upload" className="h-6 w-6 text-ink-faint" />
              <p className="text-sm text-ink-soft">Nothing uploaded yet - add your first resource.</p>
            </div>
          ) : (
            <ul className="mt-2 divide-y divide-ink/10">
              {uploaded.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => setPreviewing(r)}
                    className="flex w-full items-center gap-3.5 p-4 text-left transition-colors hover:bg-ink/[0.03]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-signal-soft text-signal-deep">
                      <Icon name="pdf" className="h-[18px] w-[18px]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{r.title}</p>
                      <p className="text-xs text-ink-soft">
                        {r.subject} &middot; {typeLabels[r.type]} &middot; {r.size}
                      </p>
                    </div>
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(r.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          e.stopPropagation();
                          handleDelete(r.id);
                        }
                      }}
                      className="shrink-0 rounded-full border border-ink/10 bg-surface-1 px-3.5 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-ember/40 hover:text-ember"
                    >
                      Remove
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {previewing && <PdfViewerModal resource={previewing} onClose={() => setPreviewing(null)} />}
    </div>
  );
}
