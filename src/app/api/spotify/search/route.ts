import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  isSpotifyConfigured,
  searchSpotifyTracks,
  SpotifyApiError,
} from "@/lib/spotify-api";

export const runtime = "nodejs";

function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) return json({ error: "ログインしてください。" }, 401);

  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (query.length < 2) return json({ tracks: [] });
  if (query.length > 100) return json({ error: "検索文字は100文字以内で入力してください。" }, 400);
  if (!isSpotifyConfigured()) {
    return json({ error: "Spotify検索の設定がまだ完了していません。" }, 503);
  }

  try {
    const tracks = await searchSpotifyTracks(query);
    return json({ tracks });
  } catch (caught) {
    if (caught instanceof SpotifyApiError && caught.kind === "rate_limit") {
      return json({ error: "Spotify検索が混み合っています。少し待ってからお試しください。" }, 429);
    }
    return json({ error: "Spotifyで検索できませんでした。少し待ってからお試しください。" }, 502);
  }
}
