"use client";

import { navItems } from "@/components/navigation/nav-items";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur lg:hidden"
      style={{ paddingBottom: "var(--safe-bottom)" }}
      aria-label="Navigation mobile"
    >
      <div className="mx-auto flex w-full max-w-lg items-stretch justify-around px-1 pt-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[var(--nav-height)] min-w-[4.25rem] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-2 text-[10px] font-medium transition-colors sm:text-xs",
                isActive ? "text-[var(--primary)]" : "text-slate-500",
              )}
            >
              <Icon className="size-5 sm:size-6" aria-hidden />
              <span className="truncate max-w-full px-0.5">
                {item.shortLabel ?? item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
