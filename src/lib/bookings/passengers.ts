// Passenger title options for the booking forms (guest checkout + the logged-in
// wizard). The backend stores `title` as a free string, so this list is just the
// UI's curated set.
export const PASSENGER_TITLES = ["Mr", "Mrs", "Ms", "Master", "Miss"] as const;

// A short summary of the passenger mix, e.g. "2 Adult · 1 Child · 1 Infant".
export function passengerCountSummary(
  adultCount: number,
  childCount: number,
  infantCount: number,
): string {
  return `${adultCount} Adult · ${childCount} Child · ${infantCount} Infant`;
}
