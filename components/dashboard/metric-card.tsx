export function MetricCard({
  label,
  value,
  hint
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-[26px] border border-border/70 bg-card/90 p-5 shadow-soft backdrop-blur">
      <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,rgba(0,244,143,0.18),rgba(0,244,143,0.7),rgba(0,244,143,0.18))]" />
      <p className="text-sm font-medium text-foreground/62">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
      {hint ? <p className="mt-2 text-xs text-foreground/55">{hint}</p> : null}
    </div>
  );
}
