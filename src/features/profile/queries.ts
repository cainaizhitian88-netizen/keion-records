import "server-only";

import { cache } from "react";
import { demoViewer } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { normalizeThemeColor, type ThemeColor } from "@/lib/themes";

export type Viewer = {
  id: string;
  displayName: string;
  grade: string;
  email: string;
  theme: ThemeColor;
};

export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (!isSupabaseConfigured()) {
    return { ...demoViewer };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (!userId) return null;

  const { data: profileWithTheme, error: profileError } = await supabase
    .from("profiles")
    .select("display_name, grade, theme_color")
    .eq("id", userId)
    .maybeSingle();

  const { data: fallbackProfile } = profileError
    ? await supabase.from("profiles").select("display_name, grade").eq("id", userId).maybeSingle()
    : { data: null };

  return {
    id: userId,
    displayName: profileWithTheme?.display_name || fallbackProfile?.display_name || "メンバー",
    grade: profileWithTheme?.grade || fallbackProfile?.grade || "未設定",
    email: typeof claimsData.claims.email === "string" ? claimsData.claims.email : "",
    theme: normalizeThemeColor(profileWithTheme?.theme_color),
  };
});
