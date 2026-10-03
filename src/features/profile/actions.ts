"use server";

import { revalidatePath } from "next/cache";
import type { ActionState } from "@/lib/action-state";
import { isGradeOption } from "@/lib/grades";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { errorState, formValue, messageForError, requireUser, successState } from "@/features/shared/action-helpers";

export async function updateProfileAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const displayName = formValue(formData, "displayName");
  const grade = formValue(formData, "grade");
  if (!displayName || !grade) return errorState("名前と学年を入力してください。");
  if (displayName.length > 40) return errorState("名前は40文字以内で入力してください。");
  if (!isGradeOption(grade)) return errorState("学年を1回生から7回生の中から選んでください。");

  if (!isSupabaseConfigured()) return successState("プレビューでは保存されません。");
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("profiles").update({ display_name: displayName, grade }).eq("id", userId);
  if (error) return errorState(messageForError(error.message));
  revalidatePath("/profile");
  revalidatePath("/bands");
  return successState("プロフィールを保存しました。");
}
