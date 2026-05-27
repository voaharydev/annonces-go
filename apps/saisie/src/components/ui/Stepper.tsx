"use client";

import { cn } from "@/lib/cn";

export type StepItem = {
  id: number;
  label: string;
};

type Props = {
  steps: StepItem[];
  currentStep: number;
  onStepClick?: (step: number) => void;
  maxReachableStep?: number;
};

export default function Stepper({
  steps,
  currentStep,
  onStepClick,
  maxReachableStep = currentStep,
}: Props) {
  return (
    <nav aria-label="Progression du formulaire">
      <ol className="flex items-center gap-1 sm:gap-2">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isComplete = stepNumber < currentStep;
          const isClickable =
            onStepClick && stepNumber <= maxReachableStep && stepNumber !== currentStep;

          return (
            <li key={step.id} className="flex flex-1 items-center gap-1 sm:gap-2">
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepClick(stepNumber)}
                aria-current={isActive ? "step" : undefined}
                className={cn(
                  "flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-lg p-1 transition-colors sm:flex-row sm:justify-center",
                  isClickable && "hover:bg-slate-100 cursor-pointer",
                  !isClickable && "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                    isActive && "bg-[var(--primary)] text-white",
                    isComplete && "bg-blue-100 text-[var(--primary)]",
                    !isActive && !isComplete && "bg-slate-100 text-slate-500",
                  )}
                >
                  {stepNumber}
                </span>
                <span
                  className={cn(
                    "truncate text-center text-[10px] font-medium sm:text-xs",
                    isActive ? "text-[var(--primary)]" : "text-slate-500",
                  )}
                >
                  {step.label}
                </span>
              </button>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "hidden h-0.5 flex-1 sm:block",
                    stepNumber < currentStep ? "bg-[var(--primary)]" : "bg-slate-200",
                  )}
                  aria-hidden
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
