import {
  attachmentLabel,
  filenameFromAttachmentUrl,
  isImageAttachmentUrl,
  isPdfAttachmentUrl,
} from "@annonces/shared/lib/utils/attachment";
import { ExternalLink, FileText, Paperclip } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  fileUrl: string;
};

function DocumentLinkCard({
  fileUrl,
  title,
  subtitle,
  icon,
}: {
  fileUrl: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
}) {
  return (
    <a
      href={fileUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-3 flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-sm text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
    >
      <span className="shrink-0">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{title}</span>
        <span className="text-xs text-slate-500">{subtitle}</span>
      </span>
      <ExternalLink className="size-4 shrink-0 text-[var(--primary)]" aria-hidden />
    </a>
  );
}

export default function AnnouncementAttachment({ fileUrl }: Props) {
  const filename = filenameFromAttachmentUrl(fileUrl);
  const label = attachmentLabel(fileUrl);

  if (isImageAttachmentUrl(fileUrl)) {
    return (
      <figure className="mt-3 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]">
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={fileUrl}
            alt={label}
            className="max-h-64 w-full object-contain"
            loading="lazy"
          />
        </a>
        <figcaption className="flex items-center justify-between gap-2 border-t border-[var(--border)] px-3 py-2 text-xs text-slate-600">
          <span className="truncate">{filename}</span>
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--primary)] hover:underline"
          >
            Ouvrir
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </figcaption>
      </figure>
    );
  }

  if (isPdfAttachmentUrl(fileUrl)) {
    return (
      <DocumentLinkCard
        fileUrl={fileUrl}
        title={filename}
        subtitle="Document PDF — ouvrir dans un nouvel onglet"
        icon={<FileText className="size-8 text-red-600" aria-hidden />}
      />
    );
  }

  return (
    <DocumentLinkCard
      fileUrl={fileUrl}
      title={filename}
      subtitle="Télécharger le document"
      icon={<Paperclip className="size-8 text-[var(--primary)]" aria-hidden />}
    />
  );
}
