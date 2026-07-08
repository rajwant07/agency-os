import { PageHeader, PageSection } from "@/components/ui";

export default function ClientSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Client Settings" description="Read-only client metadata view for the MVP." />
      <PageSection>
        <p className="text-sm text-foreground/70">TODO: surface client contact preferences, timezone, and safe account metadata.</p>
      </PageSection>
    </div>
  );
}
