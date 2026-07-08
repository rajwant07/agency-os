"use client";

import type { Route } from "next";
import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getDateRangeFromPreset } from "@/lib/dates";
import type { DateRangePreset } from "@/lib/types";

const presets: DateRangePreset[] = [
  "today",
  "yesterday",
  "this_week",
  "last_week",
  "this_month",
  "last_month",
  "this_quarter",
  "last_quarter",
  "this_year",
  "custom_range"
];

export function DateRangeFilter({
  preset = "this_month",
  customStart = "",
  customEnd = ""
}: {
  preset?: DateRangePreset;
  customStart?: string;
  customEnd?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [start, setStart] = useState(customStart);
  const [end, setEnd] = useState(customEnd);
  const selection = getDateRangeFromPreset(preset, customStart, customEnd);

  useEffect(() => {
    setStart(customStart);
    setEnd(customEnd);
  }, [customStart, customEnd]);

  function updateParams(nextPreset: DateRangePreset, nextStart?: string, nextEnd?: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("preset", nextPreset);

    if (nextStart) {
      params.set("start", nextStart);
    } else {
      params.delete("start");
    }

    if (nextEnd) {
      params.set("end", nextEnd);
    } else {
      params.delete("end");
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
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary/70">Date Range</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {presets.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => updateParams(item, item === "custom_range" ? start : undefined, item === "custom_range" ? end : undefined)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${item === preset ? "border-primary/40 bg-primary text-primary-foreground shadow-soft" : "border-border/70 bg-muted/55 text-foreground/80 hover:border-primary/20 hover:bg-muted"}`}
          >
            {item.replaceAll("_", " ")}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end">
        <label className="grid gap-1 text-xs text-foreground/70">
          Start
          <input
            className="rounded-xl border border-border/70 bg-card px-3 py-2 text-sm"
            type="date"
            value={start}
            onChange={(event) => setStart(event.target.value)}
          />
        </label>
        <label className="grid gap-1 text-xs text-foreground/70">
          End
          <input
            className="rounded-xl border border-border/70 bg-card px-3 py-2 text-sm"
            type="date"
            value={end}
            onChange={(event) => setEnd(event.target.value)}
          />
        </label>
        <button
          className="w-fit rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft transition hover:opacity-95"
          type="button"
          onClick={() => updateParams("custom_range", start, end)}
        >
          Apply custom range
        </button>
      </div>
      <p className="mt-3 text-sm text-foreground/70">
        Active window: {selection.label} ({selection.startDate.toLocaleDateString()} - {selection.endDate.toLocaleDateString()})
      </p>
    </div>
  );
}
