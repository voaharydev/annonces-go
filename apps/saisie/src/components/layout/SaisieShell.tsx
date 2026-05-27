import AppHeader from "@/components/navigation/AppHeader";
import BottomNav from "@/components/navigation/BottomNav";
import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  children: ReactNode;
  /** Extra bottom padding for fixed form action bar (create page). */
  withFormActions?: boolean;
};

export default function SaisieShell({
  title,
  description,
  children,
  withFormActions = false,
}: Props) {
  const bottomPad = withFormActions
    ? "calc(var(--nav-height) + var(--action-bar-height) + var(--safe-bottom) + 1rem)"
    : "calc(var(--nav-height) + var(--safe-bottom) + 1rem)";

  return (
    <div className="saisie-page-bg min-h-dvh">
      <AppHeader />
      <div
        className="mx-auto w-full px-4 sm:px-6 lg:max-w-2xl lg:px-8"
        style={{ paddingBottom: bottomPad }}
      >
        <main className="space-y-5 py-4 sm:py-6 lg:py-8">
          <header className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              {title}
            </h1>
            {description && (
              <p className="text-sm text-slate-600 sm:text-base">{description}</p>
            )}
          </header>
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
