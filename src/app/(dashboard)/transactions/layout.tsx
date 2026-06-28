"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth/store";

// proxy.ts only checks token presence for /transactions. Role-gating is enforced
// here: transaction history is the customer's own payments. We gate on role (not a
// permission) because booking:access is held by every role; an operator-wide view
// is a separate milestone.
export default function TransactionsLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isCustomer = user?.role === "Customer";

  useEffect(() => {
    if (hasHydrated && user && !isCustomer) {
      router.replace("/dashboard");
    }
  }, [hasHydrated, user, isCustomer, router]);

  if (!hasHydrated || (user && !isCustomer)) {
    return null;
  }

  return <>{children}</>;
}
