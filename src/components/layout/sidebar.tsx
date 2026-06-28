"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode } from "react";
import { useAuthStore } from "@/lib/auth/store";
import { useSidebarStore } from "@/lib/ui/sidebar-store";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
  exact?: boolean;
  permission?: string; // when set, item is shown only if the user has it
  role?: string; // when set, item is shown only for this role
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: <HomeIcon />, exact: true },
  {
    href: "/booking",
    label: "Book a Trip",
    icon: <CarIcon />,
    role: "Customer",
  },
  {
    href: "/my-bookings",
    label: "My Bookings",
    icon: <TicketIcon />,
    role: "Customer",
  },
  {
    href: "/transactions",
    label: "Transactions",
    icon: <ReceiptIcon />,
    role: "Customer",
  },
  {
    href: "/driver/jobs",
    label: "Tugas Saya",
    icon: <RouteIcon />,
    role: "Driver",
  },
  {
    href: "/admin/bookings",
    label: "Booking Management",
    icon: <ClipboardIcon />,
    permission: "booking:manage",
  },
  {
    href: "/admin/routes",
    label: "Route Management",
    icon: <MapPinIcon />,
    permission: "route:manage",
  },
  {
    href: "/admin/fleets",
    label: "Vehicle Management",
    icon: <BusIcon />,
    permission: "fleet:manage",
  },
  {
    href: "/admin/drivers",
    label: "Driver Management",
    icon: <SteeringWheelIcon />,
    permission: "driver:manage",
  },
  {
    href: "/admin/users",
    label: "User Management",
    icon: <UsersIcon />,
    permission: "user:manage",
  },
  {
    href: "/admin/roles",
    label: "Role Management",
    icon: <ShieldIcon />,
    permission: "user:manage",
  },
  {
    href: "/admin/notification-templates",
    label: "Template Notifikasi",
    icon: <BellIcon />,
    permission: "notification:manage",
  },
];

// Self-service account page — pinned to the sidebar footer, shown to every role.
const PROFILE_ITEM: NavItem = {
  href: "/profile",
  label: "Profile",
  icon: <UserIcon />,
};

export function Sidebar({
  className = "",
  onNavigate,
  collapsible = false,
}: {
  className?: string;
  onNavigate?: () => void;
  collapsible?: boolean; // desktop sidebar can minimize to icons; mobile drawer stays expanded
}) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  // Collapse state is shared with the header toggle (and persisted) via the store.
  const collapsed = useSidebarStore((state) => state.collapsed);

  const isCollapsed = collapsible && collapsed;

  const items = NAV_ITEMS.filter((item) => {
    if (item.permission && !(user?.permissions.includes(item.permission) ?? false)) return false;
    if (item.role && user?.role !== item.role) return false;
    return true;
  });

  const renderItem = (item: NavItem) => {
    const active = item.exact
      ? pathname === item.href
      : pathname.startsWith(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        title={isCollapsed ? item.label : undefined}
        className={`flex items-center rounded-md border-l-4 px-3 py-2 text-sm transition-colors ${
          isCollapsed ? "justify-center" : "gap-3"
        } ${
          active
            ? "border-emerald-600 bg-emerald-50 font-semibold text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-400"
            : "border-transparent font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/60"
        }`}
      >
        <span className="shrink-0">{item.icon}</span>
        {!isCollapsed && item.label}
      </Link>
    );
  };

  return (
    <aside
      className={`flex ${isCollapsed ? "w-16" : "w-60"} shrink-0 flex-col border-r border-zinc-200 bg-white transition-[width] duration-200 ease-in-out dark:border-zinc-800 dark:bg-zinc-950 ${className}`}
    >
      <div
        className={`flex h-16 items-center border-b border-zinc-200 dark:border-zinc-800 ${
          isCollapsed ? "justify-center px-0" : "px-6"
        }`}
      >
        <Link
          href="/dashboard"
          onClick={onNavigate}
          aria-label="PickDrop"
          className="text-lg font-semibold tracking-tight"
        >
          {isCollapsed ? (
            <span className="text-emerald-600">P</span>
          ) : (
            <>
              Pick<span className="text-emerald-600">Drop</span>
            </>
          )}
        </Link>
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">{items.map(renderItem)}</nav>

      {/* Footer: self-service profile, pinned to the bottom (Stitch sidebar). */}
      <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
        {renderItem(PROFILE_ITEM)}
      </div>
    </aside>
  );
}

function HomeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 9.5 12 3l9 6.5" />
      <path d="M5 10v10h14V10" />
    </svg>
  );
}

function SteeringWheelIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M3.5 11h6.2M14.3 11h6.2M12 14.5v6" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3 5 6v5c0 4.5 3 8 7 9 4-1 7-4.5 7-9V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function CarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 13l1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13" />
      <path d="M3 13h18v4a1 1 0 0 1-1 1h-1a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H4a1 1 0 0 1-1-1z" />
      <path d="M7 16h.01M17 16h.01" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
    </svg>
  );
}

function TicketIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1-2 2H5a2 2 0 0 1-2-2 2 2 0 0 0 0-4Z" />
      <path d="M9 7v2M9 13v4" />
    </svg>
  );
}

function ReceiptIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 3v18l2-1.5L9 21l2-1.5L13 21l2-1.5L17 21l2-1.5V3l-2 1.5L15 3l-2 1.5L11 3 9 4.5 7 3 5 4.5Z" />
      <path d="M9 8h6M9 12h6" />
    </svg>
  );
}

function RouteIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="6" cy="19" r="3" />
      <circle cx="18" cy="5" r="3" />
      <path d="M9 19h5a4 4 0 0 0 0-8H9a4 4 0 0 1 0-8h5" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function ClipboardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="8" y="3" width="8" height="4" rx="1" />
      <path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2" />
      <path d="M9 12h6M9 16h4" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10Z" />
      <circle cx="12" cy="11" r="2.5" />
    </svg>
  );
}

function BusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z" />
      <path d="M4 12h16" />
      <path d="M8 18v2M16 18v2" />
      <path d="M8 15h.01M16 15h.01" />
    </svg>
  );
}

