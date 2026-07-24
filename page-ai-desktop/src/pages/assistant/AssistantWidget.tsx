import { useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/dashboard/icons";
import { AiApi } from "@/services/ai.api";

type ActionId = "explain" | "simplify" | "summarize" | "quiz" | "memory";

const actions: { id: ActionId; label: string; icon: IconName }[] = [
  { id: "explain", label: "Explain", icon: "tutor" },
  { id: "simplify", label: "Simplify", icon: "sparkle" },
  { id: "summarize", label: "Summarize", icon: "book" },
  { id: "quiz", label: "Quiz Me", icon: "target" },
  { id: "memory", label: "Memory Trick", icon: "lightbulb" },
];

// A small, deliberate minimum so results don't feel like they were already
// sitting there waiting - see BATCH_3_SUMMARY.md for why this isn't just
// mockResponse's usual (zero) latency.
function minDelay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function AssistantWidget() {
  const [clipboardText, setClipboardText] = useState("");
  const [activeAction, setActiveAction] = useState<ActionId | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [quizOptions, setQuizOptions] = useState<string[] | null>(null);
  const [quizCorrectIndex, setQuizCorrectIndex] = useState<number | null>(null);
  const [quizChosen, setQuizChosen] = useState<number | null>(null);

  async function refreshClipboard() {
    const text = (await window.electronAPI?.clipboard.readText()) ?? "";
    setClipboardText(text);
    setResult(null);
    setQuizOptions(null);
    setQuizChosen(null);
    setActiveAction(null);
  }

  useEffect(() => {
    refreshClipboard();
    const unsubscribe = window.electronAPI?.assistant.onShown(refreshClipboard);
    return () => unsubscribe?.();
  }, []);

  async function runAction(id: ActionId) {
    if (!clipboardText.trim()) return;
    setActiveAction(id);
    setResult(null);
    setQuizOptions(null);
    setQuizChosen(null);

    if (id === "quiz") {
      const [quiz] = await Promise.all([AiApi.quizMe(clipboardText), minDelay(450)]);
      setResult(quiz.question);
      setQuizOptions(quiz.options);
      setQuizCorrectIndex(quiz.correctIndex);
      return;
    }

    if (id === "memory") {
      const [{ mnemonic }] = await Promise.all([
        AiApi.generateMnemonic(clipboardText.slice(0, 60), "General"),
        minDelay(450),
      ]);
      setResult(mnemonic);
      return;
    }

    const call =
      id === "explain" ? AiApi.explain : id === "simplify" ? AiApi.simplify : AiApi.summarize;
    const [{ result: text }] = await Promise.all([call(clipboardText), minDelay(450)]);
    setResult(text);
  }

  function close() {
    window.electronAPI?.assistant.hide();
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink/95 text-white shadow-2xl backdrop-blur-xl">
      <div
        className="flex shrink-0 items-center justify-between px-4 py-3"
        style={{ WebkitAppRegion: "drag" } as React.CSSProperties}
      >
        <div className="flex items-center gap-2">
          <Icon name="lumo" className="h-4 w-4 text-signal" />
          <span className="font-display text-sm font-semibold">Page.AI Assistant</span>
        </div>
        <button
          onClick={close}
          style={{ WebkitAppRegion: "no-drag" } as React.CSSProperties}
          className="flex h-6 w-6 items-center justify-center rounded-full text-white/50 hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >
          <Icon name="close" className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="font-mono text-[10px] uppercase tracking-wide text-white/40">
            From your clipboard
          </p>
          <p className="mt-1 line-clamp-3 text-sm text-white/80">
            {clipboardText.trim() ? clipboardText : "Copy some text, then press the shortcut again."}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {actions.map((a) => (
            <button
              key={a.id}
              onClick={() => runAction(a.id)}
              disabled={!clipboardText.trim() || activeAction !== null}
              className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                activeAction === a.id
                  ? "border-signal bg-signal/20 text-signal"
                  : "border-white/10 bg-white/5 text-white/80 hover:border-white/20 hover:bg-white/10"
              }`}
            >
              <Icon
                name={a.icon}
                className={`h-4 w-4 ${activeAction === a.id ? "animate-pulse" : ""}`}
              />
              {a.label}
            </button>
          ))}
        </div>

        {activeAction && result === null && (
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white/60">
            <Icon name="sparkle" className="h-4 w-4 animate-pulse text-signal" />
            Thinking...
          </div>
        )}

        {result !== null && (
          <div className="animate-pop-in rounded-xl border border-signal/25 bg-signal/10 p-4">
            <p className="text-sm leading-relaxed text-white/90">{result}</p>

            {quizOptions && (
              <div className="mt-3 flex flex-col gap-1.5">
                {quizOptions.map((opt, i) => (
                  <button
                    key={opt}
                    onClick={() => setQuizChosen(i)}
                    className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      quizChosen === null
                        ? "border-white/10 bg-white/5 text-white/80 hover:border-white/20"
                        : i === quizCorrectIndex
                          ? "border-moss/40 bg-moss/20 text-moss"
                          : i === quizChosen
                            ? "border-ember/40 bg-ember/20 text-ember"
                            : "border-white/10 bg-white/5 text-white/40"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
