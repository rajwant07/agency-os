"use client";

import { clsx } from "clsx";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brush, Building2, DollarSign, Home, Settings, Target, type LucideIcon } from "lucide-react";
import type { NavIconName } from "@/components/layout/navigation";

const iconMap: Record<NavIconName, LucideIcon> = {
  overview: Home,
  clients: Building2,
  creatives: Brush,
  leads: Target,
  revenue: DollarSign,
  settings: Settings
};

export function NavLink({ href, label, icon }: { href: Route; label: string; icon: NavIconName }) {
  const pathname = usePathname();
  const isActive = pathname === href;
  const Icon = iconMap[icon];

  return (
    <Link
      href={href}
      className={clsx(
        "group flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition",
        isActive
          ? "bg-muted text-primary shadow-[inset_0_0_0_1px_rgba(79,70,229,0.10)]"
          : "text-foreground/60 hover:bg-[rgb(var(--card-muted))] hover:text-foreground"
      )}
    >
      <span
        className={clsx(
          "grid size-9 place-items-center rounded-2xl transition",
          isActive ? "bg-card text-primary shadow-sm" : "bg-[rgb(var(--card-muted))] text-foreground/45 group-hover:text-primary"
        )}
      >
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span>{label}</span>
    </Link>
  );
}
