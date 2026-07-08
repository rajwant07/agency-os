import { PageHeader, PageSection } from "@/components/ui";

const items = [
  "Users placeholder",
  "Clients placeholder",
  "Revenue rules placeholder",
  "Encrypted client GHL integrations placeholder",
  "Sync logs placeholder"
];

export default function DashboardSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Owner/admin-only area for operational configuration. Store client GHL location IDs and encrypted per-client PI keys in Supabase, but never expose raw tokens to the frontend."
      />
      <PageSection>
        <div className="grid gap-3">
          {items.map((item) => (
            <div key={item} className="rounded-lg bg-muted p-4 text-sm">{item}</div>
          ))}
        </div>
      </PageSection>
    </div>
  );
}
