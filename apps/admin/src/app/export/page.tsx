"use client";

import ExportAttachmentBlock from "@/components/export/ExportAttachmentBlock";
import ExportMarkdownPanel from "@/components/export/ExportMarkdownPanel";
import AdminShell from "@/components/layout/AdminShell";
import Alert from "@/components/ui/Alert";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Field from "@/components/ui/Field";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import { supabase } from "@annonces/shared/lib/supabase/client";
import {
  announcementsWithAttachments,
  toBulletinMarkdown,
} from "@annonces/shared/lib/utils/export-format";
import type { AnnouncementWithBranch } from "@/types/announcement-with-branch";
import { useEffect, useMemo, useState } from "react";

export default function ExportPage() {
  const [targetSunday, setTargetSunday] = useState("");
  const [items, setItems] = useState<AnnouncementWithBranch[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!targetSunday) return;

    let active = true;

    async function loadForSunday() {
      setLoading(true);
      const { data } = await supabase
        .from("announcements")
        .select("*, branches(name)")
        .eq("status", "approuvé")
        .eq("target_sunday", targetSunday)
        .order("sujet", { ascending: true });

      if (!active) return;
      setItems((data ?? []) as AnnouncementWithBranch[]);
      setLoading(false);
    }

    void loadForSunday();
    return () => {
      active = false;
    };
  }, [targetSunday]);

  const bulletin = useMemo(() => toBulletinMarkdown(items), [items]);
  const withAttachments = useMemo(() => announcementsWithAttachments(items), [items]);

  async function copyBulletin() {
    await navigator.clipboard.writeText(bulletin);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <AdminShell
      title="Exporter"
      description="Filtrez par dimanche bulletin, prévisualisez le Markdown et les pièces jointes."
    >
      <Card title="Sélection du dimanche">
        <Field label="Dimanche ciblé" htmlFor="targetSunday">
          <Input
            id="targetSunday"
            type="date"
            value={targetSunday}
            onChange={(e) => {
              setTargetSunday(e.target.value);
              setItems([]);
            }}
          />
        </Field>
        {loading && (
          <div className="mt-3 space-y-2" aria-busy="true">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-24 w-full" />
          </div>
        )}
        {targetSunday && !loading && items.length === 0 && (
          <div className="mt-4">
            <EmptyState message="Aucune annonce approuvée pour ce dimanche." />
          </div>
        )}
      </Card>

      {copied && (
        <Alert variant="success" title="Copié">
          Le texte a été copié dans le presse-papiers.
        </Alert>
      )}

      {targetSunday && !loading && items.length > 0 && (
        <>
          {withAttachments.length > 0 && (
            <Card
              title="Pièces jointes"
              description={`${withAttachments.length} fichier${withAttachments.length > 1 ? "s" : ""} pour ce dimanche — images et documents à télécharger.`}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                {withAttachments.map((item) => (
                  <ExportAttachmentBlock
                    key={item.id}
                    sujet={item.sujet}
                    fileUrl={item.file_url!}
                  />
                ))}
              </div>
            </Card>
          )}

          <ExportMarkdownPanel
            title="Bulletin Markdown"
            description={`${items.length} annonce${items.length > 1 ? "s" : ""} approuvée${items.length > 1 ? "s" : ""} — aperçu rendu avec branche, images et liens.`}
            markdown={bulletin}
            copied={copied}
            onCopy={() => void copyBulletin()}
          />
        </>
      )}
    </AdminShell>
  );
}
