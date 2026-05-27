import { cn } from "@/lib/cn";
import type { AnnouncementStatus } from "@annonces/shared/types/announcements";

const statusLabel: Record<AnnouncementStatus, string> = {
  brouillon: "Brouillon",
  soumis: "Soumis",
  approuvé: "Approuvé",
  rejeté: "Rejeté",
};

const statusClass: Record<AnnouncementStatus, string> = {
  brouillon: "bg-slate-100 text-slate-700",
  soumis: "bg-amber-100 text-amber-800",
  approuvé: "bg-green-100 text-green-800",
  rejeté: "bg-red-100 text-red-800",
};

export default function Badge({ status }: { status: AnnouncementStatus }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium",
        statusClass[status],
      )}
    >
      {statusLabel[status]}
    </span>
  );
}
