import { cn } from "@/lib/cn";

type Props = {
  className?: string;
};

export default function Skeleton({ className }: Props) {
  return (
    <div
      className={cn("animate-pulse rounded-lg bg-slate-200/80", className)}
      aria-hidden
    />
  );
}
