"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { isLiveDate, MAX_LIVE_DATES, normalizeLiveDates } from "@/lib/live-dates";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { selectedBandPart } from "@/features/bands/form-values";
import { errorState, formValue, messageForError, requireUser, successState } from "@/features/shared/action-helpers";

export async function createBandAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const name = formValue(formData, "name");
  const description = formValue(formData, "description");

  if (!name) return errorState("バンド名を入力してください。");
  if (name.length > 60) return errorState("バンド名は60文字以内で入力してください。");
  if (description.length > 300) return errorState("紹介文は300文字以内で入力してください。");

  if (!isSupabaseConfigured()) return successState("プレビューでは保存されません。本番接続後は、作成者が代表者になります。", { inviteCode: "PINK-DEMO-CODE" });

  const { supabase } = await requireUser();
  const { data, error } = await supabase.rpc("create_band", { p_name: name, p_description: description });
  if (error || !data?.[0]) return errorState(messageForError(error?.message ?? ""));

  revalidatePath("/bands");
  return successState("バンドを作成しました。招待コードは今だけ表示されます。", {
    bandId: data[0].band_id,
    inviteCode: data[0].invite_code,
  });
}

export async function previewInviteAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const code = formValue(formData, "code").toUpperCase();
  if (!code) return errorState("招待コードを入力してください。");

  if (!isSupabaseConfigured()) return successState("参加先のバンドを確認してください。", { bandId: "midnight-echoes", bandName: "Midnight Echoes", code });

  const { supabase } = await requireUser();
  const { data, error } = await supabase.rpc("preview_band_by_invite_code", { p_code: code });
  if (error || !data?.[0]) return errorState(messageForError(error?.message ?? "invalid_invite_code"));
  return successState("参加先のバンドを確認してください。", { bandId: data[0].band_id, bandName: data[0].band_name, code });
}

export async function joinBandAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const code = formValue(formData, "code").toUpperCase();
  const { error: partError, instrument } = selectedBandPart(formData);
  if (!code) return errorState("招待コードを入力してください。");
  if (partError) return errorState(partError);

  if (!isSupabaseConfigured()) return successState("プレビューでは参加情報を保存しません。実際の接続後は一覧へ追加されます。");

  const { supabase } = await requireUser();
  const { data, error } = await supabase.rpc("join_band_by_code", { p_code: code, p_instrument: instrument });
  if (error || !data) return errorState(messageForError(error?.message ?? ""));
  revalidatePath("/bands");
  redirect(`/bands/${data}`);
}

export async function updateInstrumentAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const bandId = formValue(formData, "bandId");
  const { error: partError, instrument } = selectedBandPart(formData);
  if (partError) return errorState(partError);
  if (!isSupabaseConfigured()) return successState("プレビューでは保存されません。");

  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("band_members").update({ instrument }).eq("band_id", bandId).eq("user_id", userId);
  if (error) return errorState(messageForError(error.message));
  revalidatePath(`/bands/${bandId}`);
  revalidatePath("/bands");
  return successState("このバンドでのパートを保存しました。");
}

export async function updateBandAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const bandId = formValue(formData, "bandId");
  const name = formValue(formData, "name");
  const liveName = formValue(formData, "liveName");
  const submittedLiveDates = formData.getAll("liveDates").map((date) => String(date).trim()).filter(Boolean);
  const liveDates = normalizeLiveDates(submittedLiveDates);
  const liveVenue = formValue(formData, "liveVenue");
  if (!name) return errorState("バンド名を入力してください。");
  if (name.length > 60) return errorState("バンド名は60文字以内で入力してください。");
  if (liveName.length > 80) return errorState("ライブ名は80文字以内で入力してください。");
  if (liveVenue.length > 100) return errorState("会場は100文字以内で入力してください。");
  if (submittedLiveDates.length > MAX_LIVE_DATES) return errorState(`ライブの日付は${MAX_LIVE_DATES}件まで登録できます。`);
  if (liveDates.some((date) => !isLiveDate(date))) return errorState("ライブの日付を正しく入力してください。");
  if (!isSupabaseConfigured()) return successState("プレビューでは保存されません。");

  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("update_band", {
    p_band_id: bandId,
    p_name: name,
    p_live_name: liveName || null,
    p_live_venue: liveVenue || null,
    p_live_dates: liveDates,
  });
  if (error) return errorState(messageForError(error.message));
  revalidatePath(`/bands/${bandId}`);
  revalidatePath("/bands");
  return successState("バンドとライブの情報を保存しました。");
}

export async function regenerateInviteAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const bandId = formValue(formData, "bandId");
  if (!isSupabaseConfigured()) return successState("新しいプレビュー用コードです。", { inviteCode: "PINK-NEW-CODE" });

  const { supabase } = await requireUser();
  const { data, error } = await supabase.rpc("regenerate_invite_code", { p_band_id: bandId });
  if (error || !data) return errorState(messageForError(error?.message ?? ""));
  return successState("新しい招待コードを発行しました。古いコードは無効です。", { inviteCode: data });
}

export async function removeMemberAction(formData: FormData) {
  const bandId = formValue(formData, "bandId");
  const memberId = formValue(formData, "memberId");
  if (isSupabaseConfigured()) {
    const { supabase } = await requireUser();
    const { error } = await supabase.rpc("remove_band_member", { p_band_id: bandId, p_member_id: memberId });
    if (error) redirect(`/bands/${bandId}?error=${encodeURIComponent(messageForError(error.message))}`);
    revalidatePath(`/bands/${bandId}`);
  }
}

export async function leaveBandAction(formData: FormData) {
  const bandId = formValue(formData, "bandId");
  if (isSupabaseConfigured()) {
    const { supabase } = await requireUser();
    const { error } = await supabase.rpc("leave_band", { p_band_id: bandId });
    if (error) redirect(`/bands/${bandId}?error=${encodeURIComponent(messageForError(error.message))}`);
    revalidatePath("/bands");
  }
  redirect("/bands");
}

export async function deleteBandAction(formData: FormData) {
  const bandId = formValue(formData, "bandId");
  if (isSupabaseConfigured()) {
    const { supabase } = await requireUser();
    const { error } = await supabase.from("bands").delete().eq("id", bandId);
    if (error) redirect(`/bands/${bandId}?error=${encodeURIComponent(messageForError(error.message))}`);
    revalidatePath("/bands");
  }
  redirect("/bands");
}
