import type { Metadata } from "next";
import { TicketSearchResults } from "@/components/public/ticket-search-results";
import { parseTicketSearch } from "@/lib/bookings/search-params";

export const metadata: Metadata = {
  title: "Search Tickets",
  description:
    "Browse available fixed-route boat & shuttle tickets across Lombok & the Gili Islands, compare fares, and continue to booking.",
};

// Read the trip from the URL on the server (searchParams is a Promise in Next 16)
// and hand it to the client results view. Using searchParams opts this page into
// request-time rendering, which is correct for a search page.
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const initial = parseTicketSearch(await searchParams);
  return <TicketSearchResults initial={initial} />;
}
