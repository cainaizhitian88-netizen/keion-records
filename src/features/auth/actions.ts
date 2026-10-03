"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { isGradeOption } from "@/lib/grades";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { errorState, formValue, successState } from "@/features/shared/action-helpers";

function passwordResetErrorMessage(error: { code?: string; status?: number }) {
  switch (error.code) {
    case "over_email_send_rate_limit":
      return "メールの送信間隔または送信上限に達しました。まず60秒待ってから、1通だけお試しください。";
    case "over_request_rate_limit":
      return "短時間に繰り返し送信されています。60秒ほど待ってからお試しください。";
    case "email_address_not_authorized":
      return "現在のメール送信設定では、このアドレスへ送信できません。管理者によるメール設定が必要です。";
    case "email_address_invalid":
      return "メールアドレスの形式を確認してください。";
    default:
      if (error.status === 0) {
        return "Supabaseに接続できませんでした。通信状態を確認して、画面を再読み込みしてください。";
      }
      if (error.status === 429) {
        return "短時間に送信が集中しています。しばらく待ってからお試しください。";
      }
      return "再設定メールを送れませんでした。時間をおいてから、もう一度お試しください。";
  }
}

export async function loginAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const email = formValue(formData, "email");
  const password = formValue(formData, "password");

  if (!email || !password) return errorState("メールアドレスとパスワードを入力してください。");
  if (!/^\S+@\S+\.\S+$/.test(email)) return errorState("メールアドレスの形式を確認してください。");

  if (!isSupabaseConfigured()) redirect("/bands");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return errorState("メールアドレスまたはパスワードが正しくありません。");
  redirect("/bands");
}

export async function signupAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const displayName = formValue(formData, "displayName");
  const grade = formValue(formData, "grade");
  const email = formValue(formData, "email");
  const password = formValue(formData, "password");

  if (!displayName || !grade || !email || !password) return errorState("すべての項目を入力してください。");
  if (displayName.length > 40) return errorState("名前は40文字以内で入力してください。");
  if (!isGradeOption(grade)) return errorState("学年を1回生から7回生の中から選んでください。");
  if (!/^\S+@\S+\.\S+$/.test(email)) return errorState("メールアドレスの形式を確認してください。");
  if (password.length < 8) return errorState("パスワードは8文字以上で入力してください。");

  if (!isSupabaseConfigured()) return successState("プレビューでは登録内容を保存しません。ログイン画面から画面を確認できます。");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName, grade } },
  });

  if (error) return errorState("登録できませんでした。入力内容を確認してください。");
  if (data.session) redirect("/bands");
  return successState("確認メールを送りました。メール内のリンクを開いて登録を完了してください。");
}

export async function requestPasswordResetAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = formValue(formData, "email");

  if (!email) return errorState("メールアドレスを入力してください。");
  if (!/^\S+@\S+\.\S+$/.test(email)) return errorState("メールアドレスの形式を確認してください。");

  if (!isSupabaseConfigured()) {
    return successState("プレビューでは再設定メールを送信しません。");
  }

  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");
  if (!origin) return errorState("再設定メールを送れませんでした。画面を再読み込みしてお試しください。");

  const redirectUrl = new URL("/auth/callback", origin);
  redirectUrl.searchParams.set("next", "/reset-password");

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: redirectUrl.toString(),
  });

  if (error) {
    console.error("Password reset email failed", { code: error.code, status: error.status });
    return errorState(passwordResetErrorMessage(error));
  }
  return successState("登録されているアドレスの場合、再設定メールが届きます。再送は60秒後にできます。");
}

export async function updatePasswordAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const password = formValue(formData, "password");
  const passwordConfirmation = formValue(formData, "passwordConfirmation");

  if (!password || !passwordConfirmation) return errorState("新しいパスワードを2回入力してください。");
  if (password.length < 8) return errorState("パスワードは8文字以上で入力してください。");
  if (password !== passwordConfirmation) return errorState("確認用のパスワードが一致しません。");
  if (!isSupabaseConfigured()) return successState("プレビューではパスワードを変更しません。");

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return errorState("再設定リンクの有効期限が切れています。もう一度メールの送信からお試しください。");

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return errorState("パスワードを変更できませんでした。別のパスワードでお試しください。");

  await supabase.auth.signOut({ scope: "local" });
  const searchParams = new URLSearchParams({
    message: "パスワードを変更しました。新しいパスワードでログインしてください。",
  });
  redirect(`/?${searchParams.toString()}`);
}

export async function logoutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
