import { MetricCard } from "@/components/dashboard/metric-card";
import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { SimpleTable } from "@/components/tables/simple-table";
import { PageHeader } from "@/components/ui";
import {
  calculateMetricsFromLiveData,
  filterAdsRowsByRange,
  filterGhlBookingsByRange,
  getActiveClients,
  getAdsFData,
  getGhlBookingsData,
  getGhlLeadsData,
  getRevenueRulesData,
  filterGhlLeadsByRange,
  summarizeClientPerformance
} from "@/lib/data/dashboard";
import { getDateRangeFromSearchParams } from "@/lib/dates";
import { calculateEstimatedRevenue } from "@/lib/revenue";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DashboardOverviewPage({
  searchParams
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const dateFilter = getDateRangeFromSearchParams(resolvedSearchParams);
  const [clients, adsRows, ghlLeads, ghlBookings, revenueRules] = await Promise.all([
    getActiveClients(),
    getAdsFData(),
    getGhlLeadsData(),
    getGhlBookingsData(),
    getRevenueRulesData()
  ]);
  const filteredAdsRows = filterAdsRowsByRange(adsRows, dateFilter.range);
  const filteredGhlLeads = filterGhlLeadsByRange(ghlLeads, dateFilter.range);
  const filteredBookings = filterGhlBookingsByRange(ghlBookings, dateFilter.range);
  const metrics = calculateMetricsFromLiveData(filteredAdsRows, filteredGhlLeads, filteredBookings);
  const estimatedRevenueFromBookings = filteredBookings.length
    ? calculateEstimatedRevenue(filteredBookings, revenueRules)
    : metrics.estimatedRevenue;
  const clientPerformance = summarizeClientPerformance(clients, filteredAdsRows, filteredGhlLeads, filteredBookings);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Agency Overview"
        description="Internal performance snapshot across all clients, using Supabase as the reporting layer."
      />
      <DateRangeFilter preset={dateFilter.preset} customStart={dateFilter.customStart} customEnd={dateFilter.customEnd} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total Clients" value={String(clients.length)} />
        <MetricCard label="Total Spend" value={`$${metrics.totalSpend.toFixed(0)}`} />
        <MetricCard label="Total Leads" value={String(metrics.totalLeads)} />
        <MetricCard label="Total Bookings" value={String(metrics.totalBookings)} />
        <MetricCard label="Conversion Rate" value={`${metrics.conversionRate.toFixed(1)}%`} />
        <MetricCard label="Estimated Revenue" value={`$${estimatedRevenueFromBookings.toFixed(0)}`} />
        <MetricCard label="Average CPC" value={`$${metrics.averageCpc.toFixed(2)}`} />
        <MetricCard label="Cost Per Lead" value={`$${(metrics.totalLeads ? metrics.totalSpend / metrics.totalLeads : 0).toFixed(2)}`} />
      </div>
      <SimpleTable
        columns={["Client", "Health", "Spend", "Leads", "Bookings", "Conversion", "Estimated Revenue"]}
        rows={clients.map((client) => {
          const summary = clientPerformance.find((entry) => entry.clientName === client.name);
          return [
            client.name,
            `${summary?.healthStatus ?? "unknown"} (${Math.round(summary?.healthScore ?? 0)})`,
            `$${(summary?.spend ?? 0).toFixed(0)}`,
            summary?.leads ?? 0,
            summary?.bookings ?? 0,
            `${(summary?.conversionRate ?? 0).toFixed(1)}%`,
            `$${(summary?.estimatedRevenue ?? 0).toFixed(0)}`
          ];
        })}
      />
      <SimpleTable
        columns={["Date", "Video", "Client", "Campaign", "Final File"]}
        rows={filteredAdsRows.slice(0, 12).map((row) => [
          row.ad_live_date ?? row.date_assigned ?? "-",
          row.video_name ?? "Unknown",
          row.client_name ?? "Unknown",
          row.ad_campaign ?? "Untitled",
          row.final_file ?? "-"
        ])}
      />
    </div>
  );
}
