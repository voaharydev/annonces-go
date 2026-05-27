"use client";

import AnnouncementCard from "@/components/announcements/AnnouncementCard";
import AnnouncementListSkeleton from "@/components/announcements/AnnouncementListSkeleton";
import AdminShell from "@/components/layout/AdminShell";
import EmptyState from "@/components/ui/EmptyState";
import type { AnnouncementWithBranch } from "@/types/announcement-with-branch";
import { supabase } from "@annonces/shared/lib/supabase/client";
import { useEffect, useState } from "react";

export default function ApprovedPage() {
  const [items, setItems] = useState<AnnouncementWithBranch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadApproved() {
      setLoading(true);
      const { data } = await supabase
        .from("announcements")
        .select("*, branches(name)")
        .eq("status", "approuvé")
        .order("target_sunday", { ascending: false });

      if (!active) return;
      setItems((data ?? []) as AnnouncementWithBranch[]);
      setLoading(false);
    }

    void loadApproved();
    return () => {
      active = false;
    };
  }, []);

  return (
    <AdminShell
      title="Annonces approuvées"
      description="Historique des annonces validées."
    >
      {loading ? (
        <AnnouncementListSkeleton />
      ) : items.length === 0 ? (
        <EmptyState message="Aucune annonce approuvée." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <AnnouncementCard
              key={item.id}
              item={item}
              branchName={item.branches?.name}
            />
          ))}
        </div>
      )}
    </AdminShell>
  );
}
