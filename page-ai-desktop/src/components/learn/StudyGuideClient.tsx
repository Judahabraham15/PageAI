import { useState } from "react";
import { Icon } from "@/components/dashboard/icons";
import { subjectList, topicsFor } from "@/lib/practice-data";
import { StudyGuideApi, type StudyGuide } from "@/services/studyguide.api";

export default function StudyGuideClient({
  initialGuides,
}: {
  initialGuides: StudyGuide[];
}) {
  const [guides, setGuides] = useState(initialGuides);
  const [subject, setSubject] = useState(subjectList[0]);
  const [topic, setTopic] = useState(topicsFor(subjectList[0])[0] ?? "");
  const [generating, setGenerating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(guides[0]?.id ?? null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const topics = topicsFor(subject);

  async function handleGenerate() {
    setGenerating(true);
    try {
      const guide = await StudyGuideApi.generate(subject, topic || topics[0]);
      setGuides((prev) => [guide, ...prev]);
      setOpenId(guide.id);
    } finally {
      setGenerating(false);
    }
  }

  async function handleUploadPdf() {
    if (!window.electronAPI) {
      setPdfError("PDF import needs the desktop app - it's not available in a browser tab.");
      return;
    }
    setPdfError(null);
    const picked = await window.electronAPI.dialog.openFile({
      filters: [{ name: "PDF", extensions: ["pdf"] }],
    });
    if (picked.canceled || picked.filePaths.length === 0) return;

    const filePath = picked.filePaths[0];
    const fileName = filePath.split(/[/\\]/).pop() ?? "document.pdf";

    setPdfBusy(true);
    try {
      const base64 = await window.electronAPI.fs.readFileBase64(filePath);
      // Loaded on demand - most sessions never touch PDF import, so
      // pdfjs-dist (and its ~1.3MB worker) shouldn't be part of the app's
      // initial load. See BATCH_3_SUMMARY.md.
      const { extractPdfText } = await import("@/lib/pdfExtract");
      const text = await extractPdfText(base64);
      if (!text) {
        setPdfError("Couldn't find any readable text in that PDF - is it a scanned image?");
        return;
      }
      const guide = await StudyGuideApi.generateFromText(fileName, text);
      setGuides((prev) => [guide, ...prev]);
      setOpenId(guide.id);
    } catch {
      setPdfError("Something went wrong reading that PDF. Try a different file.");
    } finally {
      setPdfBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setGuides((prev) => prev.filter((g) => g.id !== id));
    await StudyGuideApi.deleteGuide(id);
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
      <div className="glass-card flex flex-col gap-5 rounded-3xl p-6 lg:sticky lg:top-6 lg:self-start">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Generate a guide</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Pick a subject and topic - Lumo builds a summary, key points, and a worked example. No connection needed.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-ink-soft">Subject</label>
          <div className="flex flex-wrap gap-2">
            {subjectList.map((s) => (
              <button
                key={s}
                onClick={() => {
                  setSubject(s);
                  setTopic(topicsFor(s)[0] ?? "");
                }}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  subject === s
                    ? "border-signal bg-signal text-white"
                    : "border-ink/10 bg-surface-1 text-ink-soft hover:border-ink/20"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-ink-soft">Topic</label>
          <div className="flex flex-wrap gap-2">
            {topics.map((t) => (
              <button
                key={t}
                onClick={() => setTopic(t)}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  topic === t
                    ? "border-signal bg-signal text-white"
                    : "border-ink/10 bg-surface-1 text-ink-soft hover:border-ink/20"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating || !topic}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-signal py-3 text-sm font-medium text-white shadow-lift transition-transform hover:-translate-y-0.5 hover:bg-signal-deep disabled:opacity-60"
        >
          <Icon name="sparkle" className={`h-4 w-4 ${generating ? "animate-pulse" : ""}`} />
          {generating ? "Generating..." : "Generate study guide"}
        </button>

        <div className="flex items-center gap-3 text-xs text-ink-faint">
          <span className="h-px flex-1 bg-ink/10" />
          or
          <span className="h-px flex-1 bg-ink/10" />
        </div>

        <button
          onClick={handleUploadPdf}
          disabled={pdfBusy}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-surface-1 py-3 text-sm font-medium text-ink transition-colors hover:border-ink/20 disabled:opacity-60"
        >
          <Icon name="download" className={`h-4 w-4 ${pdfBusy ? "animate-pulse" : ""}`} />
          {pdfBusy ? "Reading PDF..." : "Generate from a PDF"}
        </button>
        {pdfError && <p className="text-xs text-ember">{pdfError}</p>}
      </div>

      <div className="flex flex-col gap-3">
        {guides.length === 0 ? (
          <div className="glass-card flex flex-col items-center gap-2 rounded-3xl p-10 text-center">
            <Icon name="library" className="h-6 w-6 text-ink-faint" />
            <p className="text-sm text-ink-soft">No study guides yet - generate your first one.</p>
          </div>
        ) : (
          guides.map((guide) => {
            const isOpen = openId === guide.id;
            return (
              <div key={guide.id} className="glass-card rounded-3xl p-6">
                <button
                  onClick={() => setOpenId(isOpen ? null : guide.id)}
                  className="flex w-full items-center gap-3.5 text-left"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-signal-soft text-signal-deep">
                    <Icon name="wand" className="h-[18px] w-[18px]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">
                      {guide.subject} &middot; {guide.topic}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {new Date(guide.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(guide.id);
                    }}
                    aria-label="Delete guide"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-faint hover:bg-ink/5 hover:text-ember"
                  >
                    <Icon name="close" className="h-4 w-4" />
                  </button>
                  <Icon
                    name="arrowRight"
                    className={`h-4 w-4 shrink-0 text-ink-faint transition-transform ${isOpen ? "rotate-90" : ""}`}
                  />
                </button>

                {isOpen && (
                  <div className="mt-5 flex flex-col gap-5 border-t border-ink/10 pt-5">
                    <p className="text-sm leading-relaxed text-ink-soft">{guide.summary}</p>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Key points</p>
                      <ul className="mt-2 flex flex-col gap-2">
                        {guide.keyPoints.map((point, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-ink-soft">
                            <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Worked example</p>
                      <p className="mt-1.5 text-sm text-ink">{guide.workedExample.prompt}</p>
                      <ol className="mt-2 flex flex-col gap-1.5">
                        {guide.workedExample.steps.map((step, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-ink-soft">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface-2 font-mono text-[10px] text-ink-faint">
                              {i + 1}
                            </span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="rounded-2xl border border-signal/20 bg-signal-soft p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-signal-deep">Quick check</p>
                      <p className="mt-1.5 text-sm font-medium text-ink">{guide.quickCheck.question}</p>
                      <p className="mt-2 text-sm text-ink-soft">{guide.quickCheck.answer}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
