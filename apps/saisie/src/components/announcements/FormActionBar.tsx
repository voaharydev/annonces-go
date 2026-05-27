"use client";

import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { ChevronLeft, ChevronRight, Send } from "lucide-react";

type Props = {
  step: number;
  canGoNext: boolean;
  saving: boolean;
  onBack: () => void;
  onNext: () => void;
  onSubmit: () => void;
};

export default function FormActionBar({
  step,
  canGoNext,
  saving,
  onBack,
  onNext,
  onSubmit,
}: Props) {
  const isFirst = step === 1;
  const isLast = step === 3;

  return (
  <>
    {/* Mobile: fixed above bottom nav */}
    <div
      className={cn(
        "fixed inset-x-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur lg:hidden",
      )}
      style={{
        bottom: "calc(var(--nav-height) + var(--safe-bottom))",
      }}
    >
      <div className="mx-auto flex w-full max-w-lg gap-2 px-4 py-3">
        <Button
          variant="secondary"
          size="lg"
          className="shrink-0"
          onClick={onBack}
          disabled={isFirst}
          aria-label="Étape précédente"
        >
          <ChevronLeft className="size-4" aria-hidden />
          <span className="sr-only sm:not-sr-only sm:inline">Retour</span>
        </Button>
        {isLast ? (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            loading={saving}
            disabled={!canGoNext}
            onClick={onSubmit}
          >
            <Send className="size-4" aria-hidden />
            Soumettre
          </Button>
        ) : (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={!canGoNext}
            onClick={onNext}
          >
            Suivant
            <ChevronRight className="size-4" aria-hidden />
          </Button>
        )}
      </div>
    </div>

    {/* Desktop: sticky in form flow */}
    <div className="sticky bottom-0 z-30 hidden border-t border-[var(--border)] bg-[var(--surface)]/95 py-4 backdrop-blur lg:block">
      <div className="flex items-center justify-between gap-3">
        <Button variant="secondary" size="lg" onClick={onBack} disabled={isFirst}>
          <ChevronLeft className="size-4" aria-hidden />
          Retour
        </Button>
        {isLast ? (
          <Button
            variant="primary"
            size="lg"
            loading={saving}
            disabled={!canGoNext}
            onClick={onSubmit}
          >
            <Send className="size-4" aria-hidden />
            Soumettre
          </Button>
        ) : (
          <Button variant="primary" size="lg" disabled={!canGoNext} onClick={onNext}>
            Suivant
            <ChevronRight className="size-4" aria-hidden />
          </Button>
        )}
      </div>
    </div>
  </>
  );
}
