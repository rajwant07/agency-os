"use client";

import type { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface ClientOption {
  id: string;
  name: string;
}

export function ClientSelectFilter({
  value,
  clients,
  allLabel = "All clients"
}: {
  value: string;
  clients: ClientOption[];
  allLabel?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateClient(nextValue: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (!nextValue || nextValue === "all") {
      params.delete("client");
    } else {
      params.set("client", nextValue);
    }

    const nextQuery = params.toString();
    const currentQuery = searchParams.toString();
    const nextPath = nextQuery ? `${pathname}?${nextQuery}` : pathname;
    const currentPath = currentQuery ? `${pathname}?${currentQuery}` : pathname;

    if (nextPath === currentPath) {
      router.refresh();
    } else {
      router.push(nextPath as Route);
    }
  }

  return (
    <div className="rounded-[26px] border border-border/70 bg-card/88 p-4 shadow-soft backdrop-blur">
      <label className="grid gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-primary/70">
        Client
        <select
          className="rounded-xl border border-border/70 bg-card px-3 py-2 text-sm font-medium normal-case tracking-normal text-foreground"
          value={value}
          onChange={(event) => updateClient(event.target.value)}
        >
          <option value="all">{allLabel}</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
