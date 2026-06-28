"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { listManagedBookings } from "@/lib/api/bookings";
import { listAllDrivers } from "@/lib/api/drivers";
import { BookingFilters } from "@/components/admin/booking-filters";
import { BookingsTable } from "@/components/admin/bookings-table";
import { Pagination } from "@/components/pagination";
import { CountBadge, TableEmpty, TableError, TableSkeleton } from "@/components/data-table";
import { usePagination } from "@/lib/hooks/use-pagination";
import type { BookingFilters as Filters } from "@/types/bookings";

export default function AdminBookingsPage() {
  const [filters, setFilters] = useState<Filters>({});
  const { page, setPage, pageSize, setPageSize } = usePagination();

  const bookingsQuery = useQuery({
    queryKey: ["admin-bookings", filters, page, pageSize],
    queryFn: () => listManagedBookings({ ...filters, page, pageSize }),
    placeholderData: keepPreviousData,
  });
  const driversQuery = useQuery({ queryKey: ["drivers"], queryFn: listAllDrivers });

  const applyFilters = (next: Filters) => {
    setFilters(next);
    setPage(1);
  };

  const bookings = bookingsQuery.data?.data ?? [];
  const meta = bookingsQuery.data?.meta;

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Booking Management</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Kelola semua pesanan perjalanan — status, driver, dan detail penumpang.
        </p>
      </header>

      <BookingFilters drivers={driversQuery.data ?? []} onApply={applyFilters} />

      {bookingsQuery.isLoading ? (
        <TableSkeleton columns={8} rows={pageSize <= 10 ? pageSize : 10} minWidth={940} />
      ) : bookingsQuery.isError ? (
        <TableError message="Gagal memuat booking. Coba muat ulang." />
      ) : bookings.length === 0 ? (
        <TableEmpty
          title="Tidak ada booking yang cocok"
          hint="Coba ubah atau atur ulang filter di atas."
        />
      ) : (
        <div className="space-y-4">
          <CountBadge count={meta?.total ?? bookings.length} label="booking" />
          <BookingsTable bookings={bookings} />
          {meta && (
            <Pagination meta={meta} onPageChange={setPage} onPageSizeChange={setPageSize} />
          )}
        </div>
      )}
    </section>
  );
}
