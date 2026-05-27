import AnnouncementAttachment from "@/components/announcements/AnnouncementAttachment";
import { filenameFromAttachmentUrl } from "@annonces/shared/lib/utils/attachment";
import { Download } from "lucide-react";

type Props = {
  sujet: string;
  fileUrl: string;
};

export default function ExportAttachmentBlock({ sujet, fileUrl }: Props) {
  const filename = filenameFromAttachmentUrl(fileUrl);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
      <p className="mb-2 truncate text-sm font-medium text-slate-800">{sujet}</p>
      <AnnouncementAttachment fileUrl={fileUrl} />
      <a
        href={fileUrl}
        download={filename}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm font-medium text-[var(--primary)] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
      >
        <Download className="size-4" aria-hidden />
        Télécharger
      </a>
    </div>
  );
}
