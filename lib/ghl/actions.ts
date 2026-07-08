"use server";

import { revalidatePath } from "next/cache";
import { runGhlSync } from "@/lib/ghl/sync";

export interface SyncActionScope {
  mode: "agency" | "client";
  clientId?: string | null;
  clientName?: string | null;
}

export interface SyncActionState {
  ok: boolean;
  message: string;
  syncedClients: number;
  successfulClients: number;
  failedClients: number;
  results: Array<{
    client_name: string;
    status: string;
    total_leads?: number;
    total_bookings?: number;
    error?: string;
  }>;
}

export async function triggerGhlSyncAction(scope: SyncActionScope, _prevState: SyncActionState): Promise<SyncActionState> {
  try {
    const result = await runGhlSync({
      clientId: scope.mode === "client" ? scope.clientId ?? null : null
    });

    const syncResults = result.summary.results.map((entry) => ({
      client_name: String(entry.client_name ?? "Unknown"),
      status: String(entry.status ?? "unknown"),
      total_leads: typeof entry.total_leads === "number" ? entry.total_leads : undefined,
      total_bookings: typeof entry.total_bookings === "number" ? entry.total_bookings : undefined,
      error: typeof entry.error === "string" ? entry.error : undefined
    }));
    const successfulClients = syncResults.filter((entry) => entry.status === "success").length;
    const failedClients = syncResults.filter((entry) => entry.status === "error").length;

    revalidatePath("/dashboard");
    revalidatePath("/client");

    return {
      ok: true,
      message: scope.mode === "client" && scope.clientName
        ? `${scope.clientName} sync completed.`
        : "Agency sync completed.",
      syncedClients: syncResults.length,
      successfulClients,
      failedClients,
      results: syncResults
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Unable to complete sync.",
      syncedClients: 0,
      successfulClients: 0,
      failedClients: 0,
      results: []
    };
  }
}
