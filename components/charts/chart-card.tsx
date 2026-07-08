import type { AdsFDataRow } from "@/lib/types";

function numberOrZero(value: number | null | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export function ChartCard({
  title,
  description,
  rows
}: {
  title: string;
  description: string;
  rows: AdsFDataRow[];
}) {
  const total = rows.reduce((sum, row) => sum + numberOrZero(row.ad_spend), 0);

  return (
    <div className="rounded-xl border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm text-foreground/65">{description}</p>
        </div>
        <p className="text-sm text-primary">Total spend ${total.toFixed(0)}</p>
      </div>
      <div className="mt-5 grid grid-cols-4 gap-3">
        {rows.slice(0, 4).map((row) => {
          const spend = numberOrZero(row.ad_spend);
          return (
          <div key={row.id} className="rounded-lg bg-muted p-3">
            <p className="text-xs text-foreground/55">{row.video_name ?? "Untitled"}</p>
            <div className="mt-3 h-24 rounded-md bg-primary/10">
              <div
                className="h-full rounded-md bg-primary"
                style={{ width: `${total ? Math.min((spend / total) * 100 * 4, 100) : 0}%` }}
              />
            </div>
            <p className="mt-2 text-sm font-medium">${spend.toFixed(0)}</p>
          </div>
        )})}
      </div>
    </div>
  );
}
