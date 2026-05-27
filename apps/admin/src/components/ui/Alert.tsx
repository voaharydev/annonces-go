import { cn } from "@/lib/cn";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";

type Variant = "success" | "error" | "info";

type Props = {
  variant: Variant;
  title?: string;
  children: ReactNode;
  className?: string;
};

const styles: Record<Variant, { box: string; icon: typeof CheckCircle2 }> = {
  success: { box: "border-green-200 bg-[var(--success-bg)] text-[var(--success)]", icon: CheckCircle2 },
  error: { box: "border-red-200 bg-[var(--danger-bg)] text-[var(--danger)]", icon: AlertCircle },
  info: { box: "border-violet-200 bg-violet-50 text-violet-800", icon: AlertCircle },
};

export default function Alert({ variant, title, children, className }: Props) {
  const Icon = styles[variant].icon;
  return (
    <div
      role="alert"
      className={cn("flex gap-3 rounded-xl border p-3.5 text-sm", styles[variant].box, className)}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="font-medium">{title}</p>}
        <div className="text-slate-700">{children}</div>
      </div>
    </div>
  );
}
