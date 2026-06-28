"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getManagedBooking, getBookingStatusHistory } from "@/lib/api/bookings";
import { StatusBadge } from "@/components/admin/status-badge";
import { StatusTimeline } from "@/components/admin/status-timeline";
import { StatusChangePanel } from "@/components/admin/status-change-panel";
import { EditBookingForm } from "@/components/admin/edit-booking-form";
import { PassengerList } from "@/components/booking/passenger-list";
import { formatDateTime, formatRupiah } from "@/lib/format";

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

export default function AdminBookingDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const enabled = Number.isFinite(id);

  const bookingQuery = useQuery({
    queryKey: ["admin-booking", id],
    queryFn: () => getManagedBooking(id),
    enabled,
  });
  const historyQuery = useQuery({
    queryKey: ["admin-booking-history", id],
    queryFn: () => getBookingStatusHistory(id),
    enabled,
  });

  const backLink = (
    <Link href="/admin/bookings" className="text-sm font-medium text-emerald-600 hover:underline">
      ← Kembali ke daftar
    </Link>
  );

  if (bookingQuery.isLoading) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-zinc-500">Memuat booking…</p>
      </div>
    );
  }

  if (bookingQuery.isError || !bookingQuery.data) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="text-sm text-red-600">Booking tidak ditemukan.</p>
      </div>
    );
  }

  const booking = bookingQuery.data;
  const isReturn = booking.tripType === "RETURN";

  return (
    <div className="space-y-5">
      {backLink}

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-xl font-semibold tracking-tight">{booking.bookingCode}</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Dibuat {formatDateTime(booking.createdAt)}
          </p>
        </div>
        <StatusBadge code={booking.status.code} />
      </header>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <Card title="Penumpang">
            <Row label="Nama" value={booking.customer.name} />
            <Row label="Email" value={booking.customer.email} />
            <Row label="Telepon" value={booking.customer.phone ?? "—"} />
          </Card>

          <Card title="Perjalanan">
            <Row
              label="Rute"
              value={
                booking.route
                  ? `${booking.route.origin} → ${booking.route.destination}`
                  : `${booking.pickupAddress} → ${booking.dropoffAddress}`
              }
            />
            {booking.route ? <Row label="Armada" value={booking.route.vehicleName} /> : null}
            <Row label="Jenis" value={isReturn ? "Pulang-pergi" : "Sekali jalan"} />
            <Row label="Berangkat" value={formatDateTime(booking.pickupDate)} />
            {isReturn && booking.returnDate ? (
              <Row label="Pulang" value={formatDateTime(booking.returnDate)} />
            ) : null}
            <Row
              label="Penumpang"
              value={`${booking.adultCount} Dewasa · ${booking.childCount} Anak · ${booking.infantCount} Bayi`}
            />
            <Row label="Metode bayar" value={booking.paymentChannel?.name ?? "—"} />
            <Row label="Tarif" value={formatRupiah(booking.totalFare)} />
            <Row label="Driver (rute)" value={booking.driver ? booking.driver.name : "Belum ada"} />
          </Card>

          {booking.passengers.length > 0 && (
            <Card title="Daftar penumpang">
              <PassengerList passengers={booking.passengers} />
            </Card>
          )}

          <Card title="Edit booking">
            <EditBookingForm booking={booking} />
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Ubah status">
            <StatusChangePanel booking={booking} />
          </Card>

          <Card title="Riwayat status">
            {historyQuery.isLoading ? (
              <p className="text-sm text-zinc-500">Memuat riwayat…</p>
            ) : (
              <StatusTimeline items={historyQuery.data ?? []} />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
