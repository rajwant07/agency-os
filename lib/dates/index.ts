import {
  addDays,
  differenceInCalendarDays,
  endOfDay,
  endOfMonth,
  endOfQuarter,
  endOfWeek,
  endOfYear,
  format,
  isValid,
  parse,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfQuarter,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
  subQuarters,
  subWeeks
} from "date-fns";
import type { DateRangePreset, DateRangeResult } from "@/lib/types";

const DEFAULT_TIME_ZONE = "America/Chicago";
const DEFAULT_WEEK_STARTS_ON = 1;

export function getDateKeyInTimeZone(date: Date, timeZone = DEFAULT_TIME_ZONE) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });

  return formatter.format(date);
}

export function getDateKeyFromValue(value?: string | null, timeZone = DEFAULT_TIME_ZONE) {
  const parsed = parseDateValue(value);
  return parsed ? getDateKeyInTimeZone(parsed, timeZone) : null;
}

function keyToUtcDate(dateKey: string, endOfRange = false) {
  const time = endOfRange ? "T23:59:59.999Z" : "T00:00:00.000Z";
  return parseISO(`${dateKey}${time}`);
}

export function getDateRangeFromPreset(
  preset: DateRangePreset,
  customStart?: string,
  customEnd?: string,
  now = new Date(),
  timeZone = DEFAULT_TIME_ZONE
): DateRangeResult {
  const zonedTodayKey = getDateKeyInTimeZone(now, timeZone);
  const zonedToday = keyToUtcDate(zonedTodayKey);

  switch (preset) {
    case "today":
      return { startDate: keyToUtcDate(zonedTodayKey), endDate: keyToUtcDate(zonedTodayKey, true), label: "Today" };
    case "yesterday": {
      const date = subDays(zonedToday, 1);
      const key = format(date, "yyyy-MM-dd");
      return { startDate: keyToUtcDate(key), endDate: keyToUtcDate(key, true), label: "Yesterday" };
    }
    case "this_week":
      return {
        startDate: startOfWeek(zonedToday, { weekStartsOn: DEFAULT_WEEK_STARTS_ON as 0 | 1 | 2 | 3 | 4 | 5 | 6 }),
        endDate: keyToUtcDate(format(endOfWeek(zonedToday, { weekStartsOn: DEFAULT_WEEK_STARTS_ON as 0 | 1 | 2 | 3 | 4 | 5 | 6 }), "yyyy-MM-dd"), true),
        label: "This Week"
      };
    case "last_week": {
      const date = subWeeks(zonedToday, 1);
      return {
        startDate: startOfWeek(date, { weekStartsOn: DEFAULT_WEEK_STARTS_ON as 0 | 1 | 2 | 3 | 4 | 5 | 6 }),
        endDate: keyToUtcDate(format(endOfWeek(date, { weekStartsOn: DEFAULT_WEEK_STARTS_ON as 0 | 1 | 2 | 3 | 4 | 5 | 6 }), "yyyy-MM-dd"), true),
        label: "Last Week"
      };
    }
    case "this_month":
      return {
        startDate: startOfMonth(zonedToday),
        endDate: keyToUtcDate(format(endOfMonth(zonedToday), "yyyy-MM-dd"), true),
        label: "This Month"
      };
    case "last_month": {
      const date = subMonths(zonedToday, 1);
      return {
        startDate: startOfMonth(date),
        endDate: keyToUtcDate(format(endOfMonth(date), "yyyy-MM-dd"), true),
        label: "Last Month"
      };
    }
    case "this_quarter":
      return {
        startDate: startOfQuarter(zonedToday),
        endDate: keyToUtcDate(format(endOfQuarter(zonedToday), "yyyy-MM-dd"), true),
        label: "This Quarter"
      };
    case "last_quarter": {
      const date = subQuarters(zonedToday, 1);
      return {
        startDate: startOfQuarter(date),
        endDate: keyToUtcDate(format(endOfQuarter(date), "yyyy-MM-dd"), true),
        label: "Last Quarter"
      };
    }
    case "this_year":
      return {
        startDate: startOfYear(zonedToday),
        endDate: keyToUtcDate(format(endOfYear(zonedToday), "yyyy-MM-dd"), true),
        label: "This Year"
      };
    case "custom_range":
    default:
      return {
        startDate: customStart ? keyToUtcDate(customStart) : keyToUtcDate(zonedTodayKey),
        endDate: customEnd ? keyToUtcDate(customEnd, true) : keyToUtcDate(zonedTodayKey, true),
        label: customStart && customEnd ? `${format(keyToUtcDate(customStart), "MMM d")} - ${format(keyToUtcDate(customEnd), "MMM d")}` : "Custom Range"
      };
  }
}

export function parseDateValue(value?: string | null) {
  if (!value) {
    return null;
  }

  const isoDate = parseISO(value);
  if (isValid(isoDate)) {
    return isoDate;
  }

  const slashDate = parse(value, "MM/dd/yyyy", new Date());
  if (isValid(slashDate)) {
    return slashDate;
  }

  const dashedUsDate = parse(value, "MM-dd-yyyy", new Date());
  if (isValid(dashedUsDate)) {
    return dashedUsDate;
  }

  return null;
}

export function isDateWithinRange(date: Date | null, range: DateRangeResult, timeZone = DEFAULT_TIME_ZONE) {
  if (!date) {
    return false;
  }

  const dateKey = getDateKeyInTimeZone(date, timeZone);
  const startKey = range.startDate.toISOString().slice(0, 10);
  const endKey = range.endDate.toISOString().slice(0, 10);

  return dateKey >= startKey && dateKey <= endKey;
}

export function getDateRangeFromSearchParams(searchParams?: Record<string, string | string[] | undefined>, timeZone = DEFAULT_TIME_ZONE) {
  const preset = (Array.isArray(searchParams?.preset) ? searchParams?.preset[0] : searchParams?.preset) as DateRangePreset | undefined;
  const customStart = Array.isArray(searchParams?.start) ? searchParams?.start[0] : searchParams?.start;
  const customEnd = Array.isArray(searchParams?.end) ? searchParams?.end[0] : searchParams?.end;
  const normalizedPreset = preset ?? "this_month";

  return {
    preset: normalizedPreset,
    customStart: customStart ?? "",
    customEnd: customEnd ?? "",
    range: getDateRangeFromPreset(normalizedPreset, customStart, customEnd, new Date(), timeZone)
  };
}

export function shiftRangeBack(range: DateRangeResult) {
  const days = Math.max(differenceInCalendarDays(range.endDate, range.startDate), 0);
  const previousEnd = startOfDay(subDays(range.startDate, 1));
  const previousStart = startOfDay(subDays(previousEnd, days));

  return {
    startDate: previousStart,
    endDate: endOfDay(addDays(previousEnd, 0)),
    label: "Previous Window"
  } satisfies DateRangeResult;
}
