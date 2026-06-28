"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { listMyTransactions } from "@/lib/api/payments";
import { TransactionFilters } from "@/components/transactions/transaction-filters";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { Pagination } from "@/components/pagination";
import { CountBadge, TableEmpty, TableError, TableSkeleton } from "@/components/data-table";
import { usePagination } from "@/lib/hooks/use-pagination";
import type { TransactionFilters as Filters } from "@/types/payments";

export default function TransactionsPage() {
  const [filters, setFilters] = useState<Filters>({});
  const { page, setPage, pageSize, setPageSize } = usePagination();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-transactions", filters, page, pageSize],
    queryFn: () => listMyTransactions({ ...filters, page, pageSize }),
    placeholderData: keepPreviousData,
  });

  const applyFilters = (next: Filters) => {
    setFilters(next);
    setPage(1);
  };

  const transactions = data?.data ?? [];
  const meta = data?.meta;

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Transaction History</h1>
        <p className="mt-1 text-sm text-zinc-500">
          View your trip payment history, filter by status or date, and download invoices.
        </p>
      </div>

      <TransactionFilters onApply={applyFilters} />

      {isLoading ? (
        <TableSkeleton columns={6} rows={pageSize <= 10 ? pageSize : 10} minWidth={760} />
      ) : isError ? (
        <TableError message="Failed to load transactions." />
      ) : transactions.length === 0 ? (
        <TableEmpty title="No transactions yet" hint="Your payment transactions will appear here." />
      ) : (
        <div className="space-y-4">
          <CountBadge count={meta?.total ?? transactions.length} label="transactions" />
          <TransactionsTable transactions={transactions} />
          {meta && (
            <Pagination meta={meta} onPageChange={setPage} onPageSizeChange={setPageSize} />
          )}
        </div>
      )}
    </section>
  );
}
