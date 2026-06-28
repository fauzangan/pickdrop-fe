import Image from "next/image";
import Link from "next/link";
import { HeroSearchForm } from "@/components/public/hero-search-form";
import { FeaturedRoutes } from "@/components/public/featured-routes";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/lombok/gili-trawangan.jpg"
            alt="The clear waters of the Gili Islands, Lombok"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-950/85 via-zinc-900/65 to-emerald-900/45" />
        </div>

        <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-16 sm:py-24 lg:grid-cols-2 lg:items-center">
          <div className="text-white">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-emerald-100 ring-1 ring-white/20 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Lombok &amp; Gili travel transport
            </span>
            <h1 className="mt-5 max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Explore Lombok &amp; the Gilis, hassle-free
            </h1>
            <p className="mt-5 max-w-lg text-lg text-zinc-200">
              Book fixed-route boat &amp; shuttle tickets with transparent pricing. Pick your route,
              departure date, and number of passengers — then track your trip.
            </p>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-100">
              {["Fixed routes & schedules", "Transparent per-passenger pricing", "Secure payments"].map(
                (t) => (
                  <li key={t} className="flex items-center gap-2">
                    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 text-emerald-400" aria-hidden="true">
                      <path d="m5 10 3.5 3.5L15 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {t}
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Booking search form */}
          <div className="lg:pl-6">
            <HeroSearchForm />
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUE_PROPS.map((v) => (
            <div
              key={v.title}
              className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm ring-1 ring-black/[0.02] dark:border-zinc-800 dark:bg-zinc-950 dark:ring-white/[0.02]"
            >
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                {v.icon}
              </div>
              <h3 className="mt-4 text-base font-semibold tracking-tight">{v.title}</h3>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured routes */}
      <FeaturedRoutes />

      {/* How it works */}
      <section id="cara-pesan" className="scroll-mt-20 border-y border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20">
          <div className="mb-10 text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-600 dark:text-emerald-400">
              How to book
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">A ticket in 3 steps</h2>
          </div>
          <ol className="grid gap-6 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative rounded-2xl bg-white p-6 shadow-sm dark:bg-zinc-950">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-base font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA band */}
      <section className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-700 px-6 py-12 text-center text-white sm:px-12">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Ready to go?</h2>
          <p className="mx-auto mt-2 max-w-md text-emerald-50">
            Create a free account and book your trip across Lombok &amp; the Gilis today.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="rounded-lg bg-white px-6 py-3 text-base font-semibold text-emerald-700 shadow-sm transition-colors hover:bg-emerald-50"
            >
              Sign up free
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-white/40 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-white/10"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

const VALUE_PROPS = [
  {
    title: "Fixed-route tickets",
    body: "Origin–destination routes are predefined, complete with vehicle and schedule.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="M4 9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1-2 2H6a2 2 0 0 1-2-2 2 2 0 0 0 0-4Z" stroke="currentColor" strokeWidth="1.8" />
        <path d="M13 7v2m0 2v2m0 2v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="0.5 3" />
      </svg>
    ),
  },
  {
    title: "Transparent pricing",
    body: "Clear per-passenger fares. Children pay full fare, infants travel free.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 7v10M9.5 9.5h3.5a1.75 1.75 0 0 1 0 3.5h-2a1.75 1.75 0 0 0 0 3.5H14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Track your trip",
    body: "Follow your departure status from booking until you arrive.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="M12 21s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10Z" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="11" r="2.2" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    ),
  },
  {
    title: "Secure payments",
    body: "Pay securely with bank transfer, VA, QRIS, or e-wallet.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="M12 3 5 6v5c0 4.4 3 8.3 7 9.5 4-1.2 7-5.1 7-9.5V6l-7-3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const STEPS = [
  { title: "Pick route & date", body: "Set origin–destination, one-way or round-trip, and the number of passengers." },
  { title: "Sign in or sign up", body: "Create a free account to save and complete your booking." },
  { title: "Pay & travel", body: "Complete payment, receive your ticket, then track your trip." },
];
