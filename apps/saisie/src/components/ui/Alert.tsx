import { cn } from "@/lib/cn";
import { AlertCircle, CheckCircle2, WifiOff } from "lucide-react";
import type { ReactNode } from "react";

type Variant = "success" | "error" | "warning" | "offline";

type Props = {
  variant: Variant;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
};

const styles: Record<Variant, { box: string; icon: typeof CheckCircle2 }> = {
  success: { box: "border-green-200 bg-[var(--success-bg)] text-[var(--success)]", icon: CheckCircle2 },
  error: { box: "border-red-200 bg-[var(--danger-bg)] text-[var(--danger)]", icon: AlertCircle },
  warning: { box: "border-amber-200 bg-[var(--warning-bg)] text-[var(--warning)]", icon: AlertCircle },
  offline: { box: "border-amber-200 bg-[var(--warning-bg)] text-[var(--warning)]", icon: WifiOff },
};

export default function Alert({ variant, title, children, action, className }: Props) {
  const Icon = styles[variant].icon;
  return (
    <div
      role="alert"
      className={cn(
        "flex gap-3 rounded-xl border p-3.5 text-sm",
        styles[variant].box,
        className,
      )}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="font-medium">{title}</p>}
        <div className="text-slate-700">{children}</div>
        {action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  );
}
