import { clsx } from "clsx";

export function MetricCard({
  label,
  value,
  hint,
  tone = "primary",
  className
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "primary" | "accent" | "neutral";
  className?: string;
}) {
  const toneStyles = {
    primary: "bg-primary/10 text-primary",
    accent: "bg-accent-soft text-primary",
    neutral: "bg-muted text-foreground/55"
  };

  return (
    <div className={clsx("rounded-[26px] bg-card p-5 shadow-soft ring-1 ring-border/70", className)}>
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-semibold text-foreground/60">{label}</p>
        <span className={clsx("mt-0.5 size-3 rounded-full", toneStyles[tone])} aria-hidden="true" />
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight text-foreground">{value}</p>
      {hint ? <p className="mt-2 text-xs leading-5 text-foreground/55">{hint}</p> : null}
    </div>
  );
}
