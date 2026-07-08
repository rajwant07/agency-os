import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { MetricCard } from "@/components/dashboard/metric-card";
import { SimpleTable } from "@/components/tables/simple-table";
import { PageHeader, MetricGrid, PageStack } from "@/components/ui";
import {
  filterGhlBookingsByRange,
  filterGhlRowsByRange,
  getActiveClients,
  getGhlBookingsData,
  getGhlFData,
  getRevenueRulesData
} from "@/lib/data/dashboard";
import { getDateRangeFromSearchParams } from "@/lib/dates";
import { calculateEstimatedRevenue, getBookingRevenue, getBookingsMissingRevenueRules } from "@/lib/revenue";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DashboardRevenuePage({
  searchParams
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const dateFilter = getDateRangeFromSearchParams(resolvedSearchParams);
  const [clients, bookings, revenueRules, ghlRows] = await Promise.all([
    getActiveClients(),
    getGhlBookingsData(),
    getRevenueRulesData(),
    getGhlFData()
  ]);
  const filteredBookings = filterGhlBookingsByRange(bookings, dateFilter.range);
  const filteredGhlRows = filterGhlRowsByRange(ghlRows, dateFilter.range);
  const estimatedRevenue = filteredBookings.length
    ? calculateEstimatedRevenue(filteredBookings, revenueRules)
    : filteredGhlRows.reduce((sum, row) => sum + (row.estimated_revenue ?? 0), 0);
  const bookingsCounted = filteredBookings.length
    ? filteredBookings.length
    : filteredGhlRows.reduce((sum, row) => sum + row.total_bookings, 0);
  const missingRules = revenueRules.length ? getBookingsMissingRevenueRules(filteredBookings, revenueRules).length : 0;
  const clientNameById = new Map(clients.map((client) => [client.id, client.name]));

  return (
    <PageStack>
      <PageHeader
        title="Revenue Impact"
        description="Revenue is calculated in Supabase-backed app logic by matching booked lead tags to `revenue_rules`."
      />
      <DateRangeFilter preset={dateFilter.preset} customStart={dateFilter.customStart} customEnd={dateFilter.customEnd} />
      <MetricGrid columns="three">
        <MetricCard label="Estimated Revenue" value={`$${estimatedRevenue.toFixed(0)}`} />
        <MetricCard label="Bookings Counted" value={String(bookingsCounted)} />
        <MetricCard label="Missing Revenue Rules" value={String(missingRules)} />
      </MetricGrid>
      <SimpleTable
        columns={["Date", "Client", "Opportunity", "Tags", "Estimated Revenue"]}
        rows={
          filteredBookings.length
            ? filteredBookings.map((booking) => [
                booking.booked_at?.slice(0, 10) ?? booking.appointment_date?.slice(0, 10) ?? booking.created_at?.slice(0, 10) ?? "-",
                clientNameById.get(booking.client_id) ?? "Unknown",
                booking.ghl_opportunity_id,
                booking.tags.join(", ") || "No tags",
                `$${getBookingRevenue(booking, revenueRules).toFixed(0)}`
              ])
            : filteredGhlRows.map((row) => [
                row.snapshot_date ?? row.created_at?.slice(0, 10) ?? "-",
                row.client_name,
                "-",
                "Booking tags not synced yet",
                `$${(row.estimated_revenue ?? 0).toFixed(0)}`
              ])
        }
      />
    </PageStack>
  );
}
