import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { SimpleTable } from "@/components/tables/simple-table";
import { PageHeader, PageStack } from "@/components/ui";
import { filterAdsRowsByRange, getAdsFData } from "@/lib/data/dashboard";
import { getDateRangeFromSearchParams } from "@/lib/dates";

function numberOrZero(value: number | string | null | undefined) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DashboardCreativesPage({
  searchParams
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const dateFilter = getDateRangeFromSearchParams(resolvedSearchParams);
  const adsRows = filterAdsRowsByRange(await getAdsFData(), dateFilter.range);

  return (
    <PageStack>
      <PageHeader
        title="Creative Intelligence"
        description="Creative performance is now pulled directly from `ads_fdata` using the live Supabase structure."
      />
      <DateRangeFilter preset={dateFilter.preset} customStart={dateFilter.customStart} customEnd={dateFilter.customEnd} />
      <SimpleTable
        columns={["Date", "Video", "Client", "Campaign", "Clicks", "Spend", "Leads", "CTR", "CPC", "CPL"]}
        rows={adsRows.map((row) => {
          const spend = numberOrZero(row.ad_spend);
          const leads = numberOrZero(row.ad_actions_lead);
          const clicks = numberOrZero(row.ad_clicks);
          const ctr = numberOrZero(row.ad_ctr);
          const cpc = numberOrZero(row.ad_cpc);
          return [
            row.ad_live_date ?? row.date_assigned ?? "-",
            row.video_name ?? "Unknown",
            row.client_name ?? "Unknown",
            row.ad_campaign ?? "-",
            clicks,
            `$${spend.toFixed(2)}`,
            leads,
            `${ctr.toFixed(2)}%`,
            `$${cpc.toFixed(2)}`,
            leads ? `$${(spend / leads).toFixed(2)}` : "$0.00"
          ];
        })}
      />
    </PageStack>
  );
}
