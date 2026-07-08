import type { GhlBooking, GhlLead } from "@/lib/types";

interface NormalizedGhlSyncPayload {
  leads: Partial<GhlLead>[];
  bookings: Partial<GhlBooking>[];
}

export function normalizeGhlLocationPayload(
  clientId: string,
  locationId: string,
  payload: Record<string, unknown>
): NormalizedGhlSyncPayload {
  return {
    leads: [
      {
        client_id: clientId,
        ghl_contact_id: `placeholder-contact-${locationId}`,
        ghl_opportunity_id: null,
        lead_name: "Placeholder Lead",
        email: null,
        phone: null,
        source: "placeholder-sync",
        campaign_name: null,
        status: "synced_placeholder",
        tags: [],
        lead_created_at: new Date().toISOString()
      }
    ],
    bookings: [],
  };
}

export function normalizeGhlWebhookEvent(clientId: string, payload: Record<string, unknown>) {
  return {
    client_id: clientId,
    event_type: String(payload.type ?? payload.eventType ?? "unknown"),
    payload
  };
}
