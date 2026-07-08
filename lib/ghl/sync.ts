import { getGhlPrivateIntegrationToken } from "@/lib/ghl/config";
import { decryptGhlToken, hasGhlTokenEncryptionKey } from "@/lib/ghl/secrets";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { ClientGhlIntegration } from "@/lib/types";

const GHL_API_BASE = "https://services.leadconnectorhq.com";
const DATE_BUCKET_FALLBACK = "unknown";

function getArray<T>(value: unknown, fallbackKey?: string) {
  if (Array.isArray(value)) {
    return value as T[];
  }

  if (fallbackKey && value && typeof value === "object" && Array.isArray((value as Record<string, unknown>)[fallbackKey])) {
    return (value as Record<string, unknown>)[fallbackKey] as T[];
  }

  return [];
}

function normalizeText(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

function isWonOpportunity(
  opportunity: Record<string, unknown>,
  stageNameById: Map<string, string>
) {
  const status = normalizeText(String(opportunity.status ?? ""));
  const opportunityStatus = normalizeText(String(opportunity.opportunityStatus ?? ""));
  const stageId = String(opportunity.pipelineStageId ?? opportunity.pipelineStageUId ?? "");
  const stageName = normalizeText(
    stageNameById.get(stageId) ??
      String(opportunity.pipelineStageName ?? opportunity.pipelineStage ?? opportunity.stageName ?? "")
  );
  const statusText = [status, opportunityStatus, stageName].filter(Boolean).join(" ");
  return statusText.includes("won") || statusText.includes("closed won") || statusText.includes("closedwon");
}

function getDateBucket(value: unknown) {
  const raw = String(value ?? "");
  if (!raw) {
    return DATE_BUCKET_FALLBACK;
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return DATE_BUCKET_FALLBACK;
  }

  return parsed.toISOString().slice(0, 10);
}

function extractOpportunityTags(opportunity: Record<string, unknown>) {
  const directTags = Array.isArray(opportunity.tags) ? opportunity.tags : [];
  const contactTags = Array.isArray((opportunity.contact as Record<string, unknown> | undefined)?.tags)
    ? ((opportunity.contact as Record<string, unknown>).tags as unknown[])
    : [];
  const relationTags = getArray<Record<string, unknown>>(opportunity.relations).flatMap((relation) =>
    Array.isArray(relation.tags) ? relation.tags : []
  );

  return [...directTags, ...contactTags, ...relationTags]
    .map((tag) => String(tag))
    .filter(Boolean);
}

function getContactId(opportunity: Record<string, unknown>) {
  return String(
    opportunity.contactId ??
      (opportunity.contact as Record<string, unknown> | undefined)?.id ??
      (opportunity.contact as Record<string, unknown> | undefined)?.contactId ??
      ""
  );
}

function getOpportunityId(opportunity: Record<string, unknown>, fallbackSeed: string) {
  const explicitId = getFirstString(opportunity.id, opportunity.opportunityId);
  if (explicitId) {
    return explicitId;
  }

  return fallbackSeed;
}

function getFirstString(...values: unknown[]) {
  for (const value of values) {
    const normalized = String(value ?? "").trim();
    if (normalized) {
      return normalized;
    }
  }

  return null;
}

function getSourceTokens(...values: unknown[]) {
  return values
    .flatMap((value) => String(value ?? "").split(/[^a-zA-Z0-9]+/))
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
}

function includesAny(tokens: string[], candidates: string[]) {
  return candidates.some((candidate) => tokens.includes(candidate));
}

function deriveDetailedSourceCategory(...values: unknown[]) {
  const tokens = getSourceTokens(...values);

  if (!tokens.length) {
    return null;
  }

  const hasFacebook = includesAny(tokens, ["facebook", "fb"]);
  const hasInstagram = includesAny(tokens, ["instagram", "ig"]);
  const hasGoogle = includesAny(tokens, ["google", "gmb"]);
  const hasYoutube = includesAny(tokens, ["youtube"]);
  const hasLeadForm = includesAny(tokens, ["lead", "leadform", "form", "instant"]);
  const hasMessenger = includesAny(tokens, ["messenger", "message"]);
  const hasDm = includesAny(tokens, ["dm", "direct"]);
  const hasWebsite = includesAny(tokens, ["website", "web", "conversion"]);
  const hasCall = includesAny(tokens, ["call", "calling"]);
  const hasProfile = includesAny(tokens, ["profile"]);
  const hasSearch = includesAny(tokens, ["search"]);
  const hasLsa = includesAny(tokens, ["lsa", "localserviceads", "localservice"]);
  const hasMaps = includesAny(tokens, ["maps"]);
  const hasDisplay = includesAny(tokens, ["display"]);
  const hasPmax = includesAny(tokens, ["pmax", "performancemax", "performance", "max"]);

  if (hasYoutube) {
    return "youtube_ad";
  }

  if (hasGoogle) {
    if (hasLsa) return "google_lsa";
    if (hasMaps) return "google_maps";
    if (hasPmax) return "google_performance_max";
    if (hasDisplay) return "google_display_ad";
    if (hasCall) return "google_call_ad";
    if (hasSearch) return "google_search_ad";
    return "google_search_ad";
  }

  if (hasFacebook || hasInstagram) {
    if (hasInstagram && hasProfile) return "instagram_profile_lead";
    if (hasFacebook && hasCall) return "facebook_call_ad";
    if (hasInstagram && (hasDm || hasMessenger)) return "instagram_dm_ad";
    if (hasFacebook && hasMessenger) return "facebook_messenger_ad";
    if (hasInstagram && hasWebsite) return "instagram_website_conversion";
    if (hasFacebook && hasWebsite) return "facebook_website_conversion";
    if (hasInstagram && hasLeadForm) return "instagram_lead_form";
    if (hasFacebook && hasLeadForm) return "facebook_lead_form";
    if (hasInstagram) return "instagram_lead_form";
    if (hasFacebook) return "facebook_lead_form";
  }

  if (hasLeadForm) {
    return "lead_form";
  }

  return "other";
}

function getContactSource(contact: Record<string, unknown>) {
  const additionalProperties = (contact.additionalProperties as Record<string, unknown> | undefined) ?? {};

  return deriveDetailedSourceCategory(
    contact.source,
    contact.attributionSource,
    contact.medium,
    contact.type,
    additionalProperties.source,
    additionalProperties.medium,
    additionalProperties.type,
    additionalProperties.utmSource,
    additionalProperties.utmMedium,
    additionalProperties.utmCampaign,
    additionalProperties.referrer
  );
}

function getOpportunitySource(opportunity: Record<string, unknown>) {
  const contact = (opportunity.contact as Record<string, unknown> | undefined) ?? {};
  const contactAdditionalProperties =
    (contact.additionalProperties as Record<string, unknown> | undefined) ?? {};
  const opportunityAdditionalProperties =
    (opportunity.additionalProperties as Record<string, unknown> | undefined) ?? {};

  return deriveDetailedSourceCategory(
    opportunity.source,
    opportunity.attributionSource,
    opportunity.medium,
    opportunity.type,
    opportunityAdditionalProperties.source,
    opportunityAdditionalProperties.medium,
    opportunityAdditionalProperties.type,
    opportunityAdditionalProperties.utmSource,
    opportunityAdditionalProperties.utmMedium,
    contact.source,
    contact.attributionSource,
    contact.medium,
    contact.type,
    contactAdditionalProperties.source,
    contactAdditionalProperties.medium,
    contactAdditionalProperties.type,
    contactAdditionalProperties.utmSource,
    contactAdditionalProperties.utmMedium,
    contactAdditionalProperties.utmCampaign
  );
}

function estimateRevenueFromTags(tags: string[]) {
  return tags.reduce((sum, tag) => {
    const matches = tag.match(/\d+(?:\.\d+)?/g) ?? [];
    return (
      sum +
      matches.reduce((tagSum, match) => {
        const value = Number(match);
        return Number.isFinite(value) ? tagSum + value : tagSum;
      }, 0)
    );
  }, 0);
}

async function fetchGhlResource(
  path: string,
  options: RequestInit
) {
  const response = await fetch(`${GHL_API_BASE}${path}`, {
    ...options,
    cache: "no-store"
  });

  return {
    ok: response.ok,
    payload: response.ok ? await response.json() : { error: await response.text() }
  };
}

async function fetchAllContactsForLocation(headers: Record<string, string>, locationId: string) {
  const contacts: Record<string, unknown>[] = [];
  let nextPageUrl = `${GHL_API_BASE}/contacts/?locationId=${encodeURIComponent(locationId)}&limit=100`;

  while (nextPageUrl) {
    const response = await fetch(nextPageUrl, {
      method: "GET",
      headers,
      cache: "no-store"
    });

    const payload = response.ok ? await response.json() : { error: await response.text() };

    if (!response.ok) {
      throw new Error(`Failed to fetch contacts: ${String((payload as { error?: string }).error ?? "Unknown error")}`);
    }

    contacts.push(...getArray<Record<string, unknown>>(payload, "contacts"));
    const meta = (payload as Record<string, unknown>).meta as Record<string, unknown> | undefined;
    nextPageUrl = typeof meta?.nextPageUrl === "string" ? meta.nextPageUrl : "";
  }

  return contacts;
}

async function fetchAllOpportunitiesForLocation(headers: Record<string, string>, locationId: string) {
  const opportunities: Record<string, unknown>[] = [];
  let page = 1;
  const limit = 100;

  while (true) {
    const response = await fetchGhlResource(`/opportunities/search`, {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ locationId, page, limit })
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch opportunities: ${String((response.payload as { error?: string }).error ?? "Unknown error")}`);
    }

    const pageItems = getArray<Record<string, unknown>>(response.payload, "opportunities");
    opportunities.push(...pageItems);

    if (pageItems.length < limit) {
      break;
    }

    page += 1;
  }

  return opportunities;
}

async function writeSyncLog(
  supabase: ReturnType<typeof createSupabaseAdminClient>,
  log: {
    client_id: string | null;
    source: string;
    status: string;
    message: string;
    metadata?: Record<string, unknown>;
  }
) {
  await supabase.from("sync_logs").insert({
    client_id: log.client_id,
    source: log.source,
    status: log.status,
    message: log.message,
    started_at: new Date().toISOString(),
    finished_at: new Date().toISOString(),
    metadata: log.metadata ?? {}
  });
}

async function getClientIntegrations(supabase: ReturnType<typeof createSupabaseAdminClient>) {
  const { data, error } = await supabase
    .from("client_ghl_integrations")
    .select("*")
    .eq("is_active", true);

  if (error) {
    if (error.message.includes("schema cache") || error.message.includes("relation")) {
      return [] as ClientGhlIntegration[];
    }

    throw new Error(`Failed to load client_ghl_integrations: ${error.message}`);
  }

  return (data ?? []) as ClientGhlIntegration[];
}

export interface GhlSyncFilters {
  clientId?: string | null;
  locationId?: string | null;
  clientName?: string | null;
  maxClients?: number | null;
}

export async function runGhlSync(requestFilters: GhlSyncFilters = {}) {
  const sharedFallbackToken = getGhlPrivateIntegrationToken();

  if (!sharedFallbackToken && !hasGhlTokenEncryptionKey()) {
    throw new Error("Missing GHL credentials configuration. Set GHL_PRIVATE_INTEGRATION_TOKEN or GHL_TOKEN_ENCRYPTION_KEY.");
  }

  const supabase = createSupabaseAdminClient();
  const { data: clients, error: clientError } = await supabase.from("clients").select("*").order("name");

  if (clientError) {
    throw new Error(clientError.message);
  }

  const integrations = await getClientIntegrations(supabase);
  const integrationByClientId = new Map(integrations.map((integration) => [integration.client_id, integration]));
  let activeClients = (clients ?? []).filter(
    (client) =>
      !("status" in client) || !client.status || client.status === "active"
  );

  if (requestFilters.clientId) {
    activeClients = activeClients.filter((client) => String(client.id) === requestFilters.clientId);
  }

  if (requestFilters.locationId) {
    activeClients = activeClients.filter(
      (client) =>
        String(integrationByClientId.get(String(client.id))?.ghl_location_id ?? client.ghl_location_id ?? "") ===
        requestFilters.locationId
    );
  }

  if (requestFilters.clientName) {
    const requestedName = normalizeText(requestFilters.clientName);
    activeClients = activeClients.filter((client) => normalizeText(String(client.name ?? "")) === requestedName);
  }

  if (requestFilters.maxClients) {
    activeClients = activeClients.slice(0, requestFilters.maxClients);
  }

  if (!activeClients.length) {
    throw new Error("No active clients with matching GHL configuration found.");
  }

  const results: Array<Record<string, unknown>> = [];

  for (const client of activeClients) {
    const integration = integrationByClientId.get(String(client.id));
    const locationId = String(integration?.ghl_location_id ?? client.ghl_location_id ?? "");
    const token = integration?.ghl_token_encrypted
      ? await decryptGhlToken(integration.ghl_token_encrypted)
      : sharedFallbackToken;

    if (!locationId) {
      results.push({
        client_id: client.id,
        client_name: client.name,
        status: "skipped",
        error: "Missing GHL location ID."
      });
      continue;
    }

    if (!token) {
      results.push({
        client_id: client.id,
        client_name: client.name,
        ghl_location_id: locationId,
        status: "skipped",
        error: "Missing GHL private integration token for this client."
      });
      continue;
    }

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        Version: "2021-07-28",
        Accept: "application/json"
      };

      const [contacts, opportunities, pipelineStagesRes] = await Promise.all([
        fetchAllContactsForLocation(headers, locationId),
        fetchAllOpportunitiesForLocation(headers, locationId),
        fetchGhlResource(`/opportunities/pipelines?locationId=${encodeURIComponent(locationId)}`, {
          method: "GET",
          headers
        })
      ]);

      const pipelines = getArray<Record<string, unknown>>(pipelineStagesRes.payload, "pipelines");
      const stageNameById = new Map<string, string>();
      const contactTagsById = new Map<string, string[]>();

      for (const pipeline of pipelines) {
        const stages = getArray<Record<string, unknown>>(pipeline.stages);

        for (const stage of stages) {
          const stageId = String(stage.id ?? "");
          const stageName = String(stage.name ?? "");

          if (stageId) {
            stageNameById.set(stageId, stageName);
          }
        }
      }

      for (const contact of contacts) {
        const contactId = String(contact.id ?? contact.contactId ?? "");
        if (!contactId) {
          continue;
        }

        const tags = Array.isArray(contact.tags) ? contact.tags.map((tag) => String(tag)).filter(Boolean) : [];
        contactTagsById.set(contactId, tags);
      }

      const leadBuckets = new Map<string, { totalLeads: number; totalBookings: number; estimatedRevenue: number }>();
      const leadRows = [];
      const bookingRows = [];
      for (const [index, opportunity] of opportunities.entries()) {
        const contactId = getContactId(opportunity);
        const stageId = String(opportunity.pipelineStageId ?? opportunity.pipelineStageUId ?? "");
        const pipelineStage = stageNameById.get(stageId) ?? String(opportunity.status ?? "lead");
        const opportunityTags = Array.from(
          new Set([...extractOpportunityTags(opportunity), ...(contactTagsById.get(contactId) ?? [])])
        );
        const opportunityId = getOpportunityId(
          opportunity,
          `${locationId}-${contactId || "no-contact"}-${String(opportunity.createdAt ?? opportunity.dateAdded ?? index)}`
        );
        const leadCreatedAt = getFirstString(
          opportunity.createdAt,
          opportunity.dateAdded,
          (opportunity.contact as Record<string, unknown> | undefined)?.dateAdded,
          (opportunity.contact as Record<string, unknown> | undefined)?.createdAt
        );
        const leadBucket = getDateBucket(leadCreatedAt);
        const wonOpportunity = isWonOpportunity(opportunity, stageNameById);
        const contact = (opportunity.contact as Record<string, unknown> | undefined) ?? {};

        leadRows.push({
          client_id: client.id as string,
          lead_key: opportunityId,
          ghl_contact_id: contactId || `missing-contact-${opportunityId}`,
          ghl_opportunity_id: opportunityId,
          lead_name: getFirstString(
            contact.name,
            `${String(contact.firstName ?? "").trim()} ${String(contact.lastName ?? "").trim()}`.trim()
          ),
          email: getFirstString(contact.email),
          phone: getFirstString(contact.phone),
          source: getFirstString(getOpportunitySource(opportunity), getContactSource(contact)),
          campaign_name: getFirstString(opportunity.name, String(opportunity.pipelineName ?? "")),
          status: getFirstString(opportunity.status, opportunity.opportunityStatus, pipelineStage, "open"),
          tags: opportunityTags,
          lead_created_at: leadCreatedAt
        });

        if (leadBucket !== DATE_BUCKET_FALLBACK) {
          const current = leadBuckets.get(leadBucket) ?? { totalLeads: 0, totalBookings: 0, estimatedRevenue: 0 };
          current.totalLeads += 1;
          if (wonOpportunity) {
            current.totalBookings += 1;
            current.estimatedRevenue += estimateRevenueFromTags(opportunityTags);
          }
          leadBuckets.set(leadBucket, current);
        }

        if (!wonOpportunity) {
          continue;
        }

        const bookedAt =
          getFirstString(
            opportunity.lastStageChangeAt,
            opportunity.lastStatusChangeAt,
            opportunity.updatedAt,
            opportunity.createdAt
          ) ?? null;
        const appointmentDate =
          getFirstString(
            opportunity.appointmentDate,
            opportunity.dateAdded,
            opportunity.calendarEventStartTime,
            opportunity.startTime
          ) ?? null;

        bookingRows.push({
          client_id: client.id as string,
          ghl_contact_id: contactId || `missing-contact-${opportunityId}`,
          ghl_opportunity_id: opportunityId,
          booking_status: String(opportunity.status ?? "won"),
          appointment_date: appointmentDate,
          booked_at: bookedAt,
          pipeline_stage: pipelineStage,
          tags: opportunityTags
        });
      }

      const snapshotRows = Array.from(leadBuckets.entries()).map(([snapshotDate, summary]) => {
        const totalLeads = summary.totalLeads;
        const totalBookings = summary.totalBookings;
        const conversionRate = totalLeads ? (totalBookings / totalLeads) * 100 : 0;

        return {
          client_name: client.name as string,
          snapshot_date: snapshotDate,
          total_leads: totalLeads,
          total_bookings: totalBookings,
          conversion_rate: conversionRate,
          estimated_revenue: summary.estimatedRevenue,
          source_location_id: locationId
        };
      });

      const totalLeads = snapshotRows.reduce((sum, row) => sum + row.total_leads, 0);
      const totalBookings = snapshotRows.reduce((sum, row) => sum + row.total_bookings, 0);
      const totalEstimatedRevenue = snapshotRows.reduce((sum, row) => sum + row.estimated_revenue, 0);
      const conversionRate = totalLeads ? (totalBookings / totalLeads) * 100 : 0;
      let ghlLeadsTableMissing = false;

      await supabase.from("ghl_fdata").delete().eq("client_name", String(client.name));
      await supabase.from("ghl_bookings").delete().eq("client_id", String(client.id));
      const { error: clearLeadsError } = await supabase.from("ghl_leads").delete().eq("client_id", String(client.id));

      if (
        clearLeadsError &&
        !clearLeadsError.message.includes("schema cache") &&
        !clearLeadsError.message.includes("relation")
      ) {
        throw new Error(`Failed to clear ghl_leads: ${clearLeadsError.message}`);
      }

      if (snapshotRows.length) {
        const { error: ghlSummaryError } = await supabase.from("ghl_fdata").insert(snapshotRows);

        if (ghlSummaryError) {
          throw new Error(`Failed to insert ghl_fdata: ${ghlSummaryError.message}`);
        }
      }

      if (bookingRows.length) {
        const { error: ghlBookingsError } = await supabase.from("ghl_bookings").insert(bookingRows);

        if (
          ghlBookingsError &&
          !ghlBookingsError.message.includes("schema cache") &&
          !ghlBookingsError.message.includes("relation")
        ) {
          throw new Error(`Failed to insert ghl_bookings: ${ghlBookingsError.message}`);
        }
      }

      if (leadRows.length) {
        const { error: ghlLeadsError } = await supabase.from("ghl_leads").insert(leadRows);

        if (ghlLeadsError) {
          if (
            !ghlLeadsError.message.includes("schema cache") &&
            !ghlLeadsError.message.includes("relation")
          ) {
            throw new Error(`Failed to insert ghl_leads: ${ghlLeadsError.message}`);
          }

          ghlLeadsTableMissing = true;
        }
      }

      await writeSyncLog(supabase, {
        client_id: client.id as string,
        source: "ghl_sync",
        status: "success",
        message: `Synced GHL summary data for ${client.name}.`,
        metadata: {
          ghl_location_id: locationId,
          contacts_ok: true,
          opportunities_ok: true,
          pipeline_stages_ok: pipelineStagesRes.ok,
          contacts_count: totalLeads,
          contacts_fetched: contacts.length,
          opportunities_fetched: opportunities.length,
          opportunities_count: opportunities.length,
          matched_booking_opportunities: totalBookings,
          ghl_leads_table_missing: ghlLeadsTableMissing,
          lead_rows_written: leadRows.length,
          snapshot_rows_written: snapshotRows.length,
          booking_rows_written: bookingRows.length,
          estimated_revenue: totalEstimatedRevenue
        }
      });

      results.push({
        client_id: client.id,
        client_name: client.name,
        ghl_location_id: locationId,
        status: "success",
        total_leads: totalLeads,
        total_bookings: totalBookings,
        conversion_rate: conversionRate,
        estimated_revenue: totalEstimatedRevenue,
        contacts_fetched: contacts.length,
        opportunities_fetched: opportunities.length,
        ghl_leads_table_missing: ghlLeadsTableMissing,
        lead_rows_written: leadRows.length,
        snapshot_rows_written: snapshotRows.length,
        booking_rows_written: bookingRows.length
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown sync error";

      await writeSyncLog(supabase, {
        client_id: client.id as string,
        source: "ghl_sync",
        status: "error",
        message,
        metadata: {
          ghl_location_id: locationId
        }
      });

      results.push({
        client_id: client.id,
        client_name: client.name,
        ghl_location_id: locationId,
        status: "error",
        error: message
      });
    }
  }

  return {
    ok: true,
    message: "Backend-only GHL sync completed.",
    token_source: integrations.length ? "client_ghl_integrations + fallback env support" : "process.env.GHL_PRIVATE_INTEGRATION_TOKEN",
    summary: {
      active_clients_considered: clients?.length ?? 0,
      clients_with_location_ids: activeClients.length,
      filters: requestFilters,
      results
    }
  };
}
