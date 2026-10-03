"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { inputClass } from "@/components/form-parts";
import type { SpotifyTrackSearchResult } from "@/features/songs/types";

export function SongFields({
  idPrefix,
  label,
  placeholder,
}: {
  idPrefix: string;
  label: string;
  placeholder: string;
}) {
  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState<SpotifyTrackSearchResult[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<SpotifyTrackSearchResult | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "results" | "empty" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (selectedTrack && query === selectedTrack.name) return;
    if (query.trim().length < 2) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setStatus("loading");
      setMessage("");

      try {
        const response = await fetch(`/api/spotify/search?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        const body = await response.json() as { tracks?: SpotifyTrackSearchResult[]; error?: string };
        if (!response.ok) throw new Error(body.error || "Spotifyで検索できませんでした。");

        const nextTracks = Array.isArray(body.tracks) ? body.tracks : [];
        setTracks(nextTracks);
        setStatus(nextTracks.length ? "results" : "empty");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setTracks([]);
        setStatus("error");
        setMessage(error instanceof Error ? error.message : "Spotifyで検索できませんでした。");
      }
    }, 550);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, selectedTrack]);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="block text-sm font-semibold" htmlFor={`${idPrefix}-search`}>{label}</label>
        <input
          className={inputClass}
          id={`${idPrefix}-search`}
          maxLength={100}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelectedTrack(null);
            setTracks([]);
            setStatus("idle");
            setMessage("");
          }}
          placeholder={`${placeholder}・アーティスト名`}
          required
          type="search"
          value={query}
        />
        <input name="title" type="hidden" value={selectedTrack?.name ?? query.trim()} />
        <input name="spotifyUrl" type="hidden" value={selectedTrack?.spotifyUrl ?? ""} />
        <p className="text-[11px] leading-5 text-[var(--muted)]">2文字以上入力すると、Spotifyの曲を自動で検索します。</p>
      </div>

      <div aria-live="polite">
        {status === "loading" ? (
          <p className="game-note px-3.5 py-3 text-xs font-semibold">♪ Spotifyで検索中…</p>
        ) : null}
        {status === "error" ? (
          <p className="rounded-[14px] border border-[#efbfd0] bg-[#fff1f5] px-3.5 py-3 text-xs font-semibold leading-5 text-[var(--danger)]" role="alert">{message}</p>
        ) : null}
        {status === "empty" ? (
          <p className="game-note px-3.5 py-3 text-xs leading-5">Spotifyで候補が見つかりませんでした。アーティスト名も入れてお試しください。</p>
        ) : null}

        {status === "results" ? (
          <div className="overflow-hidden rounded-[16px] border border-[var(--line)] bg-white">
            <p className="border-b border-[var(--line)] bg-[var(--brand-pale)] px-3.5 py-2 text-xs font-semibold text-[var(--brand-strong)]">
              正しい曲を選んでください
            </p>
            <ul className="divide-y divide-[var(--line)]">
              {tracks.map((track) => (
                <li key={track.id}>
                  <button
                    className="flex w-full items-center gap-3 px-3 py-3 text-left transition hover:bg-[var(--brand-pale)] focus:bg-[var(--brand-pale)]"
                    onClick={() => {
                      setSelectedTrack(track);
                      setQuery(track.name);
                      setTracks([]);
                      setStatus("idle");
                    }}
                    type="button"
                  >
                    {track.imageUrl ? (
                      <Image alt="" className="h-12 w-12 shrink-0 rounded-[10px] object-cover" height={48} src={track.imageUrl} width={48} />
                    ) : (
                      <span aria-hidden="true" className="game-icon-tile h-12 w-12 shrink-0 text-lg">♪</span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{track.name}</span>
                      <span className="mt-0.5 block truncate text-xs text-[var(--muted)]">{track.artists}</span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-[var(--brand-strong)]">選ぶ</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {selectedTrack ? (
          <div className="game-note flex items-center gap-3 px-3.5 py-3">
            {selectedTrack.imageUrl ? (
              <Image alt="" className="h-12 w-12 shrink-0 rounded-[10px] object-cover" height={48} src={selectedTrack.imageUrl} width={48} />
            ) : (
              <span aria-hidden="true" className="game-icon-tile h-12 w-12 shrink-0 text-lg">♪</span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-semibold text-[var(--brand-strong)]">Spotifyリンク設定済み</span>
              <span className="mt-0.5 block truncate text-sm font-semibold">{selectedTrack.name}</span>
              <span className="block truncate text-xs text-[var(--muted)]">{selectedTrack.artists}</span>
            </span>
            <button
              className="shrink-0 text-xs font-semibold text-[var(--brand-strong)] underline underline-offset-4"
              onClick={() => {
                setSelectedTrack(null);
                setQuery("");
              }}
              type="button"
            >
              選び直す
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
