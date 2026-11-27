// Mirror of bd/src/utils/pricing.js — keep the two in sync.
import type { Event, Tier } from "@/lib/types";

export const TIER_ORDER: Tier[] = ["VIP", "REGULAR", "STANDING"];

export const TIER_LABEL: Record<Tier, string> = {
  VIP: "VIP",
  REGULAR: "Regular",
  STANDING: "Задгай",
};

/** Tailwind classes using the --tier-* tokens from globals.css. */
export const TIER_COLOR: Record<Tier, { text: string; bg: string; border: string }> = {
  VIP: { text: "text-tier-vip", bg: "bg-tier-vip", border: "border-tier-vip" },
  REGULAR: { text: "text-tier-regular", bg: "bg-tier-regular", border: "border-tier-regular" },
  STANDING: { text: "text-tier-standing", bg: "bg-tier-standing", border: "border-tier-standing" },
};

export function tierPrice(event: Event, tier: Tier) {
  if (tier === "VIP") return event.vipPrice;
  if (tier === "REGULAR") return event.regularPrice;
  return event.standingPrice;
}

export function tierCapacity(event: Event, tier: Tier) {
  if (tier === "VIP") return event.vipCapacity;
  if (tier === "REGULAR") return event.regularCapacity;
  return event.standingCapacity;
}

export function applyDiscount(price: number, discountPercent: number) {
  return Math.round((price * (100 - discountPercent)) / 100);
}

export function unitPrice(event: Event, tier: Tier) {
  return applyDiscount(tierPrice(event, tier), event.discountPercent);
}

/** Tickets left for a tier (uses the `sold` field from the API). */
export function remaining(event: Event, tier: Tier) {
  const sold = event.sold ? event.sold[tier] : 0;
  return Math.max(0, tierCapacity(event, tier) - sold);
}

/** The cheapest tier price after discount (shown on cards). */
export function lowestPrice(event: Event) {
  return Math.min(...TIER_ORDER.map((t) => unitPrice(event, t)));
}

export function lowestOriginalPrice(event: Event) {
  return Math.min(...TIER_ORDER.map((t) => tierPrice(event, t)));
}

/** Revenue = Σ sold × discounted unit price (approximation for the admin table). */
export function estimatedRevenue(event: Event) {
  if (!event.sold) return 0;
  return TIER_ORDER.reduce((sum, t) => sum + event.sold![t] * unitPrice(event, t), 0);
}
