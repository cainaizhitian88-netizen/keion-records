import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function redirectResponse(path: string) {
  return new Response(null, { status: 303, headers: { location: path } });
}

function errorRedirect(code: string) {
  const searchParams = new URLSearchParams({ reason: "recovery", code });
  return redirectResponse(`/auth/error?${searchParams.toString()}`);
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) return errorRedirect("not_configured");

  const formData = await request.formData();
  const tokenHash = formData.get("token_hash");

  if (typeof tokenHash !== "string" || !/^[A-Za-z0-9_-]{20,}$/.test(tokenHash)) {
    return errorRedirect("invalid_link");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: "recovery",
  });

  if (error) {
    console.error("Password recovery token verification failed", { code: error.code, status: error.status });
    return errorRedirect(error.code ?? "verification_failed");
  }

  return redirectResponse("/reset-password");
}
