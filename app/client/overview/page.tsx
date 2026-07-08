import { MetricCard } from "@/components/dashboard/metric-card";
import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { SimpleTable } from "@/components/tables/simple-table";
import { PageHeader, MetricGrid, PageStack } from "@/components/ui";
import {
  calculateMetricsFromLiveData,
  filterGhlBookingsByRange
} from "@/lib/data/dashboard";
import { requireClientProfile } from "@/lib/auth/session";
import { getDateRangeFromSearchParams } from "@/lib/dates";
import { calculateEstimatedRevenue } from "@/lib/revenue";
import {
  filterClientPortalDataByRange,
  getClientPortalAdsData,
  getClientPortalBookingsData,
  getClientPortalClient,
  getClientPortalGhlData,
  getClientPortalRevenueRules
} from "@/lib/data/client-portal";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ClientOverviewPage({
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

  const [adsRows, ghlRows, bookings, revenueRules] = await Promise.all([
    getClientPortalAdsData(client),
    getClientPortalGhlData(client),
    getClientPortalBookingsData(client),
    getClientPortalRevenueRules(client)
  ]);
  const filtered = filterClientPortalDataByRange(adsRows, ghlRows, bookings, dateFilter.range, client.timezone ?? "America/Chicago");
  const filteredBookings = filterGhlBookingsByRange(bookings, dateFilter.range, client.timezone ?? "America/Chicago");
  const metrics = calculateMetricsFromLiveData(filtered.adsRows, filtered.ghlRows, filteredBookings);
  const estimatedRevenue = filteredBookings.length
    ? calculateEstimatedRevenue(filteredBookings, revenueRules)
    : metrics.estimatedRevenue;

  return (
    <PageStack>
      <PageHeader
        title={`${client.name} Overview`}
        description="This portal shows only your client-scoped creative, lead, booking, and revenue data from Supabase."
        eyebrow="Client Portal"
      />
      <DateRangeFilter preset={dateFilter.preset} customStart={dateFilter.customStart} customEnd={dateFilter.customEnd} />
      <MetricGrid columns="four">
        <MetricCard label="Total Leads" value={String(metrics.totalLeads)} />
        <MetricCard label="Total Bookings" value={String(metrics.totalBookings)} />
        <MetricCard label="Conversion Rate" value={`${metrics.conversionRate.toFixed(1)}%`} />
        <MetricCard label="Estimated Revenue" value={`$${estimatedRevenue.toFixed(0)}`} />
        <MetricCard label="Total Ad Spend" value={`$${metrics.totalSpend.toFixed(0)}`} />
        <MetricCard label="Clicks" value={String(metrics.totalClicks)} />
        <MetricCard label="Average CTR" value={`${metrics.averageCtr.toFixed(2)}%`} />
        <MetricCard label="Average CPC" value={`$${metrics.averageCpc.toFixed(2)}`} />
      </MetricGrid>
      <SimpleTable
        columns={["Date", "Creative", "Campaign", "Spend", "Clicks", "Leads"]}
        rows={filtered.adsRows.slice(0, 12).map((row) => [
          row.ad_live_date ?? row.date_assigned ?? "-",
          row.video_name ?? "Unknown",
          row.ad_campaign ?? "-",
          `$${Number(row.ad_spend ?? 0).toFixed(2)}`,
          row.ad_clicks ?? 0,
          row.ad_actions_lead ?? 0
        ])}
      />
    </PageStack>
  );
}
