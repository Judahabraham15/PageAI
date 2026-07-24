import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/dashboard/icons";
import { ResourceApi } from "@/services/resource.api";
import type { Resource } from "@/types";

export default function PdfViewerModal({ resource, onClose }: { resource: Resource; onClose: () => void }) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    ResourceApi.markResourceOpened(resource.id).catch(() => {
      // best-effort - not tracking a "last read" doesn't block viewing it
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource.id]);

  const canPreview = Boolean(resource.fileDataUrl);

  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col bg-ink/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="flex min-h-0 flex-1 flex-col bg-surface-1 sm:m-6 sm:rounded-2xl sm:shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-ink/10 px-5 py-3.5 sm:rounded-t-2xl">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{resource.title}</p>
            <p className="text-xs text-ink-soft">
              {resource.subject} &middot; {resource.size}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {canPreview && (
              <a
                href={resource.fileDataUrl}
                download={resource.title}
                className="flex h-8 w-8 items-center justify-center rounded-full text-ink-faint transition-colors hover:bg-ink/5 hover:text-ink-soft"
                aria-label="Download"
              >
                <Icon name="download" className="h-4 w-4" />
              </a>
            )}
            <button
              onClick={onClose}
              aria-label="Close"
              className="flex h-8 w-8 items-center justify-center rounded-full text-ink-faint transition-colors hover:bg-ink/5 hover:text-ink-soft"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 bg-surface-2 sm:rounded-b-2xl">
          {canPreview ? (
            <iframe title={resource.title} src={resource.fileDataUrl} className="h-full w-full border-0 sm:rounded-b-2xl" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-10 text-center">
              <Icon name="pdf" className="h-7 w-7 text-ink-faint" />
              <p className="text-sm text-ink-soft">No preview available for this resource.</p>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
