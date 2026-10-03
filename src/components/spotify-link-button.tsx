import { normalizeSpotifyTrackUrl } from "@/lib/spotify";

export function SpotifyLinkButton({ spotifyUrl, title }: { spotifyUrl: string | null; title: string }) {
  const normalizedUrl = spotifyUrl ? normalizeSpotifyTrackUrl(spotifyUrl) : null;
  if (!normalizedUrl) return null;

  return (
    <a
      aria-label={`${title}をSpotifyで聴く`}
      className="game-button-soft mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-[14px] px-3 text-xs font-semibold text-[var(--brand-strong)] focus:outline-none focus:ring-4 focus:ring-[var(--brand-soft)]"
      href={normalizedUrl}
      rel="noopener noreferrer"
      target="_blank"
    >
      <span aria-hidden="true">♪</span>
      Spotifyで聴く
      <span aria-hidden="true">↗</span>
    </a>
  );
}
