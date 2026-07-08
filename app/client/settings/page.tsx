import { PageHeader, PageSection, PageStack } from "@/components/ui";

export default function ClientSettingsPage() {
  return (
    <PageStack>
      <PageHeader title="Client Settings" description="Read-only client metadata view for the MVP." eyebrow="Client Portal" />
      <PageSection>
        <p className="text-sm text-foreground/70">TODO: surface client contact preferences, timezone, and safe account metadata.</p>
      </PageSection>
    </PageStack>
  );
}
