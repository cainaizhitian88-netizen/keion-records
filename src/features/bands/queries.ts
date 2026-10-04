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
      liveName: band.liveName,
      liveDates: band.liveDates,
      liveVenue: band.liveVenue,
      myInstrument: band.myInstrument,
      confirmedSongs: band.confirmedSongs,
    }));
  }

  const supabase = await createClient();
  const { data: memberships, error } = await supabase
    .from("band_members")
    .select("band_id, instrument")
    .eq("user_id", userId)
    .order("joined_at", { ascending: false });

  if (error) throw error;
  if (!memberships?.length) return [];

  const bandIds = memberships.map((membership) => membership.band_id);
  const [bandsResult, liveDatesResult, songsResult] = await Promise.all([
    supabase.from("bands").select("id, name, live_name, live_venue").in("id", bandIds),
    supabase.from("band_live_dates").select("band_id, live_date").in("band_id", bandIds).order("live_date"),
    supabase
      .from("band_songs")
      .select("id, band_id, title, spotify_url, sort_order")
      .in("band_id", bandIds)
      .order("sort_order"),
  ]);

  if (bandsResult.error) throw bandsResult.error;
  if (liveDatesResult.error) throw liveDatesResult.error;
  if (songsResult.error) throw songsResult.error;

  return memberships.flatMap((membership) => {
    const band = bandsResult.data?.find((item) => item.id === membership.band_id);
    if (!band) return [];

    return [{
      id: band.id,
      name: band.name,
      liveName: band.live_name,
      liveDates: normalizeLiveDates((liveDatesResult.data ?? [])
        .filter((date) => date.band_id === band.id)
        .map((date) => date.live_date)),
      liveVenue: band.live_venue,
      myInstrument: membership.instrument || "未設定",
      confirmedSongs: (songsResult.data ?? [])
        .filter((song) => song.band_id === band.id)
        .map((song) => ({ id: song.id, title: song.title, spotifyUrl: song.spotify_url })),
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
      pastLives: band.pastLives,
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

  const { error: archiveError } = await supabase.rpc("archive_completed_band_setlist", {
    p_band_id: bandId,
  });

  if (archiveError && archiveError.code !== "PGRST202" && archiveError.code !== "42883") {
    throw archiveError;
  }

  const [bandResult, liveDatesResult, membersResult, songsResult, suggestionsResult, pastLivesResult] = await Promise.all([
    supabase.from("bands").select("id, name, description, live_name, live_venue").eq("id", bandId).maybeSingle(),
    supabase.from("band_live_dates").select("live_date").eq("band_id", bandId).order("live_date"),
    supabase.from("band_members").select("id, user_id, role, instrument").eq("band_id", bandId).order("joined_at"),
    supabase
      .from("band_songs")
      .select("id, title, spotify_url, sort_order")
      .eq("band_id", bandId)
      .order("sort_order"),
    supabase.rpc("list_song_suggestions", { p_band_id: bandId }),
    supabase
      .from("band_past_lives")
      .select("id, live_name, live_venue, live_dates, archived_at")
      .eq("band_id", bandId)
      .order("archived_at", { ascending: false }),
  ]);

  if (bandResult.error) throw bandResult.error;
  if (liveDatesResult.error) throw liveDatesResult.error;
  if (membersResult.error) throw membersResult.error;
  if (songsResult.error) throw songsResult.error;
  if (suggestionsResult.error) throw suggestionsResult.error;
  if (pastLivesResult.error) throw pastLivesResult.error;
  if (!bandResult.data) return null;

  const memberRows = membersResult.data ?? [];
  const userIds = memberRows.map((member) => member.user_id);
  const profilesResult = userIds.length
    ? await supabase.from("profiles").select("id, display_name, grade").in("id", userIds)
    : { data: [], error: null };

  if (profilesResult.error) throw profilesResult.error;

  const pastLiveIds = (pastLivesResult.data ?? []).map((pastLive) => pastLive.id);
  const pastSongsResult = pastLiveIds.length
    ? await supabase
      .from("band_past_songs")
      .select("id, past_live_id, title, spotify_url, sort_order")
      .in("past_live_id", pastLiveIds)
      .order("sort_order")
    : { data: [], error: null };

  if (pastSongsResult.error) throw pastSongsResult.error;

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
    pastLives: (pastLivesResult.data ?? []).map((pastLive) => ({
      id: pastLive.id,
      liveName: pastLive.live_name,
      liveVenue: pastLive.live_venue,
      liveDates: normalizeLiveDates(pastLive.live_dates),
      archivedAt: pastLive.archived_at,
      songs: (pastSongsResult.data ?? [])
        .filter((song) => song.past_live_id === pastLive.id)
        .map((song) => ({
          id: song.id,
          title: song.title,
          spotifyUrl: song.spotify_url,
        })),
    })),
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
