import { clsx } from "clsx";
import type { PropsWithChildren, ReactNode } from "react";

export function PageStack({ children }: PropsWithChildren) {
  return <div className="space-y-6">{children}</div>;
}

export function MetricGrid({ children, columns = "four" }: PropsWithChildren<{ columns?: "two" | "three" | "four" }>) {
  const styles = {
    two: "grid gap-4 md:grid-cols-2",
    three: "grid gap-4 md:grid-cols-3",
    four: "grid gap-4 md:grid-cols-2 xl:grid-cols-4"
  };

  return <div className={styles[columns]}>{children}</div>;
}

export function SectionHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary/70">{title}</p>
      {description ? <p className="mt-2 text-sm leading-6 text-foreground/60">{description}</p> : null}
    </div>
  );
}

export function StatusNotice({
  tone = "info",
  title,
  children
}: PropsWithChildren<{ tone?: "info" | "danger" | "success"; title: string }>) {
  const styles = {
    info: "border-primary/15 bg-muted/55 text-foreground",
    danger: "border-danger/20 bg-danger/5 text-foreground",
    success: "border-accent/30 bg-accent-soft/45 text-foreground"
  };
  const titleStyles = {
    info: "text-primary",
    danger: "text-danger",
    success: "text-primary"
  };

  return (
    <div className={clsx("rounded-[26px] border p-5 shadow-sm", styles[tone])}>
      <p className={clsx("text-sm font-bold", titleStyles[tone])}>{title}</p>
      <div className="mt-2 text-sm leading-6 text-foreground/70">{children}</div>
    </div>
  );
}

export function PageSection({ children }: PropsWithChildren) {
  return <section className="rounded-[30px] bg-card p-6 shadow-soft ring-1 ring-border/70">{children}</section>;
}

export function PageHeader({
  title,
  description,
  action,
  eyebrow = "Agency Dashboard OS"
}: {
  title: string;
  description: string;
  action?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="overflow-hidden rounded-[30px] bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(241,238,255,0.92)_54%,rgba(224,242,254,0.9))] p-6 shadow-soft ring-1 ring-border/70">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary/70">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-4xl">{title}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-foreground/65">{description}</p>
        </div>
        {action}
      </div>
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral"
}: PropsWithChildren<{ tone?: "neutral" | "success" | "warning" }>) {
  const styles = {
    neutral: "bg-muted text-foreground/72 ring-1 ring-primary/10",
    success: "bg-accent-soft text-primary ring-1 ring-accent/20",
    warning: "bg-danger/10 text-danger ring-1 ring-danger/15"
  };

  return <span className={clsx("inline-flex rounded-full px-3 py-1 text-xs font-semibold", styles[tone])}>{children}</span>;
}

export function SkeletonBlock({ className }: { className?: string }) {
  return <div aria-hidden="true" className={clsx("animate-pulse rounded-full bg-muted/85", className)} />;
}

export function PageHeaderSkeleton() {
  return (
    <div className="rounded-[30px] bg-card p-6 shadow-soft ring-1 ring-border/70">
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
    <div className="rounded-[26px] bg-card p-4 shadow-soft ring-1 ring-border/70">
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
    <div className="rounded-[26px] bg-card p-5 shadow-soft ring-1 ring-border/70">
      <div className="flex items-center justify-between">
        <SkeletonBlock className="h-4 w-28" />
        <SkeletonBlock className="size-9" />
      </div>
      <SkeletonBlock className="mt-4 h-9 w-32" />
      <SkeletonBlock className="mt-3 h-3 w-24" />
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="overflow-hidden rounded-[30px] bg-card shadow-soft ring-1 ring-border/70">
      <div className="bg-muted/60 px-4 py-3">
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
