import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { SimpleTable } from "@/components/tables/simple-table";
import { PageHeader, PageStack } from "@/components/ui";
import { requireClientProfile } from "@/lib/auth/session";
import { getDateRangeFromSearchParams } from "@/lib/dates";
import { filterClientPortalDataByRange, getClientPortalAdsData, getClientPortalClient } from "@/lib/data/client-portal";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function numberOrZero(value: number | string | null | undefined) {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export default async function ClientCreativesPage({
  searchParams
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const dateFilter = getDateRangeFromSearchParams(resolvedSearchParams);
  const profile = await requireClientProfile();
  const client = await getClientPortalClient(profile);

  if (!client) {
    throw new Error(`Client portal mapping is not configured for ${profile.email}.`);
  }

  const adsRows = await getClientPortalAdsData(client);
  const filtered = filterClientPortalDataByRange(adsRows, [], [], dateFilter.range);

  return (
    <PageStack>
      <PageHeader title={`${client.name} Creatives`} description="Creative performance filtered to your client-specific aliases and video patterns." eyebrow="Client Portal" />
      <DateRangeFilter preset={dateFilter.preset} customStart={dateFilter.customStart} customEnd={dateFilter.customEnd} />
      <SimpleTable
        columns={["Date", "Video", "Campaign", "Clicks", "Spend", "Leads", "CTR", "CPC"]}
        rows={filtered.adsRows.map((row) => [
          row.ad_live_date ?? row.date_assigned ?? "-",
          row.video_name ?? "Unknown",
          row.ad_campaign ?? "-",
          numberOrZero(row.ad_clicks),
          `$${numberOrZero(row.ad_spend).toFixed(2)}`,
          numberOrZero(row.ad_actions_lead),
          `${numberOrZero(row.ad_ctr).toFixed(2)}%`,
          `$${numberOrZero(row.ad_cpc).toFixed(2)}`
        ])}
      />
    </PageStack>
  );
}
