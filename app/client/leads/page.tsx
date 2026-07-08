import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { MetricCard } from "@/components/dashboard/metric-card";
import { SimpleTable } from "@/components/tables/simple-table";
import { PageHeader, MetricGrid, PageStack } from "@/components/ui";
import { requireClientProfile } from "@/lib/auth/session";
import { countWonOpportunities } from "@/lib/data/dashboard";
import { getDateKeyFromValue, getDateRangeFromSearchParams } from "@/lib/dates";
import { calculateEstimatedRevenue } from "@/lib/revenue";
import { filterClientPortalDataByRange, getClientPortalBookingsData, getClientPortalClient, getClientPortalGhlData, getClientPortalRevenueRules } from "@/lib/data/client-portal";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function isWonLeadStatus(status: string | null | undefined) {
  const value = (status ?? "").trim().toLowerCase();
  return value === "won" || value === "closed won";
}

function hasMatchingBooking(
  lead: {
    ghl_opportunity_id: string | null;
    ghl_contact_id: string;
  },
  bookings: Array<{
    ghl_opportunity_id: string | null;
    ghl_contact_id: string;
  }>
) {
  return bookings.some(
    (booking) =>
      booking.ghl_opportunity_id === lead.ghl_opportunity_id ||
      booking.ghl_contact_id === lead.ghl_contact_id
  );
}

export default async function ClientLeadsPage({
  searchParams
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const profile = await requireClientProfile();
  const client = await getClientPortalClient(profile);

  if (!client) {
    throw new Error(`Client portal mapping is not configured for ${profile.email}.`);
  }

  const dateFilter = getDateRangeFromSearchParams(resolvedSearchParams, client.timezone ?? "America/Chicago");

  const [ghlRows, bookings, revenueRules] = await Promise.all([
    getClientPortalGhlData(client),
    getClientPortalBookingsData(client),
    getClientPortalRevenueRules(client)
  ]);
  const filtered = filterClientPortalDataByRange([], ghlRows, bookings, dateFilter.range, client.timezone ?? "America/Chicago");
  const totalLeads = filtered.ghlRows.length;
  const totalBookings = countWonOpportunities(filtered.ghlRows, filtered.bookings);
  const estimatedRevenue = filtered.bookings.length
    ? calculateEstimatedRevenue(filtered.bookings, revenueRules)
    : 0;

  const leadTotalsByDate = filtered.ghlRows.reduce<Record<string, number>>((acc, row) => {
    const key = getDateKeyFromValue(row.lead_created_at ?? row.created_at ?? null, client.timezone ?? "America/Chicago") ?? "-";
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  const bookingTotalsByDate = filtered.bookings.reduce<Record<string, number>>((acc, booking) => {
    const key =
      getDateKeyFromValue(
        booking.booked_at ?? booking.appointment_date ?? booking.created_at ?? null,
        client.timezone ?? "America/Chicago"
      ) ?? "-";
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  for (const row of filtered.ghlRows) {
    if (!isWonLeadStatus(row.status) || hasMatchingBooking(row, filtered.bookings)) {
      continue;
    }

    const key = getDateKeyFromValue(row.lead_created_at ?? row.created_at ?? null, client.timezone ?? "America/Chicago") ?? "-";
    bookingTotalsByDate[key] = (bookingTotalsByDate[key] ?? 0) + 1;
  }

  const dateKeys = Array.from(new Set([...Object.keys(leadTotalsByDate), ...Object.keys(bookingTotalsByDate)])).sort((left, right) =>
    right.localeCompare(left)
  );

  return (
    <PageStack>
      <PageHeader title={`${client.name} Leads`} description="Daily lead and won-lead totals scoped to your client only." eyebrow="Client Portal" />
      <DateRangeFilter preset={dateFilter.preset} customStart={dateFilter.customStart} customEnd={dateFilter.customEnd} />
      <MetricGrid columns="three">
        <MetricCard label="Total Leads" value={String(totalLeads)} />
        <MetricCard label="Won Leads / Bookings" value={String(totalBookings)} />
        <MetricCard label="Estimated Revenue" value={`$${estimatedRevenue.toFixed(0)}`} />
      </MetricGrid>
      <SimpleTable
        columns={["Date", "Leads", "Won Leads", "Conversion Rate", "Estimated Revenue"]}
        rows={dateKeys.map((date) => {
          const leadsForDate = leadTotalsByDate[date] ?? 0;
          const bookingsForDate = bookingTotalsByDate[date] ?? 0;

          return [
            date,
            leadsForDate,
            bookingsForDate,
            `${leadsForDate ? ((bookingsForDate / leadsForDate) * 100).toFixed(1) : "0.0"}%`,
            "$0"
          ];
        })}
      />
    </PageStack>
  );
}
