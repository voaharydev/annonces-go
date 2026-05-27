"use client";

import AnnouncementCard from "@/components/announcements/AnnouncementCard";
import AnnouncementListSkeleton from "@/components/announcements/AnnouncementListSkeleton";
import AdminShell from "@/components/layout/AdminShell";
import Alert from "@/components/ui/Alert";
import EmptyState from "@/components/ui/EmptyState";
import type { AnnouncementWithBranch } from "@/types/announcement-with-branch";
import { supabase } from "@annonces/shared/lib/supabase/client";
import { useEffect, useState } from "react";

export default function ReviewPage() {
  const [items, setItems] = useState<AnnouncementWithBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadPending() {
      setLoading(true);
      const { data, error: loadError } = await supabase
        .from("announcements")
        .select("*, branches(name)")
        .eq("status", "soumis")
        .order("created_at", { ascending: false });

      if (!active) return;
      if (loadError) {
        setError(loadError.message);
        setLoading(false);
        return;
      }
      setItems((data ?? []) as AnnouncementWithBranch[]);
      setLoading(false);
    }

    void loadPending();
    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(id: string, status: "approuvé" | "rejeté") {
    setError(null);
    setBusyId(id);
    const { error: updateError } = await supabase
      .from("announcements")
      .update({ status })
      .eq("id", id);
    setBusyId(null);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <AdminShell
      title="À valider"
      description="Annonces soumises en attente de modération."
    >
      {error && (
        <Alert variant="error" title="Erreur">
          {error}
        </Alert>
      )}

      {loading ? (
        <AnnouncementListSkeleton />
      ) : items.length === 0 ? (
        <EmptyState message="Aucune annonce à valider." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <AnnouncementCard
              key={item.id}
              item={item}
              branchName={item.branches?.name}
              showActions
              busyId={busyId}
              onApprove={(id) => void updateStatus(id, "approuvé")}
              onReject={(id) => void updateStatus(id, "rejeté")}
            />
          ))}
        </div>
      )}
    </AdminShell>
  );
}
