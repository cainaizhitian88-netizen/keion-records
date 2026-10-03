const SPOTIFY_TRACK_ID_PATTERN = /^[A-Za-z0-9]{22}$/;

export function getSpotifyTrackId(input: string): string | null {
  const trimmed = input.trim();
  const uriMatch = /^spotify:track:([A-Za-z0-9]{22})$/i.exec(trimmed);

  if (uriMatch) return uriMatch[1];

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" || url.hostname !== "open.spotify.com") return null;

    const segments = url.pathname.split("/").filter(Boolean);
    if (segments[0]?.startsWith("intl-")) segments.shift();
    if (segments[0] === "embed") segments.shift();

    const trackId = segments[0] === "track" ? segments[1] : null;
    return trackId && SPOTIFY_TRACK_ID_PATTERN.test(trackId) ? trackId : null;
  } catch {
    return null;
  }
}

export function normalizeSpotifyTrackUrl(input: string): string | null {
  const trackId = getSpotifyTrackId(input);
  return trackId ? `https://open.spotify.com/track/${trackId}` : null;
}

export function getSpotifyEmbedUrl(input: string): string | null {
  const trackId = getSpotifyTrackId(input);
  return trackId ? `https://open.spotify.com/embed/track/${trackId}` : null;
}
