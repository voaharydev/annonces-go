import { cn } from "@/lib/cn";
import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export default function Input({ className, invalid, ...props }: Props) {
  return (
    <input
      className={cn(
        "w-full min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5",
        "text-base text-[var(--foreground)] placeholder:text-slate-400",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-1",
        "disabled:cursor-not-allowed disabled:bg-[var(--surface-muted)] disabled:text-slate-500",
        invalid && "border-red-400 focus-visible:ring-red-500",
        className,
      )}
      {...props}
    />
  );
}
