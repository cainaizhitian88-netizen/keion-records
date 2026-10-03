import "server-only";

import type { SpotifyTrackSearchResult } from "@/features/songs/types";
import { normalizeSpotifyTrackUrl } from "@/lib/spotify";

const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";
const SPOTIFY_SEARCH_URL = "https://api.spotify.com/v1/search";
const SEARCH_CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 100;

type CachedToken = {
  accessToken: string;
  expiresAt: number;
};

type CachedSearch = {
  expiresAt: number;
  tracks: SpotifyTrackSearchResult[];
};

let cachedToken: CachedToken | null = null;
const searchCache = new Map<string, CachedSearch>();

export class SpotifyApiError extends Error {
  constructor(
    public readonly kind: "configuration" | "rate_limit" | "unavailable",
    message: string,
  ) {
    super(message);
    this.name = "SpotifyApiError";
  }
}

export function isSpotifyConfigured() {
  return Boolean(process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET);
}

function getSpotifyCredentials() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new SpotifyApiError("configuration", "Spotify API credentials are missing.");
  }

  return { clientId, clientSecret };
}

async function getAccessToken(forceRefresh = false) {
  if (!forceRefresh && cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.accessToken;
  }

  const { clientId, clientSecret } = getSpotifyCredentials();
  const authorization = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${authorization}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
    cache: "no-store",
  });

  if (!response.ok) {
    cachedToken = null;
    throw new SpotifyApiError("unavailable", "Spotify access token request failed.");
  }

  const body = await response.json() as { access_token?: unknown; expires_in?: unknown };
  if (typeof body.access_token !== "string") {
    throw new SpotifyApiError("unavailable", "Spotify returned an invalid access token response.");
  }

  const expiresIn = typeof body.expires_in === "number" ? body.expires_in : 3600;
  cachedToken = {
    accessToken: body.access_token,
    expiresAt: Date.now() + Math.max(expiresIn - 60, 60) * 1000,
  };
  return cachedToken.accessToken;
}

function spotifyImageUrl(value: unknown) {
  if (typeof value !== "string") return null;

  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "i.scdn.co" && !url.search
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function asTrackResult(value: unknown): SpotifyTrackSearchResult | null {
  if (!value || typeof value !== "object") return null;

  const track = value as {
    id?: unknown;
    name?: unknown;
    artists?: unknown;
    album?: unknown;
    external_urls?: unknown;
  };
  if (typeof track.id !== "string" || typeof track.name !== "string") return null;

  const externalUrls = track.external_urls && typeof track.external_urls === "object"
    ? track.external_urls as { spotify?: unknown }
    : null;
  const spotifyUrl = normalizeSpotifyTrackUrl(
    typeof externalUrls?.spotify === "string" ? externalUrls.spotify : "",
  );
  if (!spotifyUrl) return null;

  const artistItems = Array.isArray(track.artists) ? track.artists : [];
  const artists = artistItems
    .map((artist) => artist && typeof artist === "object" ? (artist as { name?: unknown }).name : null)
    .filter((name): name is string => typeof name === "string" && Boolean(name.trim()))
    .join("・");

  const album = track.album && typeof track.album === "object"
    ? track.album as { name?: unknown; images?: unknown }
    : null;
  const albumName = typeof album?.name === "string" ? album.name : "";
  const imageItems = Array.isArray(album?.images) ? album.images : [];
  const imageUrl = imageItems
    .map((image) => image && typeof image === "object" ? spotifyImageUrl((image as { url?: unknown }).url) : null)
    .find((url): url is string => Boolean(url)) ?? null;

  return {
    id: track.id,
    name: track.name,
    artists: artists || "アーティスト不明",
    album: albumName,
    imageUrl,
    spotifyUrl,
  };
}

async function fetchSpotifySearch(query: string, forceRefresh = false) {
  const token = await getAccessToken(forceRefresh);
  const url = new URL(SPOTIFY_SEARCH_URL);
  url.searchParams.set("q", query);
  url.searchParams.set("type", "track");
  url.searchParams.set("market", "JP");
  url.searchParams.set("limit", "5");

  return fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
}

export async function searchSpotifyTracks(query: string) {
  const cacheKey = query.trim().toLocaleLowerCase("ja-JP");
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.tracks;

  let response = await fetchSpotifySearch(query);
  if (response.status === 401) {
    cachedToken = null;
    response = await fetchSpotifySearch(query, true);
  }

  if (response.status === 429) {
    throw new SpotifyApiError("rate_limit", "Spotify search rate limit exceeded.");
  }
  if (!response.ok) {
    throw new SpotifyApiError("unavailable", "Spotify search request failed.");
  }

  const body = await response.json() as { tracks?: { items?: unknown } };
  const items = Array.isArray(body.tracks?.items) ? body.tracks.items : [];
  const tracks = items
    .map(asTrackResult)
    .filter((track): track is SpotifyTrackSearchResult => Boolean(track));

  if (searchCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = searchCache.keys().next().value;
    if (typeof oldestKey === "string") searchCache.delete(oldestKey);
  }
  searchCache.set(cacheKey, { tracks, expiresAt: Date.now() + SEARCH_CACHE_TTL_MS });
  return tracks;
}
