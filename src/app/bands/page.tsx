import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { BottomNav } from "@/components/bottom-nav";
import { ArrowRightIcon, KeyIcon, LogOutIcon, MusicIcon, PlusIcon } from "@/components/icons";
import { PreviewBanner } from "@/components/preview-banner";
import { logoutAction } from "@/features/auth/actions";
import { getBandSummaries } from "@/features/bands/queries";
import type { BandSummary } from "@/features/bands/types";
import { getViewer } from "@/features/profile/queries";
import { latestPastLiveDate, nextLiveDate } from "@/lib/live-dates";
import styles from "./bands.module.css";

const JAPAN_TIME_ZONE = "Asia/Tokyo";

function todayInJapan() {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: JAPAN_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

function formatLiveDate(dateString: string, includeYear = true) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = new Intl.DateTimeFormat("ja-JP", { weekday: "short", timeZone: "UTC" }).format(date);
  return includeYear ? `${year}.${month}.${day} (${weekday})` : `${month}.${day} (${weekday})`;
}

function liveDateParts(dateString: string) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = new Intl.DateTimeFormat("ja-JP", { weekday: "short", timeZone: "UTC" }).format(date);
  return { year, month, day, weekday, timestamp: date.getTime() };
}

function formatLiveDateSchedule(dateStrings: string[]) {
  const dates = [...new Set(dateStrings)].sort();
  const ranges: string[][] = [];

  for (const date of dates) {
    const currentRange = ranges.at(-1);
    const previousDate = currentRange?.at(-1);
    const isConsecutive = previousDate
      ? liveDateParts(date).timestamp - liveDateParts(previousDate).timestamp === 24 * 60 * 60 * 1000
      : false;

    if (currentRange && isConsecutive) currentRange.push(date);
    else ranges.push([date]);
  }

  return ranges.map((range) => {
    const first = liveDateParts(range[0]);
    if (range.length === 1) return `${first.year}.${first.month}.${first.day} (${first.weekday})`;

    const last = liveDateParts(range.at(-1)!);
    const rangeEnd = first.year === last.year && first.month === last.month
      ? `${last.day} (${last.weekday})`
      : first.year === last.year
        ? `${last.month}.${last.day} (${last.weekday})`
        : `${last.year}.${last.month}.${last.day} (${last.weekday})`;
    return `${first.year}.${first.month}.${first.day} (${first.weekday})〜${rangeEnd}`;
  }).join("・");
}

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

function DiaryBackground() {
  return (
    <div className={styles.decorations} aria-hidden="true">
      <span className={`${styles.neonMotif} ${styles.noteOne}`}>♪</span>
      <span className={`${styles.neonMotif} ${styles.noteTwo}`}>♫</span>
      <span className={`${styles.neonMotif} ${styles.noteThree}`}>♪</span>
      <span className={`${styles.neonMotif} ${styles.heartOne}`}>♡</span>
      <span className={`${styles.neonMotif} ${styles.heartTwo}`}>♡</span>
      <span className={`${styles.neonMotif} ${styles.heartThree}`}>♡</span>
      <span className={`${styles.emojiMotif} ${styles.strawberryOne}`}>🍓</span>
      <span className={`${styles.emojiMotif} ${styles.strawberryTwo}`}>🍓</span>
      <span className={`${styles.emojiMotif} ${styles.guitar}`}>🎸</span>
      <span className={`${styles.emojiMotif} ${styles.microphone}`}>🎤</span>
      <span className={`${styles.emojiMotif} ${styles.drum}`}>🥁</span>
      <span className={`${styles.emojiMotif} ${styles.headphones}`}>🎧</span>
    </div>
  );
}

function OtherBands({ bands, today }: { bands: BandSummary[]; today: string }) {
  return (
    <details className={styles.otherBands}>
      <summary className={styles.otherBandsSummary}>
        <span>♡ その他のバンド</span>
        <span className={styles.bandCount}>
          {bands.length}バンド
          <span className={styles.openIcon} aria-hidden="true">＋</span>
          <span className={styles.closeIcon} aria-hidden="true">−</span>
        </span>
      </summary>

      <div className={styles.otherBandsList}>
        {bands.length ? bands.map((band) => {
          const upcomingDate = nextLiveDate(band.liveDates, today);
          const pastDate = upcomingDate ? null : latestPastLiveDate(band.liveDates, today);
          const displayedDate = upcomingDate ?? pastDate;
          return (
            <Link className={styles.otherBandCard} href={`/bands/${band.id}`} key={band.id}>
              <span className={styles.musicTile}><MusicIcon width={19} height={19} /></span>
              <span className={styles.otherBandText}>
                <span className={styles.otherBandName}>{band.name}</span>
                <span className={styles.otherBandMeta}>
                  {pastDate ? `過去のライブ：${formatLiveDate(pastDate, false)} · ` : displayedDate ? `${formatLiveDate(displayedDate, false)} · ` : ""}
                  パート：{band.myInstrument}
                </span>
              </span>
              <ArrowRightIcon className={styles.arrowIcon} width={18} height={18} />
            </Link>
          );
        }) : (
          <p className={styles.emptyOtherBands}>ほかのバンドはまだありません。</p>
        )}
      </div>
    </details>
  );
}

export default async function BandsPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/");
  const bands = await getBandSummaries(viewer.id);
  const today = todayInJapan();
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
  const nextLiveMeta = nextLive ? [nextLive.liveName, nextLiveVenues.join("・")].filter(Boolean).join(" · ") : "";
  const nextLiveSchedule = nextLive
    ? formatLiveDateSchedule(nextLive.liveDates.filter((date) => date >= today))
    : "";

  return (
    <AppShell className={styles.homeShell}>
      <DiaryBackground />
      <div className={styles.pageLayer}>
        <PreviewBanner />

        <div className="sticky-app-header">
          <div className={styles.topbar} aria-hidden="true">
            <span>♡ KEION! RECORDS ♪</span>
            <span>♪ ♡</span>
          </div>

          <header className={styles.header}>
            <form action={logoutAction} className={styles.logoutForm}>
              <button className={styles.logoutButton} type="submit" aria-label="ログアウト">
                <LogOutIcon width={18} height={18} />
              </button>
            </form>

            <div className={styles.titleArea}>
              <span className={styles.titleHeart} aria-hidden="true">♡</span>
              <h1 className={styles.title}>けいおん！レコーズ</h1>
              <span className={styles.titleStrawberry} aria-hidden="true">🍓</span>
            </div>
            <p className={styles.welcome}>おかえり、{viewer.displayName}さん ♡</p>
          </header>
        </div>

        <div className={styles.content}>
          {nextLive ? (
            <article className={styles.diary} aria-labelledby="next-live-title">
              <div className={styles.rings} aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>

              <div className={styles.diaryPage}>
                <div className={styles.diaryHeading}>
                  <span className={styles.nextLiveLabel} id="next-live-title">次のライブ ♡</span>
                  <span className={styles.liveDate}>出演日：{nextLiveSchedule}</span>
                </div>

                {nextLiveMeta ? <p className={styles.liveMeta}>{nextLiveMeta}</p> : null}

                {nextLiveBands.map((band) => {
                  const bandHeadingId = `next-live-band-${band.id}`;
                  const songMemoTitleId = `song-memo-title-${band.id}`;

                  return (
                    <section className={styles.featuredBand} aria-labelledby={bandHeadingId} key={band.id}>
                      <h2 className={styles.bandName} id={bandHeadingId}>{band.name}</h2>

                      {band.confirmedSongs.length ? (
                        <div className={styles.songArea}>
                          <span className={styles.songLabel}>♪ SONG MEMO ♡</span>
                          <section className={styles.songMemo} aria-labelledby={songMemoTitleId}>
                            <span className={styles.memoHeart} aria-hidden="true">♡</span>
                            <h3 className={styles.songMemoTitle} id={songMemoTitleId}>ライブで演奏する曲</h3>
                            <ol className={styles.songList}>
                              {band.confirmedSongs.map((song) => (
                                <li className={styles.songItem} key={song.id}>
                                  <span className={styles.songNote} aria-hidden="true">♪</span>
                                  <span>{song.title}</span>
                                </li>
                              ))}
                            </ol>
                          </section>
                        </div>
                      ) : null}

                      <Link className={styles.bandButton} href={`/bands/${band.id}`}>
                        <span className={styles.buttonHeart} aria-hidden="true">♡</span>
                        <span>このバンドを見る</span>
                        <ArrowRightIcon width={17} height={17} />
                        <span className={styles.buttonHeart} aria-hidden="true">♡</span>
                      </Link>
                    </section>
                  );
                })}
              </div>
            </article>
          ) : (
            <section className={styles.noLive} aria-labelledby="no-live-title">
              <MusicIcon className={styles.noLiveIcon} width={30} height={30} />
              <h2 id="no-live-title">次のライブはまだありません</h2>
              <p>代表者がバンド画面で未来の日付を設定すると、ここに表示されます。</p>
            </section>
          )}

          <OtherBands bands={otherBands} today={today} />

          <section className={styles.quickActions} aria-labelledby="quick-actions-title">
            <h2 className="sr-only" id="quick-actions-title">バンドを追加する</h2>
            <Link className={styles.softButton} href="/bands/new">
              <PlusIcon width={18} height={18} />
              バンドを作る
            </Link>
            <Link className={styles.softButton} href="/bands/join">
              <KeyIcon width={18} height={18} />
              コードで参加
            </Link>
          </section>
        </div>

        <BottomNav />
      </div>
    </AppShell>
  );
}
