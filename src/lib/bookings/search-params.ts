import type { TripType } from "@/types/bookings";

// The trip the customer is searching for, shared between the public landing
// "Search Tickets" form and the dedicated /search results page. We keep this in
// the URL (not sessionStorage) so a search is shareable, bookmarkable, and
// back-button friendly. The sessionStorage prefill (see ./prefill) is reserved
// for the later /search → login → /booking handoff, where a chosen route id is
// committed.
export interface TicketSearch {
  from: string;
  to: string;
  tripType: TripType;
  depart: string; // datetime-local string (YYYY-MM-DDTHH:mm)
  returnDate: string; // datetime-local string; "" when one-way
  adultCount: number;
  childCount: number;
  infantCount: number;
}

export const EMPTY_TICKET_SEARCH: TicketSearch = {
  from: "",
  to: "",
  tripType: "ONE_WAY",
  depart: "",
  returnDate: "",
  adultCount: 1,
  childCount: 0,
  infantCount: 0,
};

type ParamValue = string | string[] | undefined;

function first(value: ParamValue): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function toCount(value: ParamValue, fallback: number, min: number): number {
  const n = Number(first(value));
  return Number.isFinite(n) && n >= min ? Math.floor(n) : fallback;
}

// Parse a Next page's awaited `searchParams` record into a TicketSearch.
export function parseTicketSearch(sp: Record<string, ParamValue>): TicketSearch {
  const tripType: TripType = first(sp.trip) === "RETURN" ? "RETURN" : "ONE_WAY";
  return {
    from: first(sp.from),
    to: first(sp.to),
    tripType,
    depart: first(sp.depart),
    returnDate: tripType === "RETURN" ? first(sp.ret) : "",
    adultCount: toCount(sp.adults, 1, 1),
    childCount: toCount(sp.children, 0, 0),
    infantCount: toCount(sp.infants, 0, 0),
  };
}

// Build the `/search?…` query string from a (partial) TicketSearch. Empty/zero
// values are omitted to keep the URL tidy.
export function buildTicketSearchQuery(s: Partial<TicketSearch>): string {
  const p = new URLSearchParams();
  if (s.from) p.set("from", s.from);
  if (s.to) p.set("to", s.to);
  if (s.tripType) p.set("trip", s.tripType);
  if (s.depart) p.set("depart", s.depart);
  if (s.tripType === "RETURN" && s.returnDate) p.set("ret", s.returnDate);
  if (s.adultCount != null) p.set("adults", String(s.adultCount));
  if (s.childCount) p.set("children", String(s.childCount));
  if (s.infantCount) p.set("infants", String(s.infantCount));
  const qs = p.toString();
  return qs ? `?${qs}` : "";
}

// Human-readable passenger recap, e.g. "2 Adult · 1 Child".
export function passengerSummary(s: Pick<TicketSearch, "adultCount" | "childCount" | "infantCount">): string {
  const parts: string[] = [`${s.adultCount} Adult`];
  if (s.childCount) parts.push(`${s.childCount} Child`);
  if (s.infantCount) parts.push(`${s.infantCount} Infant`);
  return parts.join(" · ");
}
