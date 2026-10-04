import "server-only";

import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";

export function formValue(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

export function errorState(message: string): ActionState {
  return { status: "error", message };
}

export function successState(message: string, data?: ActionState["data"]): ActionState {
  return { status: "success", message, data };
}

export function messageForError(message: string) {
  const knownMessages: Record<string, string> = {
    invalid_invite_code: "招待コードが見つからないか、すでに無効になっています。",
    already_a_member: "すでにこのバンドへ参加しています。",
    representative_only: "この操作は代表者だけが行えます。",
    member_only: "代表者は退会できません。バンドを削除する必要があります。",
    not_a_band_member: "このバンドに所属していないため操作できません。",
    suggestion_owner_only: "自分が追加した曲だけ削除できます。",
    invalid_member: "対象のメンバーが見つかりません。",
    invalid_spotify_url: "Spotifyの曲ページのリンクを確認してください。",
    invalid_song_order: "曲の追加・削除が反映されている可能性があります。画面を再読み込みして、もう一度並べ替えてください。",
    too_many_songs: "一度に並べ替えられる曲は100曲までです。",
  };

  return knownMessages[message] ?? "処理に失敗しました。少し時間をおいて、もう一度お試しください。";
}

export async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (error || !userId) throw new Error("not_authenticated");
  return { supabase, userId };
}
