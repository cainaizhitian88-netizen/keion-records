"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { ConfirmSubmitButton, FormFeedback } from "@/components/form-parts";
import { TrashIcon } from "@/components/icons";
import { SpotifyLinkButton } from "@/components/spotify-link-button";
import { deleteConfirmedSongAction, reorderConfirmedSongsAction } from "@/features/songs/actions";
import { initialActionState } from "@/lib/action-state";

type ConfirmedSong = {
  id: string;
  title: string;
  spotifyUrl: string | null;
};

function moveSong(songs: ConfirmedSong[], sourceId: string, targetId: string) {
  const sourceIndex = songs.findIndex((song) => song.id === sourceId);
  const targetIndex = songs.findIndex((song) => song.id === targetId);
  if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) return songs;

  const nextSongs = [...songs];
  const [movedSong] = nextSongs.splice(sourceIndex, 1);
  nextSongs.splice(targetIndex, 0, movedSong);
  return nextSongs;
}

function SaveOrderButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      className="game-button-soft flex min-h-12 w-full items-center justify-center rounded-[17px] px-5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
      disabled={disabled || pending}
      type="submit"
    >
      {pending ? "保存中…" : "曲順を保存"}
    </button>
  );
}

export function ConfirmedSongList({
  bandId,
  songs,
  isRepresentative,
}: {
  bandId: string;
  songs: ConfirmedSong[];
  isRepresentative: boolean;
}) {
  const [orderedSongs, setOrderedSongs] = useState(songs);
  const [state, formAction] = useActionState(reorderConfirmedSongsAction, initialActionState);
  const initialOrder = songs.map((song) => song.id).join("|");
  const currentOrder = orderedSongs.map((song) => song.id).join("|");
  const isDirty = initialOrder !== currentOrder;

  function moveBy(songId: string, offset: -1 | 1) {
    setOrderedSongs((currentSongs) => {
      const currentIndex = currentSongs.findIndex((song) => song.id === songId);
      const targetIndex = currentIndex + offset;
      if (currentIndex < 0 || targetIndex < 0 || targetIndex >= currentSongs.length) return currentSongs;
      return moveSong(currentSongs, songId, currentSongs[targetIndex].id);
    });
  }

  return (
    <div className="space-y-3">
      {isRepresentative ? (
        <p className="game-note px-3.5 py-2.5 text-xs leading-5 text-[var(--muted)]">
          右端の↑↓ボタンで、本番の演奏順に並べ替えられます。
        </p>
      ) : null}

      <ol className="space-y-2.5">
        {orderedSongs.map((song, index) => (
          <li
            className="rounded-[14px] border border-[var(--line)] bg-[var(--brand-pale)] px-3.5 py-3 text-sm"
            key={song.id}
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-12 shrink-0 items-center justify-center rounded-[12px] bg-[var(--brand-soft)] text-[11px] font-semibold text-[var(--brand-strong)]">
                {index + 1}曲目
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{song.title}</span>
              </span>
              {isRepresentative ? (
                <>
                  <form action={deleteConfirmedSongAction}>
                    <input type="hidden" name="bandId" value={bandId} />
                    <input type="hidden" name="songId" value={song.id} />
                    <ConfirmSubmitButton message={`「${song.title}」をやる曲から削除しますか？`}>
                      <TrashIcon width={16} height={16} />
                      <span className="sr-only">{song.title}を削除</span>
                    </ConfirmSubmitButton>
                  </form>
                  <div className="flex shrink-0 flex-col gap-1">
                    <button
                      aria-label={`${song.title}を1つ上へ移動`}
                      className="game-button-soft flex h-8 w-10 items-center justify-center rounded-[11px] text-base font-bold disabled:cursor-not-allowed disabled:opacity-30"
                      disabled={index === 0}
                      onClick={() => moveBy(song.id, -1)}
                      type="button"
                    >
                      ↑
                    </button>
                    <button
                      aria-label={`${song.title}を1つ下へ移動`}
                      className="game-button-soft flex h-8 w-10 items-center justify-center rounded-[11px] text-base font-bold disabled:cursor-not-allowed disabled:opacity-30"
                      disabled={index === orderedSongs.length - 1}
                      onClick={() => moveBy(song.id, 1)}
                      type="button"
                    >
                      ↓
                    </button>
                  </div>
                </>
              ) : null}
            </div>
            <SpotifyLinkButton spotifyUrl={song.spotifyUrl} title={song.title} />
          </li>
        ))}
      </ol>

      {isRepresentative ? (
        <form action={formAction} className="space-y-2.5">
          <input type="hidden" name="bandId" value={bandId} />
          <input type="hidden" name="songOrder" value={JSON.stringify(orderedSongs.map((song) => song.id))} />
          <p className="text-center text-xs text-[var(--muted)]" aria-live="polite">
            {isDirty ? "順番を変更しました。保存するとホームにも反映されます。" : "現在の曲順は保存済みです。"}
          </p>
          <SaveOrderButton disabled={!isDirty} />
          <FormFeedback state={state} />
        </form>
      ) : null}
    </div>
  );
}
