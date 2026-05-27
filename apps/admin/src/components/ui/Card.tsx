import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  title?: string;
  description?: string;
};

export default function Card({ children, className, title, description }: Props) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 shadow-[var(--shadow-sm)]",
        className,
      )}
    >
      {(title || description) && (
        <header className="mb-4 space-y-1">
          {title && <h2 className="text-base font-semibold text-slate-900">{title}</h2>}
          {description && <p className="text-sm text-slate-600">{description}</p>}
        </header>
      )}
      {children}
    </section>
  );
}
