import "server-only";

import { demoBands, demoViewer, getDemoBand } from "@/lib/demo-data";
import { normalizeLiveDates } from "@/lib/live-dates";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { BandDetail, BandSummary } from "@/features/bands/types";

export async function getBandSummaries(userId: string): Promise<BandSummary[]> {
  if (!isSupabaseConfigured()) {
    return demoBands.map((band) => ({
      id: band.id,
      name: band.name,
      description: band.description,
      liveName: band.liveName,
      liveDates: band.liveDates,
      liveVenue: band.liveVenue,
      role: band.role,
      memberCount: band.memberCount,
      myInstrument: band.myInstrument,
      confirmedSongs: band.confirmedSongs,
      accent: band.accent,
    }));
  }

  const supabase = await createClient();
  const { data: memberships, error } = await supabase
    .from("band_members")
    .select("id, band_id, role, instrument")
    .eq("user_id", userId)
    .order("joined_at", { ascending: false });

  if (error) throw error;
  if (!memberships?.length) return [];

  const bandIds = memberships.map((membership) => membership.band_id);
  const [bandsResult, liveDatesResult, songsResult, membersResult] = await Promise.all([
    supabase.from("bands").select("id, name, description, live_name, live_venue").in("id", bandIds),
    supabase.from("band_live_dates").select("band_id, live_date").in("band_id", bandIds).order("live_date"),
    supabase
      .from("band_songs")
      .select("id, band_id, title, spotify_url, sort_order")
      .in("band_id", bandIds)
      .order("sort_order"),
    supabase.from("band_members").select("band_id").in("band_id", bandIds),
  ]);

  if (bandsResult.error) throw bandsResult.error;
  if (liveDatesResult.error) throw liveDatesResult.error;
  if (songsResult.error) throw songsResult.error;
  if (membersResult.error) throw membersResult.error;

  return memberships.flatMap((membership, index) => {
    const band = bandsResult.data?.find((item) => item.id === membership.band_id);
    if (!band) return [];

    return [{
      id: band.id,
      name: band.name,
      description: band.description,
      liveName: band.live_name,
      liveDates: normalizeLiveDates((liveDatesResult.data ?? [])
        .filter((date) => date.band_id === band.id)
        .map((date) => date.live_date)),
      liveVenue: band.live_venue,
      role: membership.role === "representative" ? "代表者" as const : "一般メンバー" as const,
      memberCount: membersResult.data?.filter((item) => item.band_id === band.id).length ?? 0,
      myInstrument: membership.instrument || "未設定",
      confirmedSongs: (songsResult.data ?? [])
        .filter((song) => song.band_id === band.id)
        .map((song) => ({ id: song.id, title: song.title, spotifyUrl: song.spotify_url })),
      accent: index % 2 === 0 ? "pink" as const : "coral" as const,
    }];
  });
}

export async function getBandDetail(bandId: string, userId: string): Promise<BandDetail | null> {
  if (!isSupabaseConfigured()) {
    const band = getDemoBand(bandId);
    if (!band) return null;
    const viewerMembership = band.members.find((member) => member.userId === demoViewer.id);
    if (!viewerMembership) return null;

    return {
      id: band.id,
      name: band.name,
      description: band.description,
      liveName: band.liveName,
      liveDates: band.liveDates,
      liveVenue: band.liveVenue,
      role: band.role,
      memberCount: band.memberCount,
      myInstrument: band.myInstrument,
      confirmedSongs: band.confirmedSongs,
      accent: band.accent,
      viewerMembershipId: viewerMembership.id,
      wantedSongs: band.wantedSongs,
      members: band.members,
    };
  }

  const supabase = await createClient();
  const { data: viewerMembership, error: membershipError } = await supabase
    .from("band_members")
    .select("id, role, instrument")
    .eq("band_id", bandId)
    .eq("user_id", userId)
    .maybeSingle();

  if (membershipError) throw membershipError;
  if (!viewerMembership) return null;

  const [bandResult, liveDatesResult, membersResult, songsResult, suggestionsResult] = await Promise.all([
    supabase.from("bands").select("id, name, description, live_name, live_venue").eq("id", bandId).maybeSingle(),
    supabase.from("band_live_dates").select("live_date").eq("band_id", bandId).order("live_date"),
    supabase.from("band_members").select("id, user_id, role, instrument").eq("band_id", bandId).order("joined_at"),
    supabase
      .from("band_songs")
      .select("id, title, spotify_url, sort_order")
      .eq("band_id", bandId)
      .order("sort_order"),
    supabase.rpc("list_song_suggestions", { p_band_id: bandId }),
  ]);

  if (bandResult.error) throw bandResult.error;
  if (liveDatesResult.error) throw liveDatesResult.error;
  if (membersResult.error) throw membersResult.error;
  if (songsResult.error) throw songsResult.error;
  if (suggestionsResult.error) throw suggestionsResult.error;
  if (!bandResult.data) return null;

  const memberRows = membersResult.data ?? [];
  const userIds = memberRows.map((member) => member.user_id);
  const profilesResult = userIds.length
    ? await supabase.from("profiles").select("id, display_name, grade").in("id", userIds)
    : { data: [], error: null };

  if (profilesResult.error) throw profilesResult.error;

  return {
    id: bandResult.data.id,
    name: bandResult.data.name,
    description: bandResult.data.description,
    liveName: bandResult.data.live_name,
    liveDates: normalizeLiveDates((liveDatesResult.data ?? []).map((date) => date.live_date)),
    liveVenue: bandResult.data.live_venue,
    role: viewerMembership.role === "representative" ? "代表者" : "一般メンバー",
    memberCount: memberRows.length,
    myInstrument: viewerMembership.instrument || "未設定",
    confirmedSongs: (songsResult.data ?? []).map((song) => ({
      id: song.id,
      title: song.title,
      spotifyUrl: song.spotify_url,
    })),
    accent: "pink",
    viewerMembershipId: viewerMembership.id,
    wantedSongs: (suggestionsResult.data ?? []).map((suggestion) => ({
      id: suggestion.id,
      title: suggestion.title,
      spotifyUrl: suggestion.spotify_url,
      isMine: suggestion.is_mine,
    })),
    members: memberRows.map((member) => {
      const profile = profilesResult.data?.find((item) => item.id === member.user_id);
      return {
        id: member.id,
        userId: member.user_id,
        name: profile?.display_name || "メンバー",
        grade: profile?.grade || "未設定",
        role: member.role,
        instrument: member.instrument || "未設定",
      };
    }),
  };
}
