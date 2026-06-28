import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
        <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-3.5">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            Pick<span className="text-emerald-600">Drop</span>
          </Link>

          <div className="hidden items-center gap-7 text-sm font-medium text-zinc-600 dark:text-zinc-300 md:flex">
            <Link href="/#pesan" className="transition-colors hover:text-emerald-600">
              Book Tickets
            </Link>
            <Link href="/#cara-pesan" className="transition-colors hover:text-emerald-600">
              How to Book
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden rounded-md px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:text-emerald-600 dark:text-zinc-200 sm:inline-block"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
            >
              Sign up
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-2">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              Pick<span className="text-emerald-600">Drop</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-zinc-600 dark:text-zinc-400">
              Fixed-route transport tickets for Lombok &amp; the Gili Islands — boats &amp;
              shuttles with transparent pricing.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Explore</h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <Link href="/#pesan" className="hover:text-emerald-600">
                  Book Tickets
                </Link>
              </li>
              <li>
                <Link href="/#cara-pesan" className="hover:text-emerald-600">
                  How to Book
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Account</h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <Link href="/login" className="hover:text-emerald-600">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-emerald-600">
                  Sign up
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-zinc-200 py-5 text-center text-sm text-zinc-500 dark:border-zinc-800">
          © {new Date().getFullYear()} PickDrop Service
        </div>
      </footer>
    </div>
  );
}
