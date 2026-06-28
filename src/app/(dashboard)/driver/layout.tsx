"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth/store";

// proxy.ts only checks token presence for /driver. Role-gating is enforced here:
// the driver area is for the Driver role. We gate on role (not a permission)
// because customers also hold booking:access. Navigation lives in the sidebar.
export default function DriverLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isDriver = user?.role === "Driver";

  useEffect(() => {
    if (hasHydrated && user && !isDriver) {
      router.replace("/dashboard");
    }
  }, [hasHydrated, user, isDriver, router]);

  // Don't flash driver UI before we know who the user is, or to a non-driver.
  if (!hasHydrated || (user && !isDriver)) {
    return null;
  }

  return <>{children}</>;
}
