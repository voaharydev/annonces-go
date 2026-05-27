import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

type Props = {
  label: string;
  htmlFor?: string;
  hint?: string;
  counter?: string;
  error?: string;
  children: ReactNode;
  className?: string;
};

export default function Field({
  label,
  htmlFor,
  hint,
  counter,
  error,
  children,
  className,
}: Props) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-sm font-medium text-slate-800">
          {label}
        </label>
        {counter && <span className="text-xs text-slate-500 tabular-nums">{counter}</span>}
      </div>
      {children}
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && <p className="text-xs text-red-600" role="alert">{error}</p>}
    </div>
  );
}
