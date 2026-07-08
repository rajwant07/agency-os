import { PageHeader, PageSection, PageStack } from "@/components/ui";

const items = [
  "Users placeholder",
  "Clients placeholder",
  "Revenue rules placeholder",
  "Encrypted client GHL integrations placeholder",
  "Sync logs placeholder"
];

export default function DashboardSettingsPage() {
  return (
    <PageStack>
      <PageHeader
        title="Settings"
        description="Owner/admin-only area for operational configuration. Store client GHL location IDs and encrypted per-client PI keys in Supabase, but never expose raw tokens to the frontend."
      />
      <PageSection>
        <div className="grid gap-3">
          {items.map((item) => (
            <div key={item} className="rounded-2xl bg-[rgb(var(--card-muted))]/70 px-4 py-3 text-sm font-semibold text-foreground/70 ring-1 ring-border/70">{item}</div>
          ))}
        </div>
      </PageSection>
    </PageStack>
  );
}
