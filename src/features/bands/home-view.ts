import type { BandSummary } from "@/features/bands/types";
import { formatLiveDateSchedule, nextLiveDate } from "@/lib/live-dates";

export type BandsHomeView = {
  nextLive: BandSummary | null;
  nextLiveBands: BandSummary[];
  otherBands: BandSummary[];
  nextLiveMeta: string;
  nextLiveSchedule: string;
};

function normalizedLiveName(liveName: string | null) {
  return liveName?.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("ja-JP") ?? "";
}

function liveScheduleKey(liveDates: string[]) {
  return [...new Set(liveDates)].sort().join("|");
}

function isSameLive(left: BandSummary, right: BandSummary) {
  const leftName = normalizedLiveName(left.liveName);
  const rightName = normalizedLiveName(right.liveName);

  if (!leftName || !rightName) return left.id === right.id;
  return leftName === rightName && liveScheduleKey(left.liveDates) === liveScheduleKey(right.liveDates);
}

export function buildBandsHomeView(bands: BandSummary[], today: string): BandsHomeView {
  const upcomingBands = bands
    .map((band) => ({ band, liveDate: nextLiveDate(band.liveDates, today) }))
    .filter((item): item is { band: BandSummary; liveDate: string } => item.liveDate !== null)
    .sort((left, right) => left.liveDate.localeCompare(right.liveDate));
  const nextLiveEntry = upcomingBands[0] ?? null;
  const nextLiveBands = nextLiveEntry
    ? upcomingBands.filter(({ band }) => isSameLive(band, nextLiveEntry.band)).map(({ band }) => band)
    : [];
  const nextLive = nextLiveBands[0] ?? null;
  const nextLiveBandIds = new Set(nextLiveBands.map((band) => band.id));
  const otherBands = nextLive ? bands.filter((band) => !nextLiveBandIds.has(band.id)) : bands;
  const nextLiveVenues = [...new Set(nextLiveBands.map((band) => band.liveVenue?.trim()).filter(Boolean))];

  return {
    nextLive,
    nextLiveBands,
    otherBands,
    nextLiveMeta: nextLive ? [nextLive.liveName, nextLiveVenues.join("・")].filter(Boolean).join(" · ") : "",
    nextLiveSchedule: nextLive
      ? formatLiveDateSchedule(nextLive.liveDates.filter((date) => date >= today))
      : "",
  };
}
