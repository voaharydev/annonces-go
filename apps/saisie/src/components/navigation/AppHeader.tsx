"use client";

import { navItems } from "@/components/navigation/nav-items";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 hidden border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur lg:block">
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-6 px-6 py-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--primary)]">
            Annonces
          </p>
          <p className="truncate text-lg font-semibold text-slate-900">Saisie annonces</p>
        </div>
        <nav className="flex items-center gap-1" aria-label="Navigation principale">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-blue-50 text-[var(--primary)]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
