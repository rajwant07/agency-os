import { SimpleTable } from "@/components/tables/simple-table";
import { PageHeader, PageStack } from "@/components/ui";
import {
  getActiveClients,
  getAdsFData,
  getGhlBookingsData,
  getGhlLeadsData,
  summarizeClientPerformance
} from "@/lib/data/dashboard";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DashboardClientsPage() {
  const [clients, adsRows, ghlLeads, ghlBookings] = await Promise.all([
    getActiveClients(),
    getAdsFData(),
    getGhlLeadsData(),
    getGhlBookingsData()
  ]);
  const summaries = summarizeClientPerformance(clients, adsRows, ghlLeads, ghlBookings);

  return (
    <PageStack>
      <PageHeader
        title="Clients"
        description="Client performance summary using Supabase as the reporting layer."
      />
      <SimpleTable
        columns={["Client", "Health", "Status", "Total Leads", "Bookings", "Estimated Revenue"]}
        rows={clients.map((client) => {
          const summary = summaries.find((entry) => entry.clientName === client.name);
          return [
            client.name,
            `${summary?.healthStatus ?? client.health_status ?? "unknown"} (${Math.round(summary?.healthScore ?? 0)})`,
            client.status ?? "active",
            summary?.leads ?? 0,
            summary?.bookings ?? 0,
            `$${(summary?.estimatedRevenue ?? 0).toFixed(0)}`
          ];
        })}
      />
    </PageStack>
  );
}
