import { CheckSquare, ClipboardCheck, FileDown, LayoutDashboard, type LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  shortLabel?: string;
  icon: LucideIcon;
};

export const navItems: NavItem[] = [
  { href: "/", label: "Tableau de bord", shortLabel: "Accueil", icon: LayoutDashboard },
  { href: "/review", label: "À valider", icon: ClipboardCheck },
  { href: "/approved", label: "Approuvées", icon: CheckSquare },
  { href: "/export", label: "Exporter", icon: FileDown },
];
