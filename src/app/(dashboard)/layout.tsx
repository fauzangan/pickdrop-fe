"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/auth/store";
import { fetchMe } from "@/lib/api/auth";
import { getAccessToken } from "@/lib/auth/cookies";
import { LogoutButton } from "@/components/auth/logout-button";
import { Sidebar } from "@/components/layout/sidebar";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useSidebarStore } from "@/lib/ui/sidebar-store";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const setUser = useAuthStore((state) => state.setUser);
  const toggleSidebar = useSidebarStore((state) => state.toggle);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Route protection itself is handled by proxy.ts (cookie check). Here we only
  // rehydrate the UI identity from the backend when the store is empty but a token
  // exists — e.g. localStorage was cleared while the cookie session survived.
  const shouldFetchMe =
    hasHydrated &&
    !user &&
    typeof window !== "undefined" &&
    Boolean(getAccessToken());

  const { data } = useQuery({
    queryKey: ["me"],
    queryFn: fetchMe,
    enabled: shouldFetchMe,
    retry: false,
  });

  useEffect(() => {
    if (data) setUser(data);
  }, [data, setUser]);

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar — collapsible to an icon rail, pinned to the viewport */}
      <Sidebar className="sticky top-0 hidden h-screen md:flex" collapsible />

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <Sidebar
            className="absolute inset-y-0 left-0 shadow-xl"
            onNavigate={() => setMobileOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:px-6">
          <div className="flex items-center gap-3">
            {/* Desktop: minimize/expand the sidebar */}
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Collapse or expand menu"
              title="Collapse / expand menu"
              className="hidden h-9 w-9 items-center justify-center rounded-md border border-zinc-300 text-zinc-600 hover:bg-zinc-100 md:inline-flex dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <MenuIcon />
            </button>
            {/* Mobile: open the sidebar drawer */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-300 text-zinc-600 hover:bg-zinc-100 md:hidden dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <MenuIcon />
            </button>
            <Link
              href="/dashboard"
              className="text-lg font-semibold tracking-tight md:hidden"
            >
              Pick<span className="text-emerald-600">Drop</span>
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="flex items-center gap-3 border-l border-zinc-200 pl-3 dark:border-zinc-800">
              {user && (
                <Link
                  href="/profile"
                  className="hidden rounded-md px-2 py-1 text-right transition-colors hover:bg-zinc-100 sm:block dark:hover:bg-zinc-800"
                  title="Profile"
                >
                  <p className="text-sm font-medium leading-tight">{user.name}</p>
                  <p className="text-xs text-zinc-500">{user.role}</p>
                </Link>
              )}
              <LogoutButton />
            </div>
          </div>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}
