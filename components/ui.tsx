import { clsx } from "clsx";
import type { PropsWithChildren, ReactNode } from "react";

export function PageSection({ children }: PropsWithChildren) {
  return <section className="rounded-[28px] border border-border/70 bg-card/88 p-6 shadow-soft backdrop-blur">{children}</section>;
}

export function PageHeader({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.34em] text-primary/70">Agency Dashboard OS</p>
        <h1 className="bg-[linear-gradient(135deg,theme(colors.foreground),theme(colors.primary))] bg-clip-text text-3xl font-semibold tracking-tight text-transparent md:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-foreground/70">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral"
}: PropsWithChildren<{ tone?: "neutral" | "success" | "warning" }>) {
  const styles = {
    neutral: "bg-muted text-foreground/80",
    success: "bg-accent/18 text-primary",
    warning: "bg-danger/12 text-danger"
  };

  return <span className={clsx("inline-flex rounded-full px-3 py-1 text-xs font-medium", styles[tone])}>{children}</span>;
}

export function SkeletonBlock({ className }: { className?: string }) {
  return <div aria-hidden="true" className={clsx("rounded-full bg-muted/80", className)} />;
}

export function PageHeaderSkeleton() {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="w-full max-w-3xl space-y-3">
        <SkeletonBlock className="h-3 w-44" />
        <SkeletonBlock className="h-10 w-72 max-w-full" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-2/3" />
      </div>
    </div>
  );
}

export function FilterSkeleton() {
  return (
    <div className="rounded-[26px] border border-border/70 bg-card/88 p-4 shadow-soft backdrop-blur">
      <SkeletonBlock className="h-3 w-28" />
      <div className="mt-3 flex flex-wrap gap-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <SkeletonBlock key={index} className="h-8 w-24" />
        ))}
      </div>
      <div className="mt-4 flex flex-col gap-3 md:flex-row">
        <SkeletonBlock className="h-10 w-40 rounded-xl" />
        <SkeletonBlock className="h-10 w-40 rounded-xl" />
        <SkeletonBlock className="h-10 w-36" />
      </div>
    </div>
  );
}

export function MetricCardSkeleton() {
  return (
    <div className="relative overflow-hidden rounded-[26px] border border-border/70 bg-card/90 p-5 shadow-soft backdrop-blur">
      <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,rgba(0,244,143,0.18),rgba(0,244,143,0.7),rgba(0,244,143,0.18))]" />
      <SkeletonBlock className="h-4 w-28" />
      <SkeletonBlock className="mt-4 h-9 w-32" />
      <SkeletonBlock className="mt-3 h-3 w-24" />
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="overflow-hidden rounded-[28px] border border-border/70 bg-card/92 shadow-soft backdrop-blur">
      <div className="bg-[linear-gradient(180deg,rgba(0,244,143,0.08),rgba(0,244,143,0.02))] px-4 py-3">
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: columns }).map((_, index) => (
            <SkeletonBlock key={index} className="h-3 w-20" />
          ))}
        </div>
      </div>
      <div>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="grid gap-3 border-t border-border/70 px-4 py-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {Array.from({ length: columns }).map((_, columnIndex) => (
              <SkeletonBlock key={columnIndex} className="h-4 w-full rounded-xl" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
