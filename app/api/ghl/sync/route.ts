import { NextResponse } from "next/server";
import { isAuthorizedGhlSyncRequest } from "@/lib/ghl/config";
import { runGhlSync } from "@/lib/ghl/sync";

async function readSyncRequest(request: Request) {
  const url = new URL(request.url);
  const contentType = request.headers.get("content-type") ?? "";
  let body: Record<string, unknown> = {};

  if (contentType.includes("application/json")) {
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      body = {};
    }
  }

  const getString = (...values: unknown[]) => {
    for (const value of values) {
      const normalized = String(value ?? "").trim();
      if (normalized) {
        return normalized;
      }
    }

    return null;
  };

  const getNumber = (...values: unknown[]) => {
    for (const value of values) {
      const parsed = Number(value);
      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed;
      }
    }

    return null;
  };

  return {
    clientId: getString(
      body.clientId,
      body.client_id,
      url.searchParams.get("clientId"),
      url.searchParams.get("client_id")
    ),
    locationId: getString(
      body.locationId,
      body.location_id,
      url.searchParams.get("locationId"),
      url.searchParams.get("location_id")
    ),
    clientName: getString(
      body.clientName,
      body.client_name,
      url.searchParams.get("clientName"),
      url.searchParams.get("client_name")
    ),
    maxClients: getNumber(
      body.maxClients,
      body.max_clients,
      url.searchParams.get("maxClients"),
      url.searchParams.get("max_clients")
    )
  };
}

export async function POST(request: Request) {
  if (!isAuthorizedGhlSyncRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized sync request." }, { status: 401 });
  }

  try {
    const filters = await readSyncRequest(request);
    const result = await runGhlSync(filters);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown sync error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
