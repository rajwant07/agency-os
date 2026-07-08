"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, label }: { href: Route; label: string }) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={[
        "group flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition",
        isActive
          ? "border-primary/35 bg-primary text-primary-foreground shadow-soft"
          : "border-transparent bg-transparent text-foreground/72 hover:border-border/80 hover:bg-card/80 hover:text-foreground"
      ].join(" ")}
    >
      <span>{label}</span>
      <span
        className={[
          "h-2.5 w-2.5 rounded-full transition",
          isActive ? "bg-accent shadow-[0_0_16px_rgba(0,244,143,0.55)]" : "bg-foreground/18 group-hover:bg-primary/40"
        ].join(" ")}
      />
    </Link>
  );
}
