import type { Route } from "next";

export const internalNav: { href: Route; label: string }[] = [
  { href: "/dashboard/overview", label: "Overview" },
  { href: "/dashboard/clients", label: "Clients" },
  { href: "/dashboard/creatives", label: "Creatives" },
  { href: "/dashboard/leads", label: "Leads" },
  { href: "/dashboard/revenue", label: "Revenue" },
  { href: "/dashboard/settings", label: "Settings" }
];

export const clientNav: { href: Route; label: string }[] = [
  { href: "/client/overview", label: "Overview" },
  { href: "/client/creatives", label: "Creatives" },
  { href: "/client/leads", label: "Leads" },
  { href: "/client/settings", label: "Settings" }
];
