import type {
  CreativePerformance,
  DashboardMetrics,
  GhlBooking,
  GhlLead,
  RevenueRule
} from "@/lib/types";
import { calculateEstimatedRevenue, getBookingsMissingRevenueRules } from "@/lib/revenue";

export function getBookingReportingDate(booking: GhlBooking) {
  return booking.booked_at ?? booking.appointment_date ?? booking.created_at ?? null;
}

export function calculateDashboardMetrics(
  leads: GhlLead[],
  bookings: GhlBooking[],
  performance: CreativePerformance[],
  revenueRules: RevenueRule[]
): DashboardMetrics {
  const totalLeads = leads.length;
  const totalBookings = bookings.length;
  const totalSpend = performance.reduce((sum, row) => sum + row.spend, 0);
  const totalClicks = performance.reduce((sum, row) => sum + row.clicks, 0);
  const averageCtr = performance.length
    ? performance.reduce((sum, row) => sum + row.ctr, 0) / performance.length
    : 0;
  const averageCpc = totalClicks ? totalSpend / totalClicks : 0;
  const estimatedRevenue = calculateEstimatedRevenue(bookings, revenueRules);
  const missingRevenueRuleCount = getBookingsMissingRevenueRules(bookings, revenueRules).length;

  return {
    totalLeads,
    totalBookings,
    conversionRate: totalLeads ? (totalBookings / totalLeads) * 100 : 0,
    totalSpend,
    totalClicks,
    averageCtr,
    averageCpc,
    estimatedRevenue,
    missingRevenueRuleCount
  };
}
