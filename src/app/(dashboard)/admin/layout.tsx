"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth/store";

// proxy.ts only checks token presence for /admin. Role-gating is enforced here:
// the admin area requires the booking:manage permission (Admin + Staff).
// Navigation lives in the dashboard sidebar.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const canManage = user?.permissions.includes("booking:manage") ?? false;

  useEffect(() => {
    if (hasHydrated && user && !canManage) {
      router.replace("/dashboard");
    }
  }, [hasHydrated, user, canManage, router]);

  // Don't flash admin UI before we know who the user is, or to a user without access.
  if (!hasHydrated || (user && !canManage)) {
    return null;
  }

  return <>{children}</>;
}
