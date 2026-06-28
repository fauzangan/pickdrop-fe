"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth/store";

// Vehicle (fleet) management requires fleet:manage (Staff + Admin). The parent
// admin/layout.tsx only requires booking:manage, so this nested guard enforces the
// fleet permission and bounces anyone without it (mirrors admin/routes/layout.tsx).
export default function AdminFleetsLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const canManageFleets = user?.permissions.includes("fleet:manage") ?? false;

  useEffect(() => {
    if (hasHydrated && user && !canManageFleets) {
      router.replace("/dashboard");
    }
  }, [hasHydrated, user, canManageFleets, router]);

  if (!hasHydrated || (user && !canManageFleets)) {
    return null;
  }

  return <>{children}</>;
}
