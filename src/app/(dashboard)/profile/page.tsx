"use client";

import { useAuthStore } from "@/lib/auth/store";
import { ProfileForm } from "@/components/profile/profile-form";
import { ChangePasswordForm } from "@/components/profile/change-password-form";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">{title}</h2>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1 text-sm">
      <span className="text-zinc-500">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  // The dashboard layout rehydrates identity from /me when the store is empty.
  if (!hasHydrated || !user) {
    return <p className="text-sm text-zinc-500">Loading profile…</p>;
  }

  return (
    <section className="mx-auto w-full max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Profile</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manage your account information and password.
        </p>
      </div>

      <Card title="Account Information">
        <Row label="Email" value={user.email} />
        <Row label="Role" value={user.role} />
        <Row label="Status" value={user.status} />
      </Card>

      <Card title="Edit Profile">
        <ProfileForm user={user} />
      </Card>

      <Card title="Change Password">
        <ChangePasswordForm />
      </Card>
    </section>
  );
}
