"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createBandAction, joinBandAction, previewInviteAction } from "@/features/bands/actions";
import { initialActionState } from "@/lib/action-state";
import { FormFeedback, SubmitButton, inputClass, textareaClass } from "@/components/form-parts";
import { CheckIcon, MusicIcon } from "@/components/icons";
import { PartSelector } from "@/components/part-selector";

export function CreateBandForm() {
  const [state, action] = useActionState(createBandAction, initialActionState);

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <label className="block text-sm font-semibold" htmlFor="band-name">バンド名</label>
        <input className={inputClass} id="band-name" name="name" placeholder="Midnight Echoes" maxLength={60} required />
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-semibold" htmlFor="band-description">紹介文 <span className="font-normal text-[var(--muted)]">（任意）</span></label>
        <textarea className={textareaClass} id="band-description" name="description" placeholder="どんなバンドかをひとこと" maxLength={300} />
      </div>
      <p className="game-note px-4 py-3 text-xs leading-5">♡ 作成した人が、このバンドで唯一の代表者になります。</p>
      <FormFeedback state={state} />
      {state.data?.inviteCode ? <InviteCode code={state.data.inviteCode} /> : null}
      {state.data?.bandId ? (
        <Link className="game-button-primary flex h-14 w-full items-center justify-center" href={`/bands/${state.data.bandId}`}>作成したバンドを開く</Link>
      ) : (
        <SubmitButton className="h-14 w-full" pendingLabel="作成中…">バンドを作る</SubmitButton>
      )}
    </form>
  );
}

export function JoinBandForm() {
  const [previewState, previewAction] = useActionState(previewInviteAction, initialActionState);
  const [joinState, joinAction] = useActionState(joinBandAction, initialActionState);

  if (previewState.status === "success" && previewState.data?.bandName && previewState.data.code) {
    return (
      <form action={joinAction} className="space-y-5">
        <input type="hidden" name="code" value={previewState.data.code} />
        <div className="game-note p-5 text-center">
          <span className="game-icon-tile mx-auto h-12 w-12"><MusicIcon /></span>
          <p className="mt-4 text-xs font-medium text-[var(--muted)]">このバンドに参加します</p>
          <h2 className="mt-1 text-xl font-semibold">{previewState.data.bandName}</h2>
        </div>
        <PartSelector idPrefix="join-part" />
        <FormFeedback state={joinState} />
        <SubmitButton className="h-14 w-full gap-2" pendingLabel="参加中…"><CheckIcon width={19} height={19} />参加する</SubmitButton>
        <button className="w-full text-sm font-semibold text-[var(--muted)] underline underline-offset-4" type="button" onClick={() => window.location.reload()}>コードを入力し直す</button>
      </form>
    );
  }

  return (
    <form action={previewAction} className="space-y-5">
      <div className="space-y-2">
        <label className="block text-sm font-semibold" htmlFor="invite-code">招待コード</label>
        <input className={`${inputClass} text-center font-mono text-lg font-semibold uppercase tracking-[0.12em]`} id="invite-code" name="code" placeholder="ABCD-EFGH-IJKL" autoCapitalize="characters" autoComplete="off" required />
      </div>
      <p className="text-xs leading-5 text-[var(--muted)]">代表者から共有されたコードを入力すると、参加先のバンド名を確認できます。</p>
      <FormFeedback state={previewState} />
      <SubmitButton className="h-14 w-full" pendingLabel="確認中…">参加先を確認する</SubmitButton>
    </form>
  );
}

function InviteCode({ code }: { code: string }) {
  return (
    <div className="game-note p-4 text-center">
      <p className="text-xs font-medium text-[var(--muted)]">発行された招待コード</p>
      <p className="mt-2 font-mono text-lg font-bold tracking-[0.12em] text-[var(--brand-strong)]">{code}</p>
    </div>
  );
}
