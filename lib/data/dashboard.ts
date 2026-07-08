import { cache } from "react";
import { unstable_noStore as noStore } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import {
  getDateRangeFromPreset,
  isDateWithinRange,
  parseDateValue,
  shiftRangeBack
} from "@/lib/dates";
import type { AdsFDataRow, GhlBooking, Client, ClientPerformanceSummary, DashboardMetrics, GhlLead, GhlFDataRow, Profile, RevenueRule } from "@/lib/types";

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

function safeString(value: string | null | undefined, fallback = "Unknown") {
  return value?.trim() || fallback;
}

function normalizeClientName(value: string | null | undefined) {
  return safeString(value, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function namesLikelyMatch(left: string | null | undefined, right: string | null | undefined) {
  const normalizedLeft = normalizeClientName(left);
  const normalizedRight = normalizeClientName(right);

  if (!normalizedLeft || !normalizedRight) {
    return false;
  }

  return (
    normalizedLeft === normalizedRight ||
    normalizedLeft.includes(normalizedRight) ||
    normalizedRight.includes(normalizedLeft)
  );
}

function resolveClientNameMatch(clientNames: string[], rawClientName: string | null | undefined) {
  const exactMatch = clientNames.find((clientName) => normalizeClientName(clientName) === normalizeClientName(rawClientName));
  if (exactMatch) {
    return exactMatch;
  }

  return clientNames.find((clientName) => namesLikelyMatch(clientName, rawClientName)) ?? safeString(rawClientName);
}

export const getActiveClients = cache(async function getActiveClients() {
  noStore();
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("clients").select("*").order("name");

  if (error) {
    throw new Error(`Failed to load clients: ${error.message}`);
  }

  const clients = (data ?? []) as Client[];

  return clients.filter((client) => !client.status || client.status === "active");
});

export async function getClientNameFromProfile(profile: Profile) {
  if (!profile.client_id) {
    return null;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("clients")
    .select("name")
    .eq("id", profile.client_id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to resolve client name: ${error.message}`);
  }

  return data?.name ?? null;
}

export const getAdsFData = cache(async function getAdsFData(clientName?: string) {
  noStore();
  const supabase = createSupabaseAdminClient();
  let query = supabase
    .from("ads_fdata")
    .select("*")
    .order("id", { ascending: false })
    .limit(clientName ? 200 : 500);

  if (clientName) {
    query = query.eq("client_name", clientName);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to load ads_fdata: ${error.message}`);
  }

  return (data ?? []) as AdsFDataRow[];
});

export const getGhlFData = cache(async function getGhlFData(clientName?: string) {
  noStore();
  const supabase = createSupabaseAdminClient();
  let query = supabase.from("ghl_fdata").select("*").order("snapshot_date", { ascending: false }).order("client_name");

  if (clientName) {
    query = query.eq("client_name", clientName);
  }

  const { data, error } = await query;

  if (error) {
    // Keep pages usable until the table is created.
    if (error.message.includes("schema cache")) {
      return [] as GhlFDataRow[];
    }

    throw new Error(`Failed to load ghl_fdata: ${error.message}`);
  }

  return (data ?? []) as GhlFDataRow[];
});

export const getGhlBookingsData = cache(async function getGhlBookingsData() {
  noStore();
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("ghl_bookings").select("*").order("booked_at", { ascending: false });

  if (error) {
    if (error.message.includes("schema cache") || error.message.includes("relation")) {
      return [] as GhlBooking[];
    }

    throw new Error(`Failed to load ghl_bookings: ${error.message}`);
  }

  return (data ?? []) as GhlBooking[];
});

export async function getGhlLeadsData() {
  const result = await getGhlLeadsDataResult();
  return result.rows;
}

export const getGhlLeadsDataResult = cache(async function getGhlLeadsDataResult() {
  noStore();
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("ghl_leads").select("*").order("lead_created_at", { ascending: false });

  if (error) {
    if (error.message.includes("schema cache") || error.message.includes("relation")) {
      return {
        rows: [] as GhlLead[],
        tableMissing: true
      };
    }

    throw new Error(`Failed to load ghl_leads: ${error.message}`);
  }

  return {
    rows: (data ?? []) as GhlLead[],
    tableMissing: false
  };
});

export const getRevenueRulesData = cache(async function getRevenueRulesData() {
  noStore();
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("revenue_rules").select("*").order("tag_name");

  if (error) {
    if (error.message.includes("schema cache") || error.message.includes("relation")) {
      return [] as RevenueRule[];
    }

    throw new Error(`Failed to load revenue_rules: ${error.message}`);
  }

  return (data ?? []) as RevenueRule[];
});

export function getAdsRowDate(row: AdsFDataRow) {
  return parseDateValue(row.ad_live_date) ?? parseDateValue(row.date_assigned);
}

export function getGhlRowDate(row: GhlFDataRow) {
  return parseDateValue(row.snapshot_date) ?? parseDateValue(row.created_at);
}

export function getGhlBookingDate(row: GhlBooking) {
  return parseDateValue(row.booked_at) ?? parseDateValue(row.appointment_date) ?? parseDateValue(row.created_at);
}

export function getGhlLeadDate(row: GhlLead) {
  return parseDateValue(row.lead_created_at) ?? parseDateValue(row.created_at);
}

export function filterAdsRowsByRange(adsRows: AdsFDataRow[], range: ReturnType<typeof getDateRangeFromPreset>) {
  return adsRows.filter((row) => isDateWithinRange(getAdsRowDate(row), range));
}

export function filterGhlRowsByRange(ghlRows: GhlFDataRow[], range: ReturnType<typeof getDateRangeFromPreset>, timeZone?: string) {
  return ghlRows.filter((row) => isDateWithinRange(getGhlRowDate(row), range, timeZone));
}

export function filterGhlBookingsByRange(
  bookings: GhlBooking[],
  range: ReturnType<typeof getDateRangeFromPreset>,
  timeZone?: string
) {
  return bookings.filter((row) => isDateWithinRange(getGhlBookingDate(row), range, timeZone));
}

export function filterGhlLeadsByRange(leads: GhlLead[], range: ReturnType<typeof getDateRangeFromPreset>, timeZone?: string) {
  return leads.filter((row) => isDateWithinRange(getGhlLeadDate(row), range, timeZone));
}

function average(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function sumEstimatedRevenue(rows: GhlFDataRow[]) {
  return rows.reduce((sum, row) => sum + numberOrZero(row.estimated_revenue), 0);
}

function sumGhlLeads(rows: GhlFDataRow[]) {
  return rows.reduce((sum, row) => sum + numberOrZero(row.total_leads), 0);
}

function sumGhlBookings(rows: GhlFDataRow[]) {
  return rows.reduce((sum, row) => sum + numberOrZero(row.total_bookings), 0);
}

function weightedConversionRate(rows: GhlFDataRow[]) {
  const totalLeads = sumGhlLeads(rows);
  const totalBookings = sumGhlBookings(rows);

  return totalLeads ? (totalBookings / totalLeads) * 100 : 0;
}

function isWonLeadStatus(status: string | null | undefined) {
  const value = (status ?? "").trim().toLowerCase();
  return value === "won" || value === "closed won";
}

function getLeadIdentity(lead: GhlLead) {
  return lead.ghl_opportunity_id || lead.lead_key || lead.ghl_contact_id;
}

function getBookingIdentity(booking: GhlBooking) {
  return booking.ghl_opportunity_id || booking.ghl_contact_id;
}

export function countWonOpportunities(ghlLeads: GhlLead[], ghlBookings: GhlBooking[] = []) {
  const ids = new Set<string>();

  for (const booking of ghlBookings) {
    const id = getBookingIdentity(booking);
    if (id) {
      ids.add(id);
    }
  }

  for (const lead of ghlLeads) {
    if (!isWonLeadStatus(lead.status)) {
      continue;
    }

    const id = getLeadIdentity(lead);
    if (id) {
      ids.add(id);
    }
  }

  return ids.size;
}

export function calculateMetricsFromLiveData(
  adsRows: AdsFDataRow[],
  ghlLeads: GhlLead[],
  ghlBookings: GhlBooking[] = []
): DashboardMetrics {
  const totalSpend = adsRows.reduce((sum, row) => sum + numberOrZero(row.ad_spend), 0);
  const totalClicks = adsRows.reduce((sum, row) => sum + numberOrZero(row.ad_clicks), 0);
  const averageCtr = average(adsRows.map((row) => numberOrZero(row.ad_ctr)).filter((value) => value > 0));
  const averageCpc = totalClicks ? totalSpend / totalClicks : 0;
  const totalLeads = ghlLeads.length;
  const totalBookings = countWonOpportunities(ghlLeads, ghlBookings);

  return {
    totalLeads,
    totalBookings,
    conversionRate: totalLeads ? (totalBookings / totalLeads) * 100 : 0,
    totalSpend,
    totalClicks,
    averageCtr,
    averageCpc,
    estimatedRevenue: 0,
    missingRevenueRuleCount: 0
  };
}

function calculateHealthScoreForClient(
  clientAds: AdsFDataRow[],
  clientGhlLeads: GhlLead[],
  clientGhlBookings: GhlBooking[],
  averageCurrentLeadVolume: number,
  benchmarkConversionRate: number
) {
  const nowRange = getDateRangeFromPreset("this_month");
  const previousRange = shiftRangeBack(nowRange);
  const currentAds = filterAdsRowsByRange(clientAds, nowRange);
  const previousAds = filterAdsRowsByRange(clientAds, previousRange);
  const currentGhlLeads = filterGhlLeadsByRange(clientGhlLeads, nowRange);
  const previousGhlLeads = filterGhlLeadsByRange(clientGhlLeads, previousRange);
  const currentGhlBookings = filterGhlBookingsByRange(clientGhlBookings, nowRange);
  const currentSpend = currentAds.reduce((sum, row) => sum + numberOrZero(row.ad_spend), 0);
  const previousSpend = previousAds.reduce((sum, row) => sum + numberOrZero(row.ad_spend), 0);
  const currentLeads = currentGhlLeads.length;
  const previousLeads = previousGhlLeads.length;
  const currentCpl = currentLeads ? currentSpend / currentLeads : 0;
  const previousCpl = previousLeads ? previousSpend / previousLeads : 0;
  const currentBookings = countWonOpportunities(currentGhlLeads, currentGhlBookings);
  const currentConversionRate = currentLeads ? (currentBookings / currentLeads) * 100 : 0;

  let cplTrendScore = 24;
  if (previousLeads > 0 && currentLeads > 0 && previousSpend > 0 && currentSpend > 0) {
    const change = (currentCpl - previousCpl) / previousCpl;
    if (change <= -0.1) cplTrendScore = 35;
    else if (change <= 0.1) cplTrendScore = 24;
    else if (change <= 0.3) cplTrendScore = 14;
    else cplTrendScore = 6;
  }

  let leadVolumeScore = 20;
  if (averageCurrentLeadVolume > 0) {
    if (currentLeads >= averageCurrentLeadVolume) leadVolumeScore = 30;
    else if (currentLeads >= averageCurrentLeadVolume * 0.75) leadVolumeScore = 22;
    else if (currentLeads >= averageCurrentLeadVolume * 0.4) leadVolumeScore = 12;
    else leadVolumeScore = 4;
  }

  let conversionScore = 20;
  if (benchmarkConversionRate > 0 && currentLeads > 0) {
    const delta = currentConversionRate - benchmarkConversionRate;
    if (delta >= 5) conversionScore = 35;
    else if (delta >= 0) conversionScore = 24;
    else if (delta >= -5) conversionScore = 14;
    else conversionScore = 6;
  }

  const healthScore = Math.max(0, Math.min(100, cplTrendScore + leadVolumeScore + conversionScore));
  let healthStatus = "critical";
  if (healthScore >= 75) healthStatus = "healthy";
  else if (healthScore >= 55) healthStatus = "watchlist";
  else if (healthScore >= 35) healthStatus = "at_risk";

  return { healthScore, healthStatus };
}

export function summarizeClientPerformance(
  clients: Client[],
  adsRows: AdsFDataRow[],
  ghlLeads: GhlLead[],
  ghlBookings: GhlBooking[] = []
) {
  const clientNames = clients.map((client) => client.name);
  const adsByClient = new Map<string, AdsFDataRow[]>();

  for (const row of adsRows) {
    const key = resolveClientNameMatch(clientNames, row.client_name);
    const current = adsByClient.get(key) ?? [];
    current.push(row);
    adsByClient.set(key, current);
  }

  const leadsByClient = new Map<string, GhlLead[]>();
  for (const row of ghlLeads) {
    const current = leadsByClient.get(row.client_id) ?? [];
    current.push(row);
    leadsByClient.set(row.client_id, current);
  }

  const bookingsByClient = new Map<string, GhlBooking[]>();
  for (const row of ghlBookings) {
    const current = bookingsByClient.get(row.client_id) ?? [];
    current.push(row);
    bookingsByClient.set(row.client_id, current);
  }

  const nowRange = getDateRangeFromPreset("this_month");
  const currentLeadVolumes = clients
    .map((client) => filterGhlLeadsByRange(leadsByClient.get(client.id) ?? [], nowRange).length)
    .filter((value) => value > 0);
  const averageCurrentLeadVolume = average(currentLeadVolumes);
  const currentGhlLeadsAcrossClients = filterGhlLeadsByRange(ghlLeads, nowRange);
  const benchmarkBookingsAcrossClients = countWonOpportunities(
    currentGhlLeadsAcrossClients,
    filterGhlBookingsByRange(ghlBookings, nowRange)
  );
  const benchmarkConversionRate = currentGhlLeadsAcrossClients.length
    ? (benchmarkBookingsAcrossClients / currentGhlLeadsAcrossClients.length) * 100
    : 0;

  return clients.map((client): ClientPerformanceSummary => {
    const clientAds = adsByClient.get(client.name) ?? [];
    const clientGhlLeads = leadsByClient.get(client.id) ?? [];
    const clientGhlBookings = bookingsByClient.get(client.id) ?? [];
    const leads = clientGhlLeads.length;
    const bookings = countWonOpportunities(clientGhlLeads, clientGhlBookings);
    const spend = clientAds.reduce((sum, row) => sum + numberOrZero(row.ad_spend), 0);
    const clicks = clientAds.reduce((sum, row) => sum + numberOrZero(row.ad_clicks), 0);
    const health = calculateHealthScoreForClient(
      clientAds,
      clientGhlLeads,
      clientGhlBookings,
      averageCurrentLeadVolume,
      benchmarkConversionRate
    );

    return {
      clientId: client.id,
      clientName: client.name,
      spend,
      clicks,
      leads,
      bookings,
      conversionRate: leads ? (bookings / leads) * 100 : 0,
      averageCtr: average(clientAds.map((row) => numberOrZero(row.ad_ctr)).filter((value) => value > 0)),
      averageCpc: clicks ? spend / clicks : 0,
      costPerLead: leads ? spend / leads : 0,
      estimatedRevenue: 0,
      healthScore: health.healthScore,
      healthStatus: health.healthStatus,
      finalFile: clientAds[0]?.final_file ?? null,
      campaign: clientAds[0]?.ad_campaign ?? null
    };
  });
}

export async function syncClientHealthStatuses(summaries: ClientPerformanceSummary[]) {
  const supabase = createSupabaseAdminClient();
  await Promise.all(
    summaries
      .filter((summary) => summary.clientId)
      .map((summary) =>
        supabase
          .from("clients")
          .update({
            health_status: summary.healthStatus,
            health_score: summary.healthScore
          })
          .eq("id", summary.clientId!)
      )
  );
}
