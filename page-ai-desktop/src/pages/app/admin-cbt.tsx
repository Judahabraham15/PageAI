import { useMemo, useRef, useState } from "react";
import PageHeader from "@/components/learn/PageHeader";
import { Icon } from "@/components/dashboard/icons";
import { useApi } from "@/hooks/useApi";
import { CbtApi, examBoards, difficulties, type NewPaperRequest } from "@/services/cbt.api";
import { parseQuestionsCsv, questionCsvTemplate, type QuestionDraft } from "@/lib/cbt-import";
import type { ImportRowError } from "@/lib/cbt-import";
import type { Difficulty, ExamConfig, Question } from "@/types";

const difficultyLabel: Record<Difficulty, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };
const blankOptions: [string, string, string, string] = ["", "", "", ""];

export default function AdminCbtPage() {
  const { data: questions, refetch: refetchQuestions } = useApi(() => CbtApi.getAdminQuestions(), []);
  const { data: papers, refetch: refetchPapers } = useApi(() => CbtApi.getAdminPapers(), []);

  const subjectNames = useMemo(() => {
    const fromQuestions = Array.from(new Set((questions ?? []).map((q) => q.subject)));
    return fromQuestions.length > 0 ? fromQuestions : CbtApi.getSubjectNames();
  }, [questions]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        icon="exam"
        title="Set up CBT exams"
        description="Build the question bank, then group questions into timed papers. Everything here - including the starter questions - can be edited or removed."
      />

      <SectionCard
        step={1}
        title="Add questions"
        description="Type them in one at a time, or drop a spreadsheet to add many at once."
      >
        <AddQuestionsPanel subjectNames={subjectNames} onChange={refetchQuestions} />
      </SectionCard>

      <SectionCard
        step={2}
        title="Question bank"
        description={`${questions?.length ?? 0} question${(questions?.length ?? 0) === 1 ? "" : "s"} across ${subjectNames.length} subject${subjectNames.length === 1 ? "" : "s"}. Edit or remove anything, including the starter set.`}
      >
        <QuestionBank questions={questions ?? []} subjectNames={subjectNames} onChange={refetchQuestions} />
      </SectionCard>

      <SectionCard
        step={3}
        title="Exam papers"
        description="Group questions from the bank into a timed paper students pick from on the CBT page."
      >
        <ExamPapers papers={papers ?? []} subjectNames={subjectNames} onChange={refetchPapers} />
      </SectionCard>
    </div>
  );
}

function SectionCard({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="glass-card rounded-3xl p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-signal text-xs font-semibold text-white">{step}</span>
        <div>
          <h3 className="font-display text-[1.05rem] font-semibold text-ink">{title}</h3>
          <p className="mt-1 text-xs text-ink-soft">{description}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </div>
  );
}

// --- Step 1: Add questions (manual batch + spreadsheet import) ---------

function AddQuestionsPanel({ subjectNames, onChange }: { subjectNames: string[]; onChange: () => void }) {
  const [mode, setMode] = useState<"manual" | "import">("manual");

  return (
    <div>
      <div className="inline-flex rounded-full border border-ink/10 bg-surface-1 p-1">
        <button
          type="button"
          onClick={() => setMode("manual")}
          className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${mode === "manual" ? "bg-signal text-white" : "text-ink-soft hover:text-ink"}`}
        >
          Type them in
        </button>
        <button
          type="button"
          onClick={() => setMode("import")}
          className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${mode === "import" ? "bg-signal text-white" : "text-ink-soft hover:text-ink"}`}
        >
          Import spreadsheet
        </button>
      </div>

      <div className="mt-5">
        {mode === "manual" ? <ManualBatchEntry subjectNames={subjectNames} onChange={onChange} /> : <ImportPanel onChange={onChange} />}
      </div>
    </div>
  );
}

function ManualBatchEntry({ subjectNames, onChange }: { subjectNames: string[]; onChange: () => void }) {
  const [batchSubject, setBatchSubject] = useState(subjectNames[0] ?? "");
  const [pending, setPending] = useState<QuestionDraft[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState<number | null>(null);

  function addToBatch(draft: QuestionDraft) {
    setPending((prev) => [...prev, draft]);
    setJustSubmitted(null);
  }

  function removeFromBatch(index: number) {
    setPending((prev) => prev.filter((_, i) => i !== index));
  }

  async function submitBatch() {
    if (pending.length === 0) return;
    setSubmitting(true);
    try {
      const { added } = await CbtApi.bulkAddQuestions(pending);
      setJustSubmitted(added);
      setPending([]);
      onChange();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <label className="block max-w-xs">
        <span className="mb-1.5 block text-xs font-medium text-ink-soft">Subject for this batch</span>
        <input
          list="admin-cbt-batch-subjects"
          type="text"
          value={batchSubject}
          onChange={(e) => setBatchSubject(e.target.value)}
          placeholder="e.g. Physics"
          className="w-full rounded-xl border border-ink/10 bg-surface-1 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
        />
        <datalist id="admin-cbt-batch-subjects">
          {subjectNames.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </label>

      <QuestionForm key={batchSubject} defaultSubject={batchSubject} submitLabel="Add to batch" clearOnSubmit onSubmit={addToBatch} />

      {pending.length > 0 && (
        <div className="rounded-2xl border border-signal/20 bg-signal-soft/30 p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-ink">
              {pending.length} question{pending.length === 1 ? "" : "s"} ready to submit
            </p>
            <button
              type="button"
              onClick={submitBatch}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-signal px-4 py-1.5 text-xs font-medium text-white transition-transform hover:-translate-y-0.5 hover:bg-signal-deep disabled:opacity-50"
            >
              <Icon name="check" className="h-3.5 w-3.5" />
              {submitting ? "Submitting..." : `Submit all ${pending.length}`}
            </button>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {pending.map((q, i) => (
              <li key={i} className="flex items-start gap-2.5 rounded-xl bg-surface-1 p-2.5">
                <span className="mt-0.5 shrink-0 rounded-full bg-signal-soft px-2 py-0.5 font-mono text-[10px] text-signal-deep">{q.subject}</span>
                <p className="min-w-0 flex-1 truncate text-xs text-ink">{q.prompt}</p>
                <button type="button" onClick={() => removeFromBatch(i)} className="shrink-0 text-ink-faint hover:text-ember">
                  <Icon name="close" className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {justSubmitted !== null && (
        <p className="text-xs font-medium text-moss">
          Saved {justSubmitted} question{justSubmitted === 1 ? "" : "s"} to the bank.
        </p>
      )}
    </div>
  );
}

// --- Reusable question form (used for batch add + inline edit) ---------

function QuestionForm({
  defaultSubject,
  initialValue,
  submitLabel,
  clearOnSubmit,
  onSubmit,
  onCancel,
}: {
  defaultSubject?: string;
  initialValue?: QuestionDraft;
  submitLabel: string;
  clearOnSubmit?: boolean;
  onSubmit: (draft: QuestionDraft) => void | Promise<void>;
  onCancel?: () => void;
}) {
  const [subject, setSubject] = useState(initialValue?.subject ?? defaultSubject ?? "");
  const [topic, setTopic] = useState(initialValue?.topic ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty>(initialValue?.difficulty ?? "medium");
  const [prompt, setPrompt] = useState(initialValue?.prompt ?? "");
  const [options, setOptions] = useState<string[]>(initialValue?.options ?? blankOptions);
  const [correctIndex, setCorrectIndex] = useState<number | null>(initialValue?.correctIndex ?? null);
  const [explanation, setExplanation] = useState(initialValue?.explanation ?? "");
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = subject.trim().length > 0 && prompt.trim().length > 0 && options.every((o) => o.trim().length > 0) && correctIndex !== null && !submitting;

  function updateOption(i: number, value: string) {
    setOptions((prev) => prev.map((o, idx) => (idx === i ? value : o)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || correctIndex === null) return;
    setSubmitting(true);
    try {
      const draft: QuestionDraft = {
        subject: subject.trim(),
        topic: topic.trim() || "General",
        difficulty,
        prompt: prompt.trim(),
        options: options.map((o) => o.trim()),
        correctIndex,
        explanation: explanation.trim() || "—",
        misconception: initialValue?.misconception ?? "",
        memoryHook: initialValue?.memoryHook ?? "",
        relatedConcepts: initialValue?.relatedConcepts ?? [],
      };
      await onSubmit(draft);
      if (clearOnSubmit) {
        setTopic("");
        setDifficulty("medium");
        setPrompt("");
        setOptions(blankOptions);
        setCorrectIndex(null);
        setExplanation("");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-surface-1 p-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-ink-soft">Subject</span>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Physics"
            className="w-full rounded-xl border border-ink/10 bg-surface-2 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-ink-soft">Topic</span>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Waves"
            className="w-full rounded-xl border border-ink/10 bg-surface-2 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-ink-soft">Difficulty</span>
        <div className="flex gap-2">
          {difficulties.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(d)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                difficulty === d ? "bg-signal text-white" : "border border-ink/10 bg-surface-2 text-ink-soft hover:border-signal/30"
              }`}
            >
              {difficultyLabel[d]}
            </button>
          ))}
        </div>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-ink-soft">Question</span>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={2}
          placeholder="Type the question exactly as students should see it"
          className="w-full resize-none rounded-xl border border-ink/10 bg-surface-2 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
        />
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-ink-soft">Options - select the correct one</span>
        {options.map((opt, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCorrectIndex(i)}
              aria-label={correctIndex === i ? "Correct option" : "Mark as correct"}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
                correctIndex === i ? "border-moss bg-moss-soft text-moss" : "border-ink/15 bg-surface-2 text-ink-faint hover:border-moss/40"
              }`}
            >
              {correctIndex === i ? <Icon name="check" className="h-4 w-4" /> : String.fromCharCode(65 + i)}
            </button>
            <input
              type="text"
              value={opt}
              onChange={(e) => updateOption(i, e.target.value)}
              placeholder={`Option ${String.fromCharCode(65 + i)}`}
              className="w-full rounded-xl border border-ink/10 bg-surface-2 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
            />
          </div>
        ))}
      </div>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-ink-soft">Explanation (optional)</span>
        <textarea
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          rows={2}
          placeholder="Shown to students after they answer"
          className="w-full resize-none rounded-xl border border-ink/10 bg-surface-2 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
        />
      </label>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex items-center gap-2 rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-white transition-transform hover:-translate-y-0.5 hover:bg-signal-deep disabled:opacity-50 disabled:hover:translate-y-0"
        >
          <Icon name="check" className="h-4 w-4" />
          {submitting ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-xs font-medium text-ink-soft hover:text-ink">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

// --- Import from spreadsheet -------------------------------------------

function ImportPanel({ onChange }: { onChange: () => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<QuestionDraft[]>([]);
  const [rowErrors, setRowErrors] = useState<ImportRowError[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [justImported, setJustImported] = useState<number | null>(null);

  async function handleFile(file: File) {
    const text = await file.text();
    const { questions, errors } = parseQuestionsCsv(text);
    setFileName(file.name);
    setPreview(questions);
    setRowErrors(errors);
    setJustImported(null);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  function downloadTemplate() {
    const blob = new Blob([questionCsvTemplate()], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cbt-questions-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function confirmImport() {
    if (preview.length === 0) return;
    setImporting(true);
    try {
      const { added } = await CbtApi.bulkAddQuestions(preview);
      setJustImported(added);
      setPreview([]);
      setRowErrors([]);
      setFileName(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      onChange();
    } finally {
      setImporting(false);
    }
  }

  function reset() {
    setPreview([]);
    setRowErrors([]);
    setFileName(null);
    setJustImported(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs text-ink-soft">Columns: subject, topic, difficulty, prompt, option1-4, correct (1-4 or A-D), explanation.</p>
        <button
          type="button"
          onClick={downloadTemplate}
          className="shrink-0 rounded-full border border-ink/10 bg-surface-1 px-3.5 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-signal/30 hover:text-signal"
        >
          Download template
        </button>
      </div>

      {preview.length === 0 && rowErrors.length === 0 ? (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed p-8 text-center transition-colors ${
            dragOver ? "border-signal/50 bg-signal-soft/40" : "border-ink/15 bg-surface-1 hover:border-signal/30"
          }`}
        >
          <Icon name="upload" className="h-6 w-6 text-ink-faint" />
          <p className="text-sm text-ink-soft">Drag a .csv file here, or click to browse</p>
          <p className="text-xs text-ink-faint">Exported from Excel, Google Sheets, or Numbers</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
        </label>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-ink-soft">
              {fileName && <span className="font-medium text-ink">{fileName}</span>} &middot; {preview.length} ready
              {rowErrors.length > 0 && `, ${rowErrors.length} skipped`}
            </p>
            <button type="button" onClick={reset} className="text-xs font-medium text-ink-soft hover:text-ink">
              Start over
            </button>
          </div>

          {rowErrors.length > 0 && (
            <div className="max-h-32 overflow-y-auto rounded-xl border border-ember/20 bg-ember-soft/40 p-3">
              <ul className="flex flex-col gap-1 text-xs text-ember">
                {rowErrors.map((err, i) => (
                  <li key={i}>
                    Row {err.row}: {err.message}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {preview.length > 0 && (
            <div className="max-h-56 overflow-y-auto rounded-xl border border-ink/10">
              <ul className="divide-y divide-ink/10">
                {preview.map((q, i) => (
                  <li key={i} className="flex items-start gap-3 p-3">
                    <span className="mt-0.5 shrink-0 rounded-full bg-signal-soft px-2 py-0.5 font-mono text-[10px] text-signal-deep">{q.subject}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs text-ink">{q.prompt}</p>
                      <p className="mt-0.5 text-[10.5px] text-moss">Correct: {q.options[q.correctIndex]}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {preview.length > 0 && (
            <button
              type="button"
              onClick={confirmImport}
              disabled={importing}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-white transition-transform hover:-translate-y-0.5 hover:bg-signal-deep disabled:opacity-50"
            >
              <Icon name="upload" className="h-4 w-4" />
              {importing ? "Importing..." : `Import ${preview.length} question${preview.length === 1 ? "" : "s"}`}
            </button>
          )}
        </div>
      )}

      {justImported !== null && (
        <p className="mt-3 text-xs font-medium text-moss">
          Imported {justImported} question{justImported === 1 ? "" : "s"} into the bank.
        </p>
      )}
    </div>
  );
}

// --- Step 2: Question bank (grouped, searchable, fully editable) -------

function QuestionBank({ questions, subjectNames, onChange }: { questions: Question[]; subjectNames: string[]; onChange: () => void }) {
  const [subjectFilter, setSubjectFilter] = useState("All subjects");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const filtered = questions.filter((q) => {
    if (subjectFilter !== "All subjects" && q.subject !== subjectFilter) return false;
    if (search.trim() && !q.prompt.toLowerCase().includes(search.trim().toLowerCase()) && !q.topic.toLowerCase().includes(search.trim().toLowerCase())) return false;
    return true;
  });

  const groups = useMemo(() => {
    const map = new Map<string, Question[]>();
    for (const q of filtered) {
      const list = map.get(q.subject) ?? [];
      list.push(q);
      map.set(q.subject, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  async function handleDelete(id: string) {
    await CbtApi.removeQuestion(id);
    onChange();
  }

  async function handleSaveEdit(id: string, draft: QuestionDraft) {
    await CbtApi.updateQuestion(id, draft);
    setEditingId(null);
    onChange();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="rounded-full border border-ink/10 bg-surface-1 px-3 py-1.5 text-xs text-ink-soft focus:border-signal/40 focus:outline-none"
        >
          <option value="All subjects">All subjects</option>
          {subjectNames.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search questions..."
          className="min-w-[180px] flex-1 rounded-full border border-ink/10 bg-surface-1 px-3.5 py-1.5 text-xs text-ink focus:border-signal/40 focus:outline-none"
        />
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 p-8 text-center">
          <Icon name="exam" className="h-6 w-6 text-ink-faint" />
          <p className="text-sm text-ink-soft">No questions match. Try a different subject or search.</p>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-5">
          {groups.map(([subject, list]) => (
            <div key={subject}>
              <div className="mb-2 flex items-center gap-2">
                <h4 className="font-display text-sm font-semibold text-ink">{subject}</h4>
                <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-faint">
                  {list.length} question{list.length === 1 ? "" : "s"}
                </span>
              </div>
              <ul className="divide-y divide-ink/10 rounded-2xl border border-ink/10">
                {list.map((q) =>
                  editingId === q.id ? (
                    <li key={q.id} className="p-3">
                      <QuestionForm
                        initialValue={q}
                        submitLabel="Save changes"
                        onCancel={() => setEditingId(null)}
                        onSubmit={(draft) => handleSaveEdit(q.id, draft)}
                      />
                    </li>
                  ) : (
                    <li key={q.id} className="flex items-start gap-3.5 p-4">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-signal-soft text-signal-deep">
                        <Icon name="exam" className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-ink">{q.prompt}</p>
                        <p className="mt-1 text-xs text-ink-soft">
                          {q.topic} &middot; {difficultyLabel[q.difficulty]}
                        </p>
                        <p className="mt-1 text-xs text-moss">Correct: {q.options[q.correctIndex]}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(q.id)}
                          className="rounded-full border border-ink/10 bg-surface-1 px-3.5 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-signal/30 hover:text-signal"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(q.id)}
                          className="rounded-full border border-ink/10 bg-surface-1 px-3.5 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-ember/40 hover:text-ember"
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ),
                )}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// --- Step 3: Exam papers (create + inline edit) -------------------------

const boardTone: Record<ExamConfig["board"], string> = {
  WAEC: "bg-signal-soft text-signal-deep",
  JAMB: "bg-ember-soft text-ember",
  Mock: "bg-moss-soft text-moss",
};

function PaperForm({
  subjectNames,
  initialValue,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  subjectNames: string[];
  initialValue?: NewPaperRequest;
  submitLabel: string;
  onSubmit: (payload: NewPaperRequest) => void | Promise<void>;
  onCancel?: () => void;
}) {
  const [title, setTitle] = useState(initialValue?.title ?? "");
  const [subject, setSubject] = useState(initialValue?.subject ?? subjectNames[0] ?? "");
  const [board, setBoard] = useState<ExamConfig["board"]>(initialValue?.board ?? "Mock");
  const [durationMinutes, setDurationMinutes] = useState(initialValue?.durationMinutes ?? 30);
  const [questionCount, setQuestionCount] = useState(initialValue?.questionCount ?? 10);
  const [hasCalculator, setHasCalculator] = useState(initialValue?.hasCalculator ?? false);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = title.trim().length > 0 && subject && durationMinutes > 0 && questionCount > 0 && !submitting;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await onSubmit({ title: title.trim(), subject, board, durationMinutes, questionCount, hasCalculator });
      if (!initialValue) {
        setTitle("");
        setDurationMinutes(30);
        setQuestionCount(10);
        setHasCalculator(false);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-2xl border border-ink/10 bg-surface-1 p-4 sm:grid-cols-[1.4fr_1fr_0.8fr_0.8fr_0.8fr_auto] sm:items-end">
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-ink-soft">Paper title</span>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Mock Physics Paper 1"
          className="w-full rounded-xl border border-ink/10 bg-surface-2 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-ink-soft">Subject</span>
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full rounded-xl border border-ink/10 bg-surface-2 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
        >
          {subjectNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
          <option value="All subjects">All subjects</option>
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-ink-soft">Board</span>
        <select
          value={board}
          onChange={(e) => setBoard(e.target.value as ExamConfig["board"])}
          className="w-full rounded-xl border border-ink/10 bg-surface-2 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
        >
          {examBoards.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-ink-soft">Minutes</span>
        <input
          type="number"
          min={1}
          value={durationMinutes}
          onChange={(e) => setDurationMinutes(Number(e.target.value))}
          className="w-full rounded-xl border border-ink/10 bg-surface-2 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-ink-soft">Questions</span>
        <input
          type="number"
          min={1}
          value={questionCount}
          onChange={(e) => setQuestionCount(Number(e.target.value))}
          className="w-full rounded-xl border border-ink/10 bg-surface-2 px-3.5 py-2.5 text-sm text-ink focus:border-signal/40 focus:outline-none"
        />
      </label>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-white transition-transform hover:-translate-y-0.5 hover:bg-signal-deep disabled:opacity-50 disabled:hover:translate-y-0"
        >
          <Icon name="check" className="h-4 w-4" />
          {submitting ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-xs font-medium text-ink-soft hover:text-ink">
            Cancel
          </button>
        )}
      </div>

      <label className="col-span-full flex w-fit items-center gap-2 text-xs text-ink-soft">
        <input type="checkbox" checked={hasCalculator} onChange={(e) => setHasCalculator(e.target.checked)} className="h-3.5 w-3.5 rounded border-ink/20" />
        Allow on-screen calculator
      </label>
    </form>
  );
}

function ExamPapers({ papers, subjectNames, onChange }: { papers: ExamConfig[]; subjectNames: string[]; onChange: () => void }) {
  const [editingId, setEditingId] = useState<string | null>(null);

  async function handleDelete(id: string) {
    await CbtApi.removePaper(id);
    onChange();
  }

  async function handleSaveEdit(id: string, payload: NewPaperRequest) {
    await CbtApi.updatePaper(id, payload);
    setEditingId(null);
    onChange();
  }

  return (
    <div className="flex flex-col gap-5">
      <PaperForm subjectNames={subjectNames} submitLabel="Add paper" onSubmit={(payload) => CbtApi.addPaper(payload).then(() => onChange())} />

      {papers.length === 0 ? (
        <div className="flex flex-col items-center gap-2 p-8 text-center">
          <Icon name="exam" className="h-6 w-6 text-ink-faint" />
          <p className="text-sm text-ink-soft">No exam papers yet - add one above.</p>
        </div>
      ) : (
        <ul className="divide-y divide-ink/10 rounded-2xl border border-ink/10">
          {papers.map((p) =>
            editingId === p.id ? (
              <li key={p.id} className="p-3">
                <PaperForm
                  subjectNames={subjectNames}
                  initialValue={p}
                  submitLabel="Save changes"
                  onCancel={() => setEditingId(null)}
                  onSubmit={(payload) => handleSaveEdit(p.id, payload)}
                />
              </li>
            ) : (
              <li key={p.id} className="flex items-center gap-3.5 p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-signal-soft text-signal-deep">
                  <Icon name="exam" className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{p.title}</p>
                  <p className="text-xs text-ink-soft">
                    {p.subject} &middot; {p.questionCount} questions &middot; {p.durationMinutes} min
                    {p.hasCalculator ? " · Calculator allowed" : ""}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-wide ${boardTone[p.board]}`}>{p.board}</span>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingId(p.id)}
                    className="rounded-full border border-ink/10 bg-surface-1 px-3.5 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-signal/30 hover:text-signal"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    className="rounded-full border border-ink/10 bg-surface-1 px-3.5 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-ember/40 hover:text-ember"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}
