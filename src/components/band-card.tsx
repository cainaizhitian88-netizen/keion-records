import Link from "next/link";
import type { BandSummary } from "@/features/bands/types";
import { ArrowRightIcon, MusicIcon } from "@/components/icons";

export function BandCard({ band }: { band: BandSummary }) {
  return (
    <article>
      <Link
        className="game-card block transition hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[var(--brand-soft)]"
        href={`/bands/${band.id}`}
        aria-label={`${band.name}の詳細を見る`}
      >
        <div className="game-panel-bar"><span>{band.role === "代表者" ? "♡ リーダーをしてるよ" : "♪ メンバーとして参加中"}</span><span>{band.memberCount}人</span></div>
        <div className="flex items-start gap-4 p-5">
          <div className="game-icon-tile h-13 w-13 shrink-0">
            <MusicIcon width={24} height={24} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate text-lg text-[var(--ink)]">{band.name}</h2>
              </div>
              <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--brand-strong)]">
                <ArrowRightIcon width={19} height={19} />
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
              <span className="game-chip">パート：{band.myInstrument}</span>
            </div>
          </div>
        </div>

        {band.confirmedSongs.length > 0 ? (
          <div className="border-t border-[var(--line)] bg-[var(--brand-pale)] px-5 py-3.5">
            <p className="pixel-label text-[11px]">♪ やる曲</p>
            <p className="mt-1 truncate text-sm font-medium text-[var(--ink)]">
              {band.confirmedSongs.map((song) => song.title).join(" / ")}
            </p>
          </div>
        ) : null}
      </Link>
    </article>
  );
}
