"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth/store";

// Notification template management requires notification:manage (Admin + Staff).
// The parent admin/layout.tsx requires booking:manage (also Admin + Staff), so the
// same roles pass; this nested guard keeps the permission contract explicit
// (mirrors admin/drivers/layout.tsx).
export default function AdminNotificationTemplatesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const canManage = user?.permissions.includes("notification:manage") ?? false;

  useEffect(() => {
    if (hasHydrated && user && !canManage) {
      router.replace("/dashboard");
    }
  }, [hasHydrated, user, canManage, router]);

  if (!hasHydrated || (user && !canManage)) {
    return null;
  }

  return <>{children}</>;
}
