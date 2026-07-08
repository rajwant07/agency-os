import { getDateRangeFromPreset } from "@/lib/dates";
import { filterAdsRowsByRange, filterGhlBookingsByRange, filterGhlLeadsByRange, getAdsFData, getActiveClients, getGhlBookingsData, getGhlLeadsData, getRevenueRulesData } from "@/lib/data/dashboard";
import type { AdsFDataRow, Client, GhlBooking, GhlLead, Profile, RevenueRule } from "@/lib/types";

const CLIENT_EMAIL_TO_NAME: Record<string, string> = {
  "owner@tintlab.local": "Tintlab",
  "clienttest@agencyos.local": "Tintlab",
  "clienttest2@agencyos.local": "Tintlab"
};

const CLIENT_ALIAS_OVERRIDES: Record<string, string[]> = {
  Tintlab: ["Tintlab", "Tint lab", "TL", "TINTLAB", "tintlab", "Tint Lab"],
  "Diamond Auto Restoration": ["Diamond Auto Restoration", "Diamond", "DAR"],
  "Sleek Detailing": ["Sleek Detailing", "Sleek", "SD"],
  "JT's Auto Detailing": ["JT Oakdale", "JT Okdale", "JT Auto", "JT Auto Detail", "JTOD"],
  "Cowboy Tint": ["Cowboy Tint", "Cowboy", "CBT"],
  Majestic: ["Majestic", "MAC", "Majestic Auto Custom", "Majestic auto custom", "majestic"],
  MANSORY: ["MANSORY", "Mansory", "MAS"],
  Sossa: ["Sossa", "Sosa", "SO"]
};

const CREATIVE_CODE_OVERRIDES: Record<string, string[]> = {
  Tintlab: ["TL"],
  "Diamond Auto Restoration": ["DAR"],
  "Sleek Detailing": ["SD"],
  "Cowboy Tint": ["CBT"],
  Majestic: ["MAC", "MAJESTIC"],
  MANSORY: ["MAS", "MANSORY"],
  Sossa: ["SO", "SOSSA"]
};

function normalizeText(value: string | null | undefined) {
  return (value ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}

function deriveInitialCode(clientName: string) {
  const code = clientName
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return code.length >= 2 ? code : "";
}

function getClientAliases(client: Client) {
  return unique([client.name, ...(CLIENT_ALIAS_OVERRIDES[client.name] ?? [])]);
}

function getCreativeCodes(client: Client) {
  return unique([deriveInitialCode(client.name), ...(CREATIVE_CODE_OVERRIDES[client.name] ?? [])])
    .map((code) => code.toUpperCase())
    .filter((code) => code.length >= 2);
}

function matchesCreativePattern(videoName: string | null | undefined, codes: string[]) {
  const value = (videoName ?? "").toUpperCase();

  return codes.some((code) =>
    value.startsWith(`${code}_AD_`) ||
    value.startsWith(`TX_${code}_AD_`) ||
    value.startsWith(`TX_${code}_R`) ||
    value.startsWith(`${code}_R`)
  );
}

function rowMatchesClient(row: AdsFDataRow, client: Client) {
  const aliases = getClientAliases(client).map(normalizeText);
  const rowClientName = normalizeText(row.client_name);

  if (rowClientName && aliases.includes(rowClientName)) {
    return true;
  }

  return matchesCreativePattern(row.video_name, getCreativeCodes(client));
}

export async function getClientPortalClient(profile: Profile) {
  const clients = await getActiveClients();

  const explicitClientName = CLIENT_EMAIL_TO_NAME[profile.email.toLowerCase()];
  if (explicitClientName) {
    return clients.find((client) => client.name === explicitClientName) ?? null;
  }

  const normalizedEmail = normalizeText(profile.email);
  const normalizedFullName = normalizeText(profile.full_name);

  return (
    clients.find((client) => {
      const aliases = getClientAliases(client).map(normalizeText);
      return aliases.some((alias) => alias && (normalizedEmail.includes(alias) || normalizedFullName.includes(alias)));
    }) ?? null
  );
}

export async function getClientPortalAdsData(client: Client) {
  const rows = await getAdsFData();
  return rows.filter((row) => rowMatchesClient(row, client));
}

export async function getClientPortalGhlData(client: Client) {
  const rows = await getGhlLeadsData();
  return rows.filter((row) => row.client_id === client.id);
}

export async function getClientPortalBookingsData(client: Client) {
  const rows = await getGhlBookingsData();
  return rows.filter((row) => row.client_id === client.id);
}

export async function getClientPortalRevenueRules(client: Client) {
  const rows = await getRevenueRulesData();
  return rows.filter((row) => !row.client_id || row.client_id === client.id);
}

export function filterClientPortalDataByRange(
  adsRows: AdsFDataRow[],
  ghlRows: GhlLead[],
  bookings: GhlBooking[],
  range: ReturnType<typeof getDateRangeFromPreset>,
  timeZone?: string
) {
  return {
    adsRows: filterAdsRowsByRange(adsRows, range),
    ghlRows: filterGhlLeadsByRange(ghlRows, range, timeZone),
    bookings: filterGhlBookingsByRange(bookings, range, timeZone)
  };
}
