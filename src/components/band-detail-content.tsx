import {
  deleteBandAction,
  leaveBandAction,
  removeMemberAction,
} from "@/features/bands/actions";
import type { BandDetail } from "@/features/bands/types";
import { deleteSuggestionAction } from "@/features/songs/actions";
import {
  BandSettingsForm,
  ConfirmedSongForm,
  InstrumentForm,
  InviteRegenerateForm,
  SuggestionForm,
} from "@/components/band-detail-forms";
import { ConfirmedSongList } from "@/components/confirmed-song-list";
import { ExpandableDetailSection } from "@/components/expandable-detail-section";
import { ConfirmSubmitButton } from "@/components/form-parts";
import { MusicIcon, TrashIcon } from "@/components/icons";
import { SpotifyLinkButton } from "@/components/spotify-link-button";
import { formatLiveDateSchedule } from "@/lib/live-dates";

function ConfirmedSongsSection({
  bandId,
  isRepresentative,
  songs,
}: {
  bandId: string;
  isRepresentative: boolean;
  songs: BandDetail["confirmedSongs"];
}) {
  return (
    <ExpandableDetailSection
      count={`${songs.length}曲`}
      description="ライブで演奏する曲"
      title="やる曲"
      titleId="confirmed-songs-title"
    >
      {songs.length ? (
        <ConfirmedSongList
          bandId={bandId}
          isRepresentative={isRepresentative}
          key={songs.map((song) => song.id).join(":")}
          songs={songs}
        />
      ) : (
        <p className="game-note px-4 py-5 text-center text-sm text-[var(--muted)]">まだやる曲は決まっていません。</p>
      )}
      {isRepresentative ? <ConfirmedSongForm bandId={bandId} /> : null}
    </ExpandableDetailSection>
  );
}

function PastSongsSection({ pastLives }: { pastLives: BandDetail["pastLives"] }) {
  const songCount = pastLives.reduce((total, pastLive) => total + pastLive.songs.length, 0);

  return (
    <ExpandableDetailSection
      className="mt-5"
      count={`${songCount}曲`}
      description="終了したライブのセットリスト"
      title="過去にやった曲"
      titleId="past-songs-title"
    >
      {pastLives.length ? (
        <div className="space-y-4">
          {pastLives.map((pastLive) => (
            <section className="rounded-[18px] border border-[var(--line)] bg-[var(--brand-pale)] p-4" key={pastLive.id}>
              <div className="border-b border-dashed border-[var(--line)] pb-3">
                <h3 className="font-pixel text-base text-[var(--brand-strong)]">
                  {pastLive.liveName || "ライブ名未設定"}
                </h3>
                <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                  {formatLiveDateSchedule(pastLive.liveDates)}
                  {pastLive.liveVenue ? ` · ${pastLive.liveVenue}` : ""}
                </p>
              </div>
              <ol className="mt-3 space-y-3">
                {pastLive.songs.map((song, index) => (
                  <li className="rounded-[14px] border border-[var(--line)] bg-white px-3.5 py-3" key={song.id}>
                    <div className="flex items-center gap-3">
                      <span className="game-icon-tile h-9 w-9 shrink-0 text-xs font-bold">{index + 1}</span>
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{song.title}</span>
                    </div>
                    <SpotifyLinkButton spotifyUrl={song.spotifyUrl} title={song.title} />
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      ) : (
        <p className="game-note px-4 py-5 text-center text-sm text-[var(--muted)]">まだ過去のセットリストはありません。</p>
      )}
    </ExpandableDetailSection>
  );
}

function WantedSongsSection({ bandId, songs }: { bandId: string; songs: BandDetail["wantedSongs"] }) {
  return (
    <ExpandableDetailSection
      className="mt-5"
      count={`${songs.length}曲`}
      description="メンバーから集まった候補曲"
      title="みんなのやりたい曲"
      titleId="wanted-songs-title"
    >
      <p className="game-note px-3.5 py-3 text-xs leading-5">
        ♡ 提案者の名前は表示されません。気になる曲をみんなで相談してみましょう。
      </p>

      <SuggestionForm bandId={bandId} />

      {songs.length ? (
        <ul className="mt-4 space-y-3">
          {songs.map((song) => (
            <li className="rounded-[16px] border border-[var(--line)] bg-white px-4 py-4" key={song.id}>
              <div className="flex items-center gap-3">
                <span className="game-icon-tile h-10 w-10 shrink-0"><MusicIcon width={19} height={19} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{song.title}</span>
                </span>
                {song.isMine ? (
                  <form action={deleteSuggestionAction}>
                    <input type="hidden" name="bandId" value={bandId} />
                    <input type="hidden" name="suggestionId" value={song.id} />
                    <ConfirmSubmitButton message={`「${song.title}」をやりたい曲から削除しますか？`}>
                      <TrashIcon width={15} height={15} />
                      <span className="sr-only">{song.title}を削除</span>
                    </ConfirmSubmitButton>
                  </form>
                ) : null}
              </div>
              <SpotifyLinkButton spotifyUrl={song.spotifyUrl} title={song.title} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="game-note mt-4 px-4 py-6 text-center text-sm text-[var(--muted)]">まだ提案された曲はありません。</p>
      )}
    </ExpandableDetailSection>
  );
}

function MembersSection({
  bandId,
  isRepresentative,
  members,
}: {
  bandId: string;
  isRepresentative: boolean;
  members: BandDetail["members"];
}) {
  return (
    <ExpandableDetailSection
      className="mt-5"
      count={`${members.length}人`}
      title="メンバー"
      titleId="members-title"
    >
      <ul className="space-y-3">
        {members.map((member) => (
          <li className="flex items-center gap-3 rounded-[16px] border border-[var(--line)] bg-[var(--brand-pale)] p-4" key={member.id}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-white text-sm font-bold text-[var(--brand-strong)]">
              {member.name.slice(0, 1)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-semibold">{member.name}</p>
                {member.role === "representative" ? <span className="game-chip px-2 py-0.5 text-[9px]">代表者</span> : null}
              </div>
              <p className="mt-1 truncate text-xs text-[var(--muted)]">{member.grade} · {member.instrument}</p>
            </div>
            {isRepresentative && member.role === "member" ? (
              <form action={removeMemberAction}>
                <input type="hidden" name="bandId" value={bandId} />
                <input type="hidden" name="memberId" value={member.id} />
                <ConfirmSubmitButton message={`${member.name}さんをバンドから外しますか？`}>外す</ConfirmSubmitButton>
              </form>
            ) : null}
          </li>
        ))}
      </ul>
    </ExpandableDetailSection>
  );
}

function MembershipSettings({
  bandId,
  instrument,
  isRepresentative,
}: {
  bandId: string;
  instrument: string;
  isRepresentative: boolean;
}) {
  return (
    <section className="game-panel mt-5 p-5" aria-label="パート設定">
      <InstrumentForm bandId={bandId} instrument={instrument} />
      {!isRepresentative ? (
        <form action={leaveBandAction} className="mt-5 border-t border-[var(--line)] pt-5">
          <input type="hidden" name="bandId" value={bandId} />
          <ConfirmSubmitButton className="w-full" message="このバンドから退会しますか？">このバンドから退会</ConfirmSubmitButton>
        </form>
      ) : null}
    </section>
  );
}

function RepresentativeMenu({ band }: { band: BandDetail }) {
  return (
    <ExpandableDetailSection
      className="mt-5"
      description="バンド・ライブ情報、招待コード、削除"
      title="代表者メニュー"
      titleId="management-title"
    >
      <div className="space-y-7">
        <BandSettingsForm
          bandId={band.id}
          name={band.name}
          liveName={band.liveName}
          liveDates={band.liveDates}
          liveVenue={band.liveVenue}
        />
        <div className="border-t border-[var(--line)] pt-6">
          <h3 className="text-sm font-semibold">招待コード</h3>
          <div className="mt-3"><InviteRegenerateForm bandId={band.id} /></div>
        </div>
        <form action={deleteBandAction} className="border-t border-[var(--line)] pt-6">
          <input type="hidden" name="bandId" value={band.id} />
          <p className="mb-3 text-xs leading-5 text-[var(--muted)]">
            代表者の引継ぎはありません。代表者が抜ける場合はバンドを削除します。この操作は元に戻せません。
          </p>
          <ConfirmSubmitButton className="w-full" message={`「${band.name}」を完全に削除しますか？`}>
            バンドを削除
          </ConfirmSubmitButton>
        </form>
      </div>
    </ExpandableDetailSection>
  );
}

export function BandDetailContent({ band, pageError }: { band: BandDetail; pageError?: string }) {
  const isRepresentative = band.role === "代表者";

  return (
    <div className="content-surface px-5 pb-8 pt-7">
      {pageError ? (
        <p className="mb-5 rounded-[14px] border border-[#efbfd0] bg-[#fff1f5] px-4 py-3 text-sm text-[var(--danger)]" role="alert">
          {pageError}
        </p>
      ) : null}
      <ConfirmedSongsSection bandId={band.id} isRepresentative={isRepresentative} songs={band.confirmedSongs} />
      <PastSongsSection pastLives={band.pastLives} />
      <WantedSongsSection bandId={band.id} songs={band.wantedSongs} />
      <MembersSection bandId={band.id} isRepresentative={isRepresentative} members={band.members} />
      <MembershipSettings bandId={band.id} instrument={band.myInstrument} isRepresentative={isRepresentative} />
      {isRepresentative ? <RepresentativeMenu band={band} /> : null}
    </div>
  );
}
