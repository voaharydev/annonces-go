import { PlusCircle, User, type LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const navItems: NavItem[] = [
  { href: "/create", label: "Créer", icon: PlusCircle },
  { href: "/profile", label: "Profil", icon: User },
];
