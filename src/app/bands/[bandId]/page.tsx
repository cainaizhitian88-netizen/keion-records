import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  deleteBandAction,
  leaveBandAction,
  removeMemberAction,
} from "@/features/bands/actions";
import { deleteConfirmedSongAction, deleteSuggestionAction } from "@/features/songs/actions";
import { AppShell } from "@/components/app-shell";
import { ArrowLeftIcon, MusicIcon, TrashIcon, UsersIcon } from "@/components/icons";
import { BottomNav } from "@/components/bottom-nav";
import { PreviewBanner } from "@/components/preview-banner";
import { ConfirmSubmitButton } from "@/components/form-parts";
import { ExpandableDetailSection } from "@/components/expandable-detail-section";
import { SpotifyLinkButton } from "@/components/spotify-link-button";
import {
  BandSettingsForm,
  ConfirmedSongForm,
  InstrumentForm,
  InviteRegenerateForm,
  SuggestionForm,
} from "@/components/band-detail-forms";
import { getBandDetail } from "@/features/bands/queries";
import { getViewer } from "@/features/profile/queries";

export default async function BandDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ bandId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { bandId } = await params;
  const { error: pageError } = await searchParams;
  const viewer = await getViewer();
  if (!viewer) redirect("/");
  const band = await getBandDetail(bandId, viewer.id);

  if (!band) {
    notFound();
  }

  const isRepresentative = band.role === "代表者";

  return (
    <AppShell>
      <PreviewBanner />
      <div className="sticky-app-header">
        <div className="game-topbar"><span>♡ KEION! RECORDS ♪</span><span>♡ ♪</span></div>
        <header className="game-header px-5 pb-9 pt-6">
          <div className="flex items-center justify-between">
            <Link
              className="game-button-soft flex h-10 items-center gap-1.5 px-3 text-sm focus:outline-none focus:ring-4 focus:ring-[var(--brand-soft)]"
              href="/bands"
            >
              <ArrowLeftIcon width={18} height={18} />
              バンド一覧
            </Link>
            <span className="game-chip">
              {band.role}
            </span>
          </div>

          <div className="mt-8 flex items-start gap-4">
            <span className="game-icon-tile flex h-14 w-14 shrink-0 items-center justify-center">
              <MusicIcon width={25} height={25} />
            </span>
            <div className="min-w-0">
              <p className="pixel-label text-[11px]">♪ BAND DETAIL ♡</p>
              <h1 className="brand-title mt-1 truncate text-[26px] text-[var(--brand-strong)]">{band.name}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--muted)]">
                <UsersIcon width={16} height={16} />
                <span>{band.memberCount}人</span>
                <span aria-hidden="true">·</span>
                <span>パート：{band.myInstrument}</span>
              </div>
            </div>
          </div>
          {band.description ? <p className="mt-5 text-sm leading-6 text-[var(--muted)]">{band.description}</p> : null}
        </header>
      </div>

      <div className="content-surface px-5 pb-8 pt-7">
        {pageError ? <p className="mb-5 rounded-[14px] border border-[#efbfd0] bg-[#fff1f5] px-4 py-3 text-sm text-[var(--danger)]" role="alert">{pageError}</p> : null}
        <ExpandableDetailSection
          count={`${band.confirmedSongs.length}曲`}
          description="ライブで演奏する曲"
          title="やる曲"
          titleId="confirmed-songs-title"
        >
          {band.confirmedSongs.length ? (
            <ul className="space-y-2.5">
              {band.confirmedSongs.map((song, index) => (
                <li className="rounded-[14px] border border-[var(--line)] bg-[var(--brand-pale)] px-3.5 py-3 text-sm" key={song.id}>
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--brand-soft)] text-[11px] text-[var(--brand-strong)]">{index + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{song.title}</span>
                    </span>
                    {isRepresentative ? (
                      <form action={deleteConfirmedSongAction}>
                        <input type="hidden" name="bandId" value={band.id} />
                        <input type="hidden" name="songId" value={song.id} />
                        <ConfirmSubmitButton message={`「${song.title}」をやる曲から削除しますか？`}><TrashIcon width={16} height={16} /><span className="sr-only">{song.title}を削除</span></ConfirmSubmitButton>
                      </form>
                    ) : null}
                  </div>
                  <SpotifyLinkButton spotifyUrl={song.spotifyUrl} title={song.title} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="game-note px-4 py-5 text-center text-sm text-[var(--muted)]">まだやる曲は決まっていません。</p>
          )}
          {isRepresentative ? <ConfirmedSongForm bandId={band.id} /> : null}
        </ExpandableDetailSection>

        <ExpandableDetailSection
          className="mt-5"
          count={`${band.wantedSongs.length}曲`}
          description="メンバーから集まった候補曲"
          title="みんなのやりたい曲"
          titleId="wanted-songs-title"
        >
          <p className="game-note px-3.5 py-3 text-xs leading-5">
            ♡ 提案者の名前は表示されません。気になる曲をみんなで相談してみましょう。
          </p>

          <SuggestionForm bandId={band.id} />

          {band.wantedSongs.length ? <ul className="mt-4 space-y-3">
            {band.wantedSongs.map((song) => (
              <li
                className="rounded-[16px] border border-[var(--line)] bg-white px-4 py-4"
                key={song.id}
              >
                <div className="flex items-center gap-3">
                  <span className="game-icon-tile h-10 w-10 shrink-0"><MusicIcon width={19} height={19} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{song.title}</span>
                  </span>
                  {song.isMine ? (
                    <form action={deleteSuggestionAction}>
                      <input type="hidden" name="bandId" value={band.id} />
                      <input type="hidden" name="suggestionId" value={song.id} />
                      <ConfirmSubmitButton message={`「${song.title}」をやりたい曲から削除しますか？`}><TrashIcon width={15} height={15} /><span className="sr-only">{song.title}を削除</span></ConfirmSubmitButton>
                    </form>
                  ) : null}
                </div>
                <SpotifyLinkButton spotifyUrl={song.spotifyUrl} title={song.title} />
              </li>
            ))}
          </ul> : <p className="game-note mt-4 px-4 py-6 text-center text-sm text-[var(--muted)]">まだ提案された曲はありません。</p>}
        </ExpandableDetailSection>

        <ExpandableDetailSection
          className="mt-5"
          count={`${band.members.length}人`}
          title="メンバー"
          titleId="members-title"
        >
          <ul className="space-y-3">
            {band.members.map((member) => (
              <li className="flex items-center gap-3 rounded-[16px] border border-[var(--line)] bg-[var(--brand-pale)] p-4" key={member.id}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-white text-sm font-bold text-[var(--brand-strong)]">{member.name.slice(0, 1)}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold">{member.name}</p>
                    {member.role === "representative" ? <span className="game-chip px-2 py-0.5 text-[9px]">代表者</span> : null}
                  </div>
                  <p className="mt-1 truncate text-xs text-[var(--muted)]">{member.grade} · {member.instrument}</p>
                </div>
                {isRepresentative && member.role === "member" ? (
                  <form action={removeMemberAction}>
                    <input type="hidden" name="bandId" value={band.id} />
                    <input type="hidden" name="memberId" value={member.id} />
                    <ConfirmSubmitButton message={`${member.name}さんをバンドから外しますか？`}>外す</ConfirmSubmitButton>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        </ExpandableDetailSection>

        <section className="game-panel mt-5 p-5" aria-label="パート設定">
          <InstrumentForm bandId={band.id} instrument={band.myInstrument} />
          {!isRepresentative ? (
            <form action={leaveBandAction} className="mt-5 border-t border-[var(--line)] pt-5">
              <input type="hidden" name="bandId" value={band.id} />
              <ConfirmSubmitButton className="w-full" message="このバンドから退会しますか？">このバンドから退会</ConfirmSubmitButton>
            </form>
          ) : null}
        </section>

        {isRepresentative ? (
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
                <p className="mb-3 text-xs leading-5 text-[var(--muted)]">代表者の引継ぎはありません。代表者が抜ける場合はバンドを削除します。この操作は元に戻せません。</p>
                <ConfirmSubmitButton className="w-full" message={`「${band.name}」を完全に削除しますか？`}>バンドを削除</ConfirmSubmitButton>
              </form>
            </div>
          </ExpandableDetailSection>
        ) : null}
      </div>

      <BottomNav />
    </AppShell>
  );
}
