import { notFound } from "next/navigation";
import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { MetricCard } from "@/components/dashboard/metric-card";
import { PageHeader, PageSection, MetricGrid, PageStack } from "@/components/ui";
import { demoBookings, demoClients, demoLeads, demoRevenueRules } from "@/lib/demo-data";
import { calculateEstimatedRevenue } from "@/lib/revenue";

export default async function ClientDetailPage({
  params
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const client = demoClients.find((entry) => entry.id === clientId);

  if (!client) {
    notFound();
  }

  const leads = demoLeads.filter((lead) => lead.client_id === client.id);
  const bookings = demoBookings.filter((booking) => booking.client_id === client.id);
  const revenue = calculateEstimatedRevenue(bookings, demoRevenueRules);

  return (
    <PageStack>
      <PageHeader
        title={client.name}
        description="Single-client internal view. Production wiring should query Supabase with RLS-aware policies and server clients."
      />
      <DateRangeFilter />
      <MetricGrid columns="three">
        <MetricCard label="Leads" value={String(leads.length)} />
        <MetricCard label="Bookings" value={String(bookings.length)} />
        <MetricCard label="Estimated Revenue" value={`$${revenue.toFixed(0)}`} />
      </MetricGrid>
      <PageSection>
        <h3 className="text-lg font-semibold">GHL Sync Status</h3>
        <p className="mt-2 text-sm text-foreground/70">
          Sync runs through the backend-only private integration token and writes normalized GHL data into Supabase
          before the dashboard reads it.
        </p>
      </PageSection>
    </PageStack>
  );
}
