"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth/store";

// Driver management requires driver:manage (Staff + Admin). The parent
// admin/layout.tsx requires booking:manage (also Staff + Admin), so in practice
// the same roles pass; this nested guard keeps the permission contract explicit
// (mirrors admin/users/layout.tsx).
export default function AdminDriversLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const canManageDrivers = user?.permissions.includes("driver:manage") ?? false;

  useEffect(() => {
    if (hasHydrated && user && !canManageDrivers) {
      router.replace("/dashboard");
    }
  }, [hasHydrated, user, canManageDrivers, router]);

  if (!hasHydrated || (user && !canManageDrivers)) {
    return null;
  }

  return <>{children}</>;
}
