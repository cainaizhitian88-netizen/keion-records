"use server";

import { revalidatePath } from "next/cache";
import type { ActionState } from "@/lib/action-state";
import { isGradeOption } from "@/lib/grades";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isThemeColor } from "@/lib/themes";
import { errorState, formValue, messageForError, requireUser, successState } from "@/features/shared/action-helpers";

export async function updateProfileAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const displayName = formValue(formData, "displayName");
  const grade = formValue(formData, "grade");
  const theme = formValue(formData, "theme");
  if (!displayName || !grade || !theme) return errorState("名前・学年・テーマカラーを入力してください。");
  if (displayName.length > 40) return errorState("名前は40文字以内で入力してください。");
  if (!isGradeOption(grade)) return errorState("学年を1回生から7回生の中から選んでください。");
  if (!isThemeColor(theme)) return errorState("テーマカラーを選び直してください。");

  if (!isSupabaseConfigured()) return successState("プレビューでは保存されません。");
  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: displayName, grade, theme_color: theme })
    .eq("id", userId);
  if (error) return errorState(messageForError(error.message));
  revalidatePath("/profile");
  revalidatePath("/bands");
  revalidatePath("/bands/new");
  revalidatePath("/bands/join");
  return successState("プロフィールを保存しました。");
}
