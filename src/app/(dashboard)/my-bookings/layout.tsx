"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth/store";

// proxy.ts only checks token presence for /my-bookings. Role-gating is enforced
// here: this area is the customer's own bookings + tracking. We gate on role (not
// a permission) because booking:access is held by every role; operators view
// bookings via /admin/bookings instead. Navigation lives in the sidebar.
export default function MyBookingsLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isCustomer = user?.role === "Customer";

  useEffect(() => {
    if (hasHydrated && user && !isCustomer) {
      router.replace("/dashboard");
    }
  }, [hasHydrated, user, isCustomer, router]);

  // Don't flash customer UI before we know who the user is, or to a non-customer.
  if (!hasHydrated || (user && !isCustomer)) {
    return null;
  }

  return <>{children}</>;
}
