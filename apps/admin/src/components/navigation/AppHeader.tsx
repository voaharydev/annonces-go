"use client";

import { navItems } from "@/components/navigation/nav-items";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 hidden border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur lg:block">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-6 py-3">
        <div className="min-w-0 shrink-0">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--primary)]">
            Super admin
          </p>
          <p className="truncate text-lg font-semibold text-slate-900">Modération annonces</p>
        </div>
        <nav className="flex flex-wrap items-center justify-end gap-1" aria-label="Navigation principale">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-violet-50 text-[var(--primary)]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                <span className="hidden xl:inline">{item.label}</span>
                <span className="xl:hidden">{item.shortLabel ?? item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
