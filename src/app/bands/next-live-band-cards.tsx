"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRightIcon } from "@/components/icons";
import type { BandSummary } from "@/features/bands/types";
import styles from "./bands.module.css";

export function NextLiveBandCards({ bands }: { bands: BandSummary[] }) {
  const [selectedBandId, setSelectedBandId] = useState(bands[0]?.id ?? "");
  const selectedBand = bands.find((band) => band.id === selectedBandId) ?? bands[0];

  if (!selectedBand) return null;

  const bandHeadingId = `next-live-band-${selectedBand.id}`;
  const songMemoTitleId = `song-memo-title-${selectedBand.id}`;

  return (
    <>
      <section className={styles.featuredBandPicker} aria-labelledby="featured-bands-title">
        <div className={styles.featuredBandsHeading}>
          <h2 id="featured-bands-title">次に出るバンド</h2>
          <span>{bands.length}組</span>
        </div>
        <ul className={styles.featuredBandGrid}>
          {bands.map((band, index) => {
            const isSelected = band.id === selectedBand.id;
            return (
              <li key={band.id}>
                <button
                  aria-controls="selected-band-songs"
                  aria-pressed={isSelected}
                  className={styles.featuredBandCard}
                  type="button"
                  onClick={() => setSelectedBandId(band.id)}
                >
                  <span className={styles.featuredBandNumber}>{index + 1}</span>
                  <span className={styles.featuredBandCardText}>
                    <span className={styles.featuredBandCardName}>{band.name}</span>
                    <span className={styles.featuredBandCardMeta}>
                      本番曲 {band.confirmedSongs.length ? `${band.confirmedSongs.length}曲` : "未登録"}
                    </span>
                  </span>
                  <span className={styles.featuredBandCardMark} aria-hidden="true">{isSelected ? "♥" : "♡"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section
        className={styles.featuredBand}
        aria-labelledby={bandHeadingId}
        aria-live="polite"
        id="selected-band-songs"
      >
        <h2 className={styles.bandName} id={bandHeadingId}>{selectedBand.name}</h2>

        {selectedBand.confirmedSongs.length ? (
          <div className={styles.songArea}>
            <span className={styles.songLabel}>♪ SONG MEMO ♡</span>
            <section className={styles.songMemo} aria-labelledby={songMemoTitleId}>
              <span className={styles.memoHeart} aria-hidden="true">♡</span>
              <h3 className={styles.songMemoTitle} id={songMemoTitleId}>ライブで演奏する曲</h3>
              <ol className={styles.songList}>
                {selectedBand.confirmedSongs.map((song, index) => (
                  <li className={styles.songItem} key={song.id}>
                    <span className={styles.songNote} aria-hidden="true">{index + 1}</span>
                    <span>{song.title}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        ) : (
          <p className={styles.emptyFeaturedSongs}>本番で演奏する曲はまだ登録されていません。</p>
        )}

        <Link className={styles.bandButton} href={`/bands/${selectedBand.id}`}>
          <span className={styles.buttonHeart} aria-hidden="true">♡</span>
          <span>このバンドを見る</span>
          <ArrowRightIcon width={17} height={17} />
          <span className={styles.buttonHeart} aria-hidden="true">♡</span>
        </Link>
      </section>
    </>
  );
}
