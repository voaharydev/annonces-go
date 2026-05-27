import { cn } from "@/lib/cn";
import type { TextareaHTMLAttributes } from "react";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
};

export default function Textarea({ className, invalid, ...props }: Props) {
  return (
    <textarea
      className={cn(
        "w-full min-h-[8rem] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3",
        "text-base text-[var(--foreground)] placeholder:text-slate-400 resize-y",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-1",
        "disabled:cursor-not-allowed disabled:bg-[var(--surface-muted)]",
        invalid && "border-red-400 focus-visible:ring-red-500",
        className,
      )}
      {...props}
    />
  );
}
