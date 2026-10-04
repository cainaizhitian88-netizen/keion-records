"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { errorState, formValue, messageForError, requireUser, successState } from "@/features/shared/action-helpers";
import { optionalSpotifyUrl } from "@/features/songs/form-values";

export async function addSuggestionAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const bandId = formValue(formData, "bandId");
  const title = formValue(formData, "title");
  const { error: spotifyError, spotifyUrl } = optionalSpotifyUrl(formData);
  if (!title) return errorState("曲名を入力してください。");
  if (title.length > 120) return errorState("曲名は120文字以内で入力してください。");
  if (spotifyError) return errorState(spotifyError);
  if (!isSupabaseConfigured()) return successState("プレビューでは保存されません。提案者名は一覧に表示されません。");

  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("add_song_suggestion", {
    p_band_id: bandId,
    p_title: title,
    p_spotify_url: spotifyUrl,
  });
  if (error) return errorState(messageForError(error.message));
  revalidatePath(`/bands/${bandId}`);
  return successState("やりたい曲を追加しました。");
}

export async function deleteSuggestionAction(formData: FormData) {
  const bandId = formValue(formData, "bandId");
  const suggestionId = formValue(formData, "suggestionId");
  if (isSupabaseConfigured()) {
    const { supabase } = await requireUser();
    const { error } = await supabase.rpc("delete_song_suggestion", { p_suggestion_id: suggestionId });
    if (error) redirect(`/bands/${bandId}?error=${encodeURIComponent(messageForError(error.message))}`);
    revalidatePath(`/bands/${bandId}`);
  }
}

export async function addConfirmedSongAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const bandId = formValue(formData, "bandId");
  const title = formValue(formData, "title");
  const { error: spotifyError, spotifyUrl } = optionalSpotifyUrl(formData);
  if (!title) return errorState("曲名を入力してください。");
  if (title.length > 120) return errorState("曲名は120文字以内で入力してください。");
  if (spotifyError) return errorState(spotifyError);
  if (!isSupabaseConfigured()) return successState("プレビューでは保存されません。実際は代表者だけが追加できます。");

  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("add_confirmed_song", {
    p_band_id: bandId,
    p_title: title,
    p_spotify_url: spotifyUrl,
  });
  if (error) return errorState(messageForError(error.message));
  revalidatePath(`/bands/${bandId}`);
  revalidatePath("/bands");
  return successState("やる曲を追加しました。");
}

export async function reorderConfirmedSongsAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const bandId = formValue(formData, "bandId");
  const songOrder = formValue(formData, "songOrder");
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  let songIds: string[];
  try {
    const parsedOrder: unknown = JSON.parse(songOrder);
    if (!Array.isArray(parsedOrder) || !parsedOrder.every((value) => typeof value === "string" && value.length > 0)) {
      return errorState("曲順を読み取れませんでした。画面を再読み込みして、もう一度お試しください。");
    }
    songIds = parsedOrder;
  } catch {
    return errorState("曲順を読み取れませんでした。画面を再読み込みして、もう一度お試しください。");
  }

  if (!bandId || songIds.length > 100 || new Set(songIds).size !== songIds.length) {
    return errorState("曲順を読み取れませんでした。画面を再読み込みして、もう一度お試しください。");
  }
  if (!isSupabaseConfigured()) return successState("プレビューでは保存されません。実際はこの順番で保存されます。");
  if (!uuidPattern.test(bandId) || !songIds.every((songId) => uuidPattern.test(songId))) {
    return errorState("曲順を読み取れませんでした。画面を再読み込みして、もう一度お試しください。");
  }

  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("reorder_band_songs", {
    p_band_id: bandId,
    p_song_ids: songIds,
  });
  if (error) return errorState(messageForError(error.message));
  revalidatePath(`/bands/${bandId}`);
  revalidatePath("/bands");
  return successState("曲順を保存しました。");
}

export async function deleteConfirmedSongAction(formData: FormData) {
  const bandId = formValue(formData, "bandId");
  const songId = formValue(formData, "songId");
  if (isSupabaseConfigured()) {
    const { supabase } = await requireUser();
    const { error } = await supabase.from("band_songs").delete().eq("id", songId).eq("band_id", bandId);
    if (error) redirect(`/bands/${bandId}?error=${encodeURIComponent(messageForError(error.message))}`);
    revalidatePath(`/bands/${bandId}`);
    revalidatePath("/bands");
  }
}
