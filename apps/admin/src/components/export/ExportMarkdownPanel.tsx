"use client";

import MarkdownPreview from "@/components/export/MarkdownPreview";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { Copy, Eye, FileCode2 } from "lucide-react";
import { useState } from "react";

type ViewMode = "preview" | "source";

type Props = {
  title: string;
  description?: string;
  markdown: string;
  copied: boolean;
  onCopy: () => void;
};

export default function ExportMarkdownPanel({
  title,
  description,
  markdown,
  copied,
  onCopy,
}: Props) {
  const [view, setView] = useState<ViewMode>("preview");

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 shadow-[var(--shadow-sm)]">
      <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          {description && <p className="text-sm text-slate-600">{description}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-0.5"
            role="tablist"
            aria-label="Mode d'affichage"
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === "preview"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                view === "preview"
                  ? "bg-[var(--surface)] text-[var(--primary)] shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              )}
              onClick={() => setView("preview")}
            >
              <Eye className="size-3.5" aria-hidden />
              Aperçu
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "source"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                view === "source"
                  ? "bg-[var(--surface)] text-[var(--primary)] shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              )}
              onClick={() => setView("source")}
            >
              <FileCode2 className="size-3.5" aria-hidden />
              Markdown
            </button>
          </div>
          <Button variant="secondary" size="sm" onClick={onCopy}>
            <Copy className="size-4" aria-hidden />
            {copied ? "Copié" : "Copier"}
          </Button>
        </div>
      </header>

      <div
        className="max-h-[32rem] overflow-auto rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4"
        role="tabpanel"
      >
        {view === "preview" ? (
          <MarkdownPreview content={markdown} />
        ) : (
          <pre className="whitespace-pre-wrap font-mono text-xs text-slate-800">{markdown}</pre>
        )}
      </div>
    </section>
  );
}
