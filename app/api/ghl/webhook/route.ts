import { NextRequest, NextResponse } from "next/server";
import { normalizeGhlWebhookEvent } from "@/lib/ghl/normalize";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

function extractLocationId(payload: Record<string, unknown>) {
  return (
    String(
      payload.locationId ??
        payload.location_id ??
        (payload.location as Record<string, unknown> | undefined)?.id ??
        ""
    ) || null
  );
}

export async function POST(request: NextRequest) {
  const payload = (await request.json()) as Record<string, unknown>;
  const locationId = extractLocationId(payload);

  if (!locationId) {
    return NextResponse.json({ ok: false, error: "Webhook payload is missing location ID." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  let client: { id: string; name: string; ghl_location_id?: string | null } | null = null;
  let error: { message: string } | null = null;

  const integrationLookup = await supabase
    .from("client_ghl_integrations")
    .select("client_id, ghl_location_id, clients!inner(id, name)")
    .eq("ghl_location_id", locationId)
    .maybeSingle();

  if (!integrationLookup.error && integrationLookup.data) {
    const integrationClients = integrationLookup.data.clients as Array<{ id: string; name: string }>;
    const integrationClient = integrationClients[0];

    if (!integrationClient) {
      return NextResponse.json({ ok: false, error: "Unknown location ID." }, { status: 404 });
    }

    client = {
      id: integrationClient.id,
      name: integrationClient.name,
      ghl_location_id: integrationLookup.data.ghl_location_id as string
    };
  } else {
    const fallbackLookup = await supabase
      .from("clients")
      .select("id, name, ghl_location_id")
      .eq("ghl_location_id", locationId)
      .maybeSingle();

    client = (fallbackLookup.data as typeof client) ?? null;
    error = fallbackLookup.error ? { message: fallbackLookup.error.message } : integrationLookup.error ? { message: integrationLookup.error.message } : null;
  }

  if (error) {
    if (error.message.includes("ghl_location_id") || error.message.includes("client_ghl_integrations")) {
      return NextResponse.json(
        {
          ok: false,
          error: "The GHL integration mapping tables are not available yet. Apply the live GHL setup SQL first."
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  if (!client) {
    await supabase.from("sync_logs").insert({
      client_id: null,
      source: "ghl_webhook",
      status: "error",
      message: `No client matched GHL location ID ${locationId}.`,
      started_at: new Date().toISOString(),
      finished_at: new Date().toISOString(),
      metadata: payload
    });

    return NextResponse.json({ ok: false, error: "Unknown location ID." }, { status: 404 });
  }

  const normalized = normalizeGhlWebhookEvent(client.id as string, payload);

  await supabase.from("sync_logs").insert({
    client_id: client.id as string,
    source: "ghl_webhook",
    status: "success",
    message: `Processed webhook for ${client.name}.`,
    started_at: new Date().toISOString(),
    finished_at: new Date().toISOString(),
    metadata: normalized
  });

  return NextResponse.json({
    ok: true,
    client_id: client.id,
    ghl_location_id: locationId,
    message: "Webhook received and mapped by location ID."
  });
}
