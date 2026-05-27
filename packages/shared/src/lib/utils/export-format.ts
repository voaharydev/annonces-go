import type { Announcement } from "../../types/announcements";
import {
  filenameFromAttachmentUrl,
  isImageAttachmentUrl,
} from "./attachment";
import { stripHtml } from "./html";

/** Annonce avec nom de branche pour l'export (jointure Supabase ou champ explicite). */
export type ExportableAnnouncement = Announcement & {
  branchName?: string | null;
  branches?: { name: string } | null;
};

function resolveBranchName(item: ExportableAnnouncement): string {
  return item.branchName ?? item.branches?.name ?? "—";
}

function formatEventDate(value: string | null): string {
  if (!value) return "Date/heure non précisée";
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function attachmentMarkdownLines(fileUrl: string | null): string[] {
  if (!fileUrl) return [];
  const name = filenameFromAttachmentUrl(fileUrl);
  if (isImageAttachmentUrl(fileUrl)) {
    return [`  - Image: ![${name}](${fileUrl})`, `  - Lien image: ${fileUrl}`];
  }
  return [`  - Fichier: [${name}](${fileUrl})`];
}

export function toBulletinMarkdown(announcements: ExportableAnnouncement[]): string {
  if (announcements.length === 0) {
    return "Aucune annonce approuvée pour ce dimanche.";
  }

  return announcements
    .map((item) => {
      const lines = [
        `- **${item.sujet}**`,
        `  - Branche: ${resolveBranchName(item)}`,
        ...(item.verset ? [`  - Verset: ${item.verset}`] : []),
        `  - ${stripHtml(item.corps)}`,
        `  - Date/Heure: ${formatEventDate(item.event_date)}`,
        `  - Lieu: ${item.location ?? "Non précisé"}`,
        ...attachmentMarkdownLines(item.file_url),
      ];

      return lines.join("\n");
    })
    .join("\n\n");
}

export function announcementsWithAttachments(
  announcements: ExportableAnnouncement[],
): ExportableAnnouncement[] {
  return announcements.filter((a) => Boolean(a.file_url));
}
