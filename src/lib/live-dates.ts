export const MAX_LIVE_DATES = 20;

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
