import type { Route } from "next";

export type NavSection = "Home" | "App" | "Page";
export type NavIconName = "overview" | "clients" | "creatives" | "leads" | "revenue" | "settings";
export type AppNavItem = {
  href: Route;
  label: string;
  icon: NavIconName;
  section: NavSection;
};

export const internalNav: AppNavItem[] = [
  { href: "/dashboard/overview", label: "Overview", icon: "overview", section: "Home" },
  { href: "/dashboard/clients", label: "Clients", icon: "clients", section: "App" },
  { href: "/dashboard/creatives", label: "Creatives", icon: "creatives", section: "App" },
  { href: "/dashboard/leads", label: "Leads", icon: "leads", section: "App" },
  { href: "/dashboard/revenue", label: "Revenue", icon: "revenue", section: "App" },
  { href: "/dashboard/settings", label: "Settings", icon: "settings", section: "Page" }
];

export const clientNav: AppNavItem[] = [
  { href: "/client/overview", label: "Overview", icon: "overview", section: "Home" },
  { href: "/client/creatives", label: "Creatives", icon: "creatives", section: "App" },
  { href: "/client/leads", label: "Leads", icon: "leads", section: "App" },
  { href: "/client/settings", label: "Settings", icon: "settings", section: "Page" }
];
