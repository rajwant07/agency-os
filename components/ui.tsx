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
