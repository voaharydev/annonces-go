import { cn } from "@/lib/cn";

type Props = {
  label: string;
  value: number;
  tone?: "default" | "warning" | "success" | "danger" | "muted";
};

const toneClass: Record<NonNullable<Props["tone"]>, string> = {
  default: "bg-violet-50 text-violet-900",
  warning: "bg-[var(--warning-bg)] text-[var(--warning)]",
  success: "bg-[var(--success-bg)] text-[var(--success)]",
  danger: "bg-[var(--danger-bg)] text-[var(--danger)]",
  muted: "bg-[var(--surface-muted)] text-slate-700",
};

export default function StatTile({ label, value, tone = "default" }: Props) {
  return (
    <div className={cn("rounded-xl p-3 text-center", toneClass[tone])}>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs capitalize">{label}</p>
    </div>
  );
}
