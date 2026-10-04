import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { BottomNav } from "@/components/bottom-nav";
import { ArrowRightIcon, LogOutIcon, MusicIcon } from "@/components/icons";
import { PreviewBanner } from "@/components/preview-banner";
import { ScrollAwareHeader } from "@/components/scroll-aware-header";
import { logoutAction } from "@/features/auth/actions";
import { buildBandsHomeView } from "@/features/bands/home-view";
import { getBandSummaries } from "@/features/bands/queries";
import type { BandSummary } from "@/features/bands/types";
import { getViewer } from "@/features/profile/queries";
import { formatLiveDate, latestPastLiveDate, nextLiveDate, todayInJapan } from "@/lib/live-dates";
import { NextLiveBandCards } from "./next-live-band-cards";
import styles from "./bands.module.css";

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
  const {
    nextLive,
    nextLiveBands,
    otherBands,
    nextLiveMeta,
    nextLiveSchedule,
  } = buildBandsHomeView(bands, today);

  return (
    <AppShell className={styles.homeShell} theme={viewer.theme}>
      <DiaryBackground />
      <div className={styles.pageLayer}>
        <PreviewBanner />

        <ScrollAwareHeader>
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
        </ScrollAwareHeader>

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

                <NextLiveBandCards bands={nextLiveBands} />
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

        </div>

        <BottomNav />
      </div>
    </AppShell>
  );
}
