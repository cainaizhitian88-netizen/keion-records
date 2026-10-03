import type { NextRequest } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) redirect("/");

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const callbackErrorCode = searchParams.get("error_code");
  const requestedNext = searchParams.get("next") ?? "/reset-password";
  const next = requestedNext.startsWith("/") && !requestedNext.startsWith("//")
    ? requestedNext
    : "/reset-password";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) redirect(next);

    console.error("Password recovery code exchange failed", { code: error.code, status: error.status });
    redirect(`/auth/error?reason=recovery&code=${encodeURIComponent(error.code ?? "exchange_failed")}`);
  }

  const errorCode = callbackErrorCode ?? "invalid_link";
  redirect(`/auth/error?reason=recovery&code=${encodeURIComponent(errorCode)}`);
}
