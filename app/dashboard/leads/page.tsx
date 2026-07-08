import { ClientSelectFilter } from "@/components/filters/client-select-filter";
import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { MetricCard } from "@/components/dashboard/metric-card";
import { SimpleTable } from "@/components/tables/simple-table";
import { PageHeader } from "@/components/ui";
import {
  countWonOpportunities,
  filterGhlBookingsByRange,
  filterGhlLeadsByRange,
  getActiveClients,
  getGhlBookingsData,
  getGhlLeadsDataResult
} from "@/lib/data/dashboard";
import { getDateKeyFromValue, getDateRangeFromSearchParams } from "@/lib/dates";
import type { GhlBooking, GhlLead } from "@/lib/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function normalizeSourceCategory(source: string | null | undefined) {
  const value = (source ?? "").trim().toLowerCase();

  if (!value) {
    return "Unknown";
  }

  const canonicalDetailedSources = new Set([
    "facebook_lead_form",
    "instagram_lead_form",
    "facebook_messenger_ad",
    "instagram_dm_ad",
    "facebook_website_conversion",
    "instagram_website_conversion",
    "facebook_call_ad",
    "instagram_profile_lead",
    "google_search_ad",
    "google_lsa",
    "google_maps",
    "google_display_ad",
    "youtube_ad",
    "google_performance_max",
    "google_call_ad",
    "lead_form",
    "other",
    "unknown"
  ]);

  if (canonicalDetailedSources.has(value)) {
    return value;
  }

  if (
    value === "lead" ||
    value === "facebook" ||
    value === "fb" ||
    value === "meta" ||
    value.includes("lead form") ||
    value.includes("facebook lead") ||
    value.includes("facebook form") ||
    value.includes("meta lead") ||
    value.includes("instant form") ||
    value === "leadform" ||
    value === "form"
  ) {
    if (value.includes("instagram") || value === "ig") {
      return "instagram_lead_form";
    }

    return "facebook_lead_form";
  }

  if (
    value.includes("dm") ||
    value.includes("message") ||
    value.includes("messenger") ||
    value.includes("instagram") ||
    value.includes("ig")
  ) {
    return "instagram_dm_ad";
  }

  if (value.includes("google")) {
    return "google_search_ad";
  }

  if (value.includes("call")) {
    return "facebook_call_ad";
  }

  if (value.includes("website") || value.includes("web")) {
    return "facebook_website_conversion";
  }

  return "other";
}

function isWonLeadStatus(status: string | null | undefined) {
  const value = (status ?? "").trim().toLowerCase();
  return value === "won" || value === "closed won";
}

function hasMatchingBooking(lead: GhlLead, bookings: GhlBooking[]) {
  return bookings.some(
    (booking) =>
      booking.ghl_opportunity_id === lead.ghl_opportunity_id ||
      booking.ghl_contact_id === lead.ghl_contact_id
  );
}

function buildSourceBreakdown(leads: GhlLead[], bookings: GhlBooking[]) {
  const sourceMap = new Map<string, { leads: number; bookings: number }>();
  const sourceByOpportunityId = new Map<string, string>();
  const sourceByContactId = new Map<string, string>();

  for (const lead of leads) {
    const source = normalizeSourceCategory(lead.source);
    const current = sourceMap.get(source) ?? { leads: 0, bookings: 0 };
    current.leads += 1;
    sourceMap.set(source, current);

    if (lead.ghl_opportunity_id) {
      sourceByOpportunityId.set(lead.ghl_opportunity_id, source);
    }
    sourceByContactId.set(lead.ghl_contact_id, source);
  }

  for (const booking of bookings) {
    const source = sourceByOpportunityId.get(booking.ghl_opportunity_id) ??
      sourceByContactId.get(booking.ghl_contact_id) ??
      "Unknown";
    const current = sourceMap.get(source) ?? { leads: 0, bookings: 0 };
    current.bookings += 1;
    sourceMap.set(source, current);
  }

  for (const lead of leads) {
    if (!isWonLeadStatus(lead.status) || hasMatchingBooking(lead, bookings)) {
      continue;
    }

    const source = normalizeSourceCategory(lead.source);
    const current = sourceMap.get(source) ?? { leads: 0, bookings: 0 };
    current.bookings += 1;
    sourceMap.set(source, current);
  }

  return Array.from(sourceMap.entries())
    .map(([source, values]) => ({
      source,
      leads: values.leads,
      bookings: values.bookings,
      conversionRate: values.leads ? (values.bookings / values.leads) * 100 : 0
    }))
    .sort((left, right) => right.leads - left.leads);
}

function buildDailyRows(leads: GhlLead[], bookings: GhlBooking[], timeZone: string) {
  const leadTotals = leads.reduce<Record<string, number>>((acc, lead) => {
    const dateKey = getDateKeyFromValue(lead.lead_created_at ?? lead.created_at ?? null, timeZone) ?? "-";
    acc[dateKey] = (acc[dateKey] ?? 0) + 1;
    return acc;
  }, {});

  const bookingTotals = bookings.reduce<Record<string, number>>((acc, booking) => {
    const dateKey = getDateKeyFromValue(booking.booked_at ?? booking.appointment_date ?? booking.created_at ?? null, timeZone) ?? "-";
    acc[dateKey] = (acc[dateKey] ?? 0) + 1;
    return acc;
  }, {});

  for (const lead of leads) {
    if (!isWonLeadStatus(lead.status) || hasMatchingBooking(lead, bookings)) {
      continue;
    }

    const dateKey = getDateKeyFromValue(lead.lead_created_at ?? lead.created_at ?? null, timeZone) ?? "-";
    bookingTotals[dateKey] = (bookingTotals[dateKey] ?? 0) + 1;
  }

  const dateKeys = Array.from(new Set([...Object.keys(leadTotals), ...Object.keys(bookingTotals)])).sort((left, right) => right.localeCompare(left));

  return dateKeys.map((dateKey) => {
    const leadsCount = leadTotals[dateKey] ?? 0;
    const bookingsCount = bookingTotals[dateKey] ?? 0;

    return [
      dateKey,
      leadsCount,
      bookingsCount,
      `${leadsCount ? ((bookingsCount / leadsCount) * 100).toFixed(1) : "0.0"}%`
    ];
  });
}

export default async function DashboardLeadsPage({
  searchParams
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const selectedClientId = Array.isArray(resolvedSearchParams.client)
    ? resolvedSearchParams.client[0] ?? "all"
    : resolvedSearchParams.client ?? "all";
  const [clients, leadDataResult, allBookings] = await Promise.all([
    getActiveClients(),
    getGhlLeadsDataResult(),
    getGhlBookingsData()
  ]);
  const selectedClient = clients.find((client) => client.id === selectedClientId) ?? null;
  const reportTimeZone = selectedClient?.timezone ?? "America/Chicago";
  const dateFilter = getDateRangeFromSearchParams(resolvedSearchParams, reportTimeZone);
  const allLeads = leadDataResult.rows;
  const scopedLeads = selectedClient ? allLeads.filter((lead) => lead.client_id === selectedClient.id) : allLeads;
  const scopedBookings = selectedClient ? allBookings.filter((booking) => booking.client_id === selectedClient.id) : allBookings;
  const filteredLeads = filterGhlLeadsByRange(scopedLeads, dateFilter.range, reportTimeZone);
  const filteredBookings = filterGhlBookingsByRange(scopedBookings, dateFilter.range, reportTimeZone);
  const totalLeads = filteredLeads.length;
  const totalBookings = countWonOpportunities(filteredLeads, filteredBookings);
  const sourceRows = buildSourceBreakdown(filteredLeads, filteredBookings);
  const conversionRate = totalLeads ? (totalBookings / totalLeads) * 100 : 0;
  const pageTitle = selectedClient ? `${selectedClient.name} Leads` : "Leads and Bookings";
  const pageDescription = selectedClient
    ? "Client-specific GHL opportunity performance, source mix, and won-opportunity conversion from Supabase."
    : "Agency-wide GHL opportunity performance, source mix, and won-opportunity conversion from Supabase.";

  return (
    <div className="space-y-6">
      <PageHeader title={pageTitle} description={pageDescription} />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <DateRangeFilter
          preset={dateFilter.preset}
          customStart={dateFilter.customStart}
          customEnd={dateFilter.customEnd}
        />
        <ClientSelectFilter
          value={selectedClient?.id ?? "all"}
          clients={clients.map((client) => ({ id: client.id, name: client.name }))}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total Leads" value={String(totalLeads)} />
        <MetricCard label="Won Leads / Bookings" value={String(totalBookings)} />
        <MetricCard label="Conversion Rate" value={`${conversionRate.toFixed(1)}%`} />
        <MetricCard
          label="Tracked Source Categories"
          value={String(sourceRows.length)}
          hint={selectedClient ? selectedClient.name : "All active clients"}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-2">
        <MetricCard
          label="Selected Client"
          value={selectedClient?.name ?? "All"}
          hint="Use the client dropdown to drill into one account"
        />
        <MetricCard
          label="Date Window"
          value={dateFilter.range.label}
          hint={`${dateFilter.range.startDate.toLocaleDateString()} - ${dateFilter.range.endDate.toLocaleDateString()} (${reportTimeZone})`}
        />
      </div>
      {leadDataResult.tableMissing ? (
        <div className="rounded-[28px] border border-danger/20 bg-danger/6 p-5 shadow-soft">
          <p className="text-sm font-semibold text-danger">Raw GHL leads table is missing in the live Supabase project.</p>
          <p className="mt-2 text-sm text-foreground/72">
            This page needs `public.ghl_leads` to show per-client totals, source categories, and date-filtered opportunity details.
          </p>
        </div>
      ) : null}
      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Lead Sources</h2>
          <p className="text-sm text-foreground/65">
            Source-wise opportunity creation and won-opportunity performance grouped from GoHighLevel.
          </p>
        </div>
        <SimpleTable
          columns={["Source", "Leads", "Bookings (Won Leads)", "Conversion", "Share Of All Leads"]}
          rows={sourceRows.map((row) => [
            row.source,
            row.leads,
            row.bookings,
            `${row.conversionRate.toFixed(1)}%`,
            `${totalLeads ? ((row.leads / totalLeads) * 100).toFixed(1) : "0.0"}%`
          ])}
        />
      </div>
      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">Daily Opportunity Performance</h2>
          <p className="text-sm text-foreground/65">
            Leads are grouped by opportunity created date, and won opportunities use won rows when available, otherwise won lead rows.
          </p>
        </div>
        <SimpleTable
          columns={["Date", "Leads Created", "Won Opportunities", "Conversion"]}
          rows={buildDailyRows(filteredLeads, filteredBookings, reportTimeZone)}
        />
      </div>
    </div>
  );
}
