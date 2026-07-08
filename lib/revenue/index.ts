import type { GhlBooking, RevenueRule } from "@/lib/types";

function normalizeTag(tag: string) {
  return tag.trim().toLowerCase();
}

export function inferRevenueFromTags(tags: string[]) {
  return tags.reduce((sum, tag) => {
    const matches = tag.match(/\d+(?:\.\d+)?/g) ?? [];
    return (
      sum +
      matches.reduce((tagSum, match) => {
        const value = Number(match);
        return Number.isFinite(value) ? tagSum + value : tagSum;
      }, 0)
    );
  }, 0);
}

export function getBookingRevenue(booking: GhlBooking, revenueRules: RevenueRule[]) {
  const activeRules = revenueRules.filter((rule) => rule.is_active);

  if (!activeRules.length) {
    return inferRevenueFromTags(booking.tags);
  }

  return booking.tags.reduce((sum, tag) => {
    const match = activeRules.find((rule) => normalizeTag(rule.tag_name) === normalizeTag(tag));
    return sum + (match?.revenue_value ?? 0);
  }, 0);
}

export function getBookingsMissingRevenueRules(bookings: GhlBooking[], revenueRules: RevenueRule[]) {
  const activeRuleTags = new Set(
    revenueRules.filter((rule) => rule.is_active).map((rule) => normalizeTag(rule.tag_name))
  );

  return bookings.filter((booking) => !booking.tags.some((tag) => activeRuleTags.has(normalizeTag(tag))));
}

export function calculateEstimatedRevenue(bookings: GhlBooking[], revenueRules: RevenueRule[]) {
  return bookings.reduce((sum, booking) => sum + getBookingRevenue(booking, revenueRules), 0);
}
