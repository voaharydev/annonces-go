"use client";

import AnnouncementCard from "@/components/announcements/AnnouncementCard";
import AnnouncementListSkeleton from "@/components/announcements/AnnouncementListSkeleton";
import AdminShell from "@/components/layout/AdminShell";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Field from "@/components/ui/Field";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import StatTile from "@/components/ui/StatTile";
import type { AnnouncementWithBranch } from "@/types/announcement-with-branch";
import { supabase } from "@annonces/shared/lib/supabase/client";
import type { AnnouncementStatus, Branch } from "@annonces/shared/types/announcements";
import { useEffect, useState } from "react";

const statuses: { value: AnnouncementStatus | ""; label: string }[] = [
  { value: "", label: "Tous les statuts" },
  { value: "soumis", label: "Soumis" },
  { value: "approuvé", label: "Approuvés" },
  { value: "rejeté", label: "Rejetés" },
  { value: "brouillon", label: "Brouillons" },
];

export default function DashboardPage() {
  const [items, setItems] = useState<AnnouncementWithBranch[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [statusFilter, setStatusFilter] = useState<AnnouncementStatus | "">("");
  const [branchFilter, setBranchFilter] = useState("");
  const [sundayFilter, setSundayFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const [statusCounts, setStatusCounts] = useState({
    soumis: 0,
    approuvé: 0,
    rejeté: 0,
    brouillon: 0,
  });

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);

      const { data: branchData } = await supabase
        .from("branches")
        .select("id, name")
        .order("name", { ascending: true });

      if (!active) return;
      setBranches((branchData ?? []) as Branch[]);

      const { data: allStatuses } = await supabase.from("announcements").select("status");
      const rows = allStatuses ?? [];
      setStatusCounts({
        soumis: rows.filter((r) => r.status === "soumis").length,
        approuvé: rows.filter((r) => r.status === "approuvé").length,
        rejeté: rows.filter((r) => r.status === "rejeté").length,
        brouillon: rows.filter((r) => r.status === "brouillon").length,
      });

      let query = supabase
        .from("announcements")
        .select("*, branches(name)")
        .order("created_at", { ascending: false });

      if (statusFilter) query = query.eq("status", statusFilter);
      if (branchFilter) query = query.eq("branch_id", branchFilter);
      if (sundayFilter) query = query.eq("target_sunday", sundayFilter);

      const { data } = await query;
      if (!active) return;
      setItems((data ?? []) as AnnouncementWithBranch[]);
      setLoading(false);
    }

    void loadData();
    return () => {
      active = false;
    };
  }, [statusFilter, branchFilter, sundayFilter]);

  return (
    <AdminShell
      title="Tableau de bord"
      description="Suivi centralisé des annonces par statut, branche et dimanche."
    >
      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatTile label="soumis" value={statusCounts.soumis} tone="warning" />
        <StatTile label="approuvé" value={statusCounts.approuvé} tone="success" />
        <StatTile label="rejeté" value={statusCounts.rejeté} tone="danger" />
        <StatTile label="brouillon" value={statusCounts.brouillon} tone="muted" />
      </section>

      <Card title="Filtres">
        <div className="space-y-4">
          <Field label="Statut" htmlFor="statusFilter">
            <Select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as AnnouncementStatus | "")}
            >
              {statuses.map((s) => (
                <option key={s.value || "all"} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Branche" htmlFor="branchFilter">
            <Select
              id="branchFilter"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
            >
              <option value="">Toutes les branches</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Dimanche bulletin" htmlFor="sundayFilter">
            <Input
              id="sundayFilter"
              type="date"
              value={sundayFilter}
              onChange={(e) => setSundayFilter(e.target.value)}
            />
          </Field>
        </div>
      </Card>

      {loading ? (
        <AnnouncementListSkeleton />
      ) : items.length === 0 ? (
        <EmptyState message="Aucune annonce pour ces filtres." />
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
