import AnnouncementAttachment from "@/components/announcements/AnnouncementAttachment";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import { stripHtml } from "@annonces/shared/lib/utils/html";
import type { Announcement } from "@annonces/shared/types/announcements";

type Props = {
  item: Announcement;
  branchName?: string;
  showActions?: boolean;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  busyId?: string | null;
};

function formatEventDate(value: string | null): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function AnnouncementCard({
  item,
  branchName,
  showActions = false,
  onApprove,
  onReject,
  busyId,
}: Props) {
  const isBusy = busyId === item.id;

  return (
    <Card className="!p-4">
      <div className="mb-2 flex items-start justify-between gap-2">
        <h2 className="font-medium text-slate-900">{item.sujet}</h2>
        <Badge status={item.status} />
      </div>

      {item.verset && <p className="text-sm text-slate-500">Verset : {item.verset}</p>}
      <p className="mt-1 text-sm text-slate-600 line-clamp-4 whitespace-pre-wrap">
        {stripHtml(item.corps)}
      </p>

      <dl className="mt-3 space-y-1 text-xs text-slate-500">
        {branchName && (
          <div>
            <dt className="inline font-medium">Branche : </dt>
            <dd className="inline">{branchName}</dd>
          </div>
        )}
        <div>
          <dt className="inline font-medium">Événement : </dt>
          <dd className="inline">{formatEventDate(item.event_date)}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Lieu : </dt>
          <dd className="inline">{item.location ?? "—"}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Dimanche bulletin : </dt>
          <dd className="inline">{item.target_sunday}</dd>
        </div>
      </dl>

      {item.file_url && <AnnouncementAttachment fileUrl={item.file_url} />}

      {showActions && onApprove && onReject && (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Button
            variant="success"
            size="lg"
            fullWidth
            className="sm:flex-1"
            loading={isBusy}
            disabled={isBusy}
            onClick={() => onApprove(item.id)}
          >
            Approuver
          </Button>
          <Button
            variant="danger"
            size="lg"
            fullWidth
            className="sm:flex-1"
            disabled={isBusy}
            onClick={() => onReject(item.id)}
          >
            Rejeter
          </Button>
        </div>
      )}
    </Card>
  );
}
