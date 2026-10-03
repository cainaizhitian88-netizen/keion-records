"use client";

import { useActionState, useState } from "react";
import {
  regenerateInviteAction,
  updateBandAction,
  updateInstrumentAction,
} from "@/features/bands/actions";
import { addConfirmedSongAction, addSuggestionAction } from "@/features/songs/actions";
import { initialActionState } from "@/lib/action-state";
import { FormFeedback, SubmitButton, inputClass } from "@/components/form-parts";
import { PartSelector } from "@/components/part-selector";
import { SongFields } from "@/components/song-fields";
import { MAX_LIVE_DATES } from "@/lib/live-dates";

export function SuggestionForm({ bandId }: { bandId: string }) {
  const [state, action] = useActionState(addSuggestionAction, initialActionState);
  return (
    <form action={action} className="mt-4 space-y-4">
      <input type="hidden" name="bandId" value={bandId} />
      <SongFields idPrefix="suggestion" label="やりたい曲" placeholder="曲名を入力" />
      <FormFeedback state={state} />
      <SubmitButton className="w-full" pendingLabel="追加中…">やりたい曲に追加</SubmitButton>
    </form>
  );
}

export function InstrumentForm({ bandId, instrument }: { bandId: string; instrument: string }) {
  const [state, action] = useActionState(updateInstrumentAction, initialActionState);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="bandId" value={bandId} />
      <PartSelector idPrefix="my-part" initialValue={instrument} />
      <FormFeedback state={state} />
      <SubmitButton tone="soft" className="w-full">パートを保存</SubmitButton>
    </form>
  );
}

export function ConfirmedSongForm({ bandId }: { bandId: string }) {
  const [state, action] = useActionState(addConfirmedSongAction, initialActionState);
  return (
    <form action={action} className="mt-4 space-y-4">
      <input type="hidden" name="bandId" value={bandId} />
      <SongFields idPrefix="confirmed" label="やる曲" placeholder="曲名を入力" />
      <FormFeedback state={state} />
      <SubmitButton tone="soft" className="w-full border-0" pendingLabel="追加中…">やる曲に追加</SubmitButton>
    </form>
  );
}

export function BandSettingsForm({
  bandId,
  name,
  liveName,
  liveDates,
  liveVenue,
}: {
  bandId: string;
  name: string;
  liveName: string | null;
  liveDates: string[];
  liveVenue: string | null;
}) {
  const [state, action] = useActionState(updateBandAction, initialActionState);
  const [dateFields, setDateFields] = useState(liveDates.length ? liveDates : [""]);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="bandId" value={bandId} />
      <div className="space-y-2">
        <label className="block text-sm font-semibold" htmlFor="settings-name">バンド名</label>
        <input className={inputClass} id="settings-name" name="name" defaultValue={name} maxLength={60} required />
      </div>
      <fieldset className="space-y-4 border-t border-[var(--line)] pt-5">
        <legend className="px-1 text-sm font-semibold">ライブ情報</legend>
        <p className="text-xs leading-5 text-[var(--muted)]">
          同じライブの出演日を複数登録できます。ホームでは一番近い日付を基準にバンドを選び、今後の出演日をまとめて表示します。
        </p>
        <div className="space-y-2">
          <label className="block text-sm font-semibold" htmlFor="settings-live-name">ライブ名</label>
          <input className={inputClass} id="settings-live-name" name="liveName" defaultValue={liveName ?? ""} maxLength={80} placeholder="新歓ライブ" />
        </div>
        <div className="space-y-2.5">
          <span className="block text-sm font-semibold">日付</span>
          {dateFields.map((date, index) => (
            <div className="flex items-center gap-2" key={index}>
              <label className="sr-only" htmlFor={`settings-live-date-${index}`}>日付 {index + 1}</label>
              <input
                className={inputClass}
                id={`settings-live-date-${index}`}
                name="liveDates"
                onChange={(event) => setDateFields((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))}
                type="date"
                value={date}
              />
              {dateFields.length > 1 ? (
                <button
                  aria-label={`${index + 1}つ目の日付を削除`}
                  className="game-button-soft flex h-13 w-13 shrink-0 items-center justify-center text-lg text-[var(--brand-strong)]"
                  onClick={() => setDateFields((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                  type="button"
                >
                  −
                </button>
              ) : null}
            </div>
          ))}
          {dateFields.length < MAX_LIVE_DATES ? (
            <button
              className="game-button-soft flex min-h-11 w-full items-center justify-center text-sm font-semibold"
              onClick={() => setDateFields((current) => [...current, ""])}
              type="button"
            >
              ＋ 日付を追加
            </button>
          ) : null}
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-semibold" htmlFor="settings-live-venue">会場</label>
          <input className={inputClass} id="settings-live-venue" name="liveVenue" defaultValue={liveVenue ?? ""} maxLength={100} placeholder="学生ホール" />
        </div>
      </fieldset>
      <FormFeedback state={state} />
      <SubmitButton tone="soft" className="w-full">バンド・ライブ情報を保存</SubmitButton>
    </form>
  );
}

export function InviteRegenerateForm({ bandId }: { bandId: string }) {
  const [state, action] = useActionState(regenerateInviteAction, initialActionState);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="bandId" value={bandId} />
      <p className="text-xs leading-5 text-[var(--muted)]">再発行すると古いコードはすぐに使えなくなります。現在のコードは安全のため再表示できません。</p>
      <FormFeedback state={state} />
      {state.data?.inviteCode ? (
        <div className="game-note p-4 text-center">
          <p className="text-[11px] text-[var(--muted)]">新しい招待コード（今だけ表示）</p>
          <p className="mt-2 select-all font-mono text-lg font-bold tracking-[0.1em] text-[var(--brand-strong)]">{state.data.inviteCode}</p>
        </div>
      ) : null}
      <SubmitButton tone="soft" className="w-full" pendingLabel="再発行中…">招待コードを再発行</SubmitButton>
    </form>
  );
}
