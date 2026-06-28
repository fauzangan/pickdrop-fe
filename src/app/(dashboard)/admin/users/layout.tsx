"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth/store";

// User management is Admin-only. The parent admin/layout.tsx only requires
// booking:manage (Staff + Admin), so Staff passes that gate — this nested guard
// enforces the stricter user:manage permission and bounces everyone else.
export default function AdminUsersLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const canManageUsers = user?.permissions.includes("user:manage") ?? false;

  useEffect(() => {
    if (hasHydrated && user && !canManageUsers) {
      router.replace("/dashboard");
    }
  }, [hasHydrated, user, canManageUsers, router]);

  // Don't flash user-management UI before identity is known, or to a user without access.
  if (!hasHydrated || (user && !canManageUsers)) {
    return null;
  }

  return <>{children}</>;
}
