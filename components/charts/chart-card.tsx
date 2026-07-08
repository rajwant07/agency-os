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
    <div className="rounded-[30px] bg-card p-6 shadow-soft ring-1 ring-border/70">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary/70">{title}</p>
          <p className="mt-2 text-sm leading-6 text-foreground/60">{description}</p>
        </div>
        <p className="rounded-full bg-muted px-3 py-1.5 text-sm font-bold text-primary">Total spend ${total.toFixed(0)}</p>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {rows.slice(0, 4).map((row) => {
          const spend = numberOrZero(row.ad_spend);
          const width = total ? Math.min((spend / total) * 100 * 4, 100) : 0;

          return (
            <div key={row.id} className="rounded-3xl bg-[rgb(var(--card-muted))]/70 p-4 ring-1 ring-border/70">
              <p className="truncate text-xs font-semibold text-foreground/55">{row.video_name ?? "Untitled"}</p>
              <div className="mt-4 h-24 overflow-hidden rounded-2xl bg-muted">
                <div
                  className="h-full rounded-2xl bg-[linear-gradient(180deg,rgb(var(--primary)),rgb(var(--accent)))]"
                  style={{ width: `${width}%` }}
                />
              </div>
              <p className="mt-3 text-sm font-bold text-foreground">${spend.toFixed(0)}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
