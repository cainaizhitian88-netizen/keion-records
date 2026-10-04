export const MAX_LIVE_DATES = 20;

const JAPAN_TIME_ZONE = "Asia/Tokyo";
const ONE_DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

type LiveDateParts = {
  year: number;
  month: number;
  day: number;
  weekday: string;
  timestamp: number;
};

function liveDateParts(dateString: string): LiveDateParts {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = new Intl.DateTimeFormat("ja-JP", {
    weekday: "short",
    timeZone: "UTC",
  }).format(date);

  return { year, month, day, weekday, timestamp: date.getTime() };
}

export function isLiveDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function normalizeLiveDates(values: string[]) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))].sort();
}

export function nextLiveDate(values: string[], today: string) {
  return normalizeLiveDates(values).find((date) => date >= today) ?? null;
}

export function latestPastLiveDate(values: string[], today: string) {
  return normalizeLiveDates(values).filter((date) => date < today).at(-1) ?? null;
}

export function todayInJapan(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: JAPAN_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${value("year")}-${value("month")}-${value("day")}`;
}

export function formatLiveDate(dateString: string, includeYear = true) {
  const { year, month, day, weekday } = liveDateParts(dateString);
  return includeYear
    ? `${year}.${month}.${day} (${weekday})`
    : `${month}.${day} (${weekday})`;
}

export function formatLiveDateSchedule(values: string[]) {
  const ranges: string[][] = [];

  for (const date of normalizeLiveDates(values)) {
    const currentRange = ranges.at(-1);
    const previousDate = currentRange?.at(-1);
    const isConsecutive = previousDate
      ? liveDateParts(date).timestamp - liveDateParts(previousDate).timestamp === ONE_DAY_IN_MILLISECONDS
      : false;

    if (currentRange && isConsecutive) currentRange.push(date);
    else ranges.push([date]);
  }

  return ranges.map((range) => {
    const first = liveDateParts(range[0]);
    if (range.length === 1) return formatLiveDate(range[0]);

    const last = liveDateParts(range.at(-1)!);
    const rangeEnd = first.year === last.year && first.month === last.month
      ? `${last.day} (${last.weekday})`
      : first.year === last.year
        ? `${last.month}.${last.day} (${last.weekday})`
        : formatLiveDate(range.at(-1)!);

    return `${formatLiveDate(range[0])}〜${rangeEnd}`;
  }).join("・");
}
