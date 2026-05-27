import { cn } from "@/lib/cn";
import type { SelectHTMLAttributes } from "react";

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  invalid?: boolean;
};

export default function Select({ className, invalid, children, ...props }: Props) {
  return (
    <select
      className={cn(
        "w-full min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5",
        "text-base text-[var(--foreground)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-1",
        "disabled:cursor-not-allowed disabled:bg-[var(--surface-muted)] disabled:text-slate-500",
        invalid && "border-red-400 focus-visible:ring-red-500",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
