import type { Metadata } from "next";
import { GuestCheckout } from "@/components/public/guest-checkout";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Enter your contact and passenger details to book your trip — no account required.",
};

export default function CheckoutPage() {
  return <GuestCheckout />;
}
