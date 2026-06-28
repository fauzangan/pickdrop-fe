"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth/store";

// Route management requires route:manage (Staff + Admin). The parent admin/layout.tsx
// only requires booking:manage, so this nested guard enforces the route permission
// and bounces anyone without it (mirrors admin/drivers/layout.tsx).
export default function AdminRoutesLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const canManageRoutes = user?.permissions.includes("route:manage") ?? false;

  useEffect(() => {
    if (hasHydrated && user && !canManageRoutes) {
      router.replace("/dashboard");
    }
  }, [hasHydrated, user, canManageRoutes, router]);

  if (!hasHydrated || (user && !canManageRoutes)) {
    return null;
  }

  return <>{children}</>;
}
