import { PaymentStatusBadge } from "./payment-status-badge";
import { DownloadInvoiceButton } from "./download-invoice-button";
import { formatDateTime, formatRupiah } from "@/lib/format";
import {
  TableCard,
  Thead,
  Th,
  Tbody,
  Tr,
  tdClass,
  tdAccentClass,
  RowLink,
} from "@/components/data-table";
import type { TransactionListItem } from "@/types/payments";

const codeChip =
  "inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200";

export function TransactionsTable({ transactions }: { transactions: TransactionListItem[] }) {
  return (
    <TableCard minWidth={760}>
      <Thead>
        <Th>Invoice No.</Th>
        <Th>Booking Code</Th>
        <Th>Status</Th>
        <Th>Date</Th>
        <Th className="text-right">Amount</Th>
        <Th className="text-right">
          <span className="sr-only">Action</span>
        </Th>
      </Thead>
      <Tbody>
        {transactions.map((t, i) => (
          <Tr key={t.id} index={i}>
            <td className={tdAccentClass}>
              <span className={codeChip}>{t.invoiceNumber}</span>
            </td>
            <td className={tdClass}>
              <span className={codeChip}>{t.bookingCode}</span>
            </td>
            <td className={tdClass}>
              <PaymentStatusBadge status={t.status} />
            </td>
            <td className={`${tdClass} whitespace-nowrap text-xs text-zinc-600 dark:text-zinc-300`}>
              {formatDateTime(t.createdAt)}
            </td>
            <td
              className={`${tdClass} whitespace-nowrap text-right font-semibold tabular-nums text-zinc-900 dark:text-zinc-100`}
            >
              {formatRupiah(t.amount)}
            </td>
            <td className={`${tdClass} text-right`}>
              <div className="flex items-center justify-end gap-2">
                <RowLink href={`/transactions/${t.id}`}>Detail</RowLink>
                <DownloadInvoiceButton
                  id={t.id}
                  invoiceNumber={t.invoiceNumber}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                />
              </div>
            </td>
          </Tr>
        ))}
      </Tbody>
    </TableCard>
  );
}
