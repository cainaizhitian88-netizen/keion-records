import { formValue } from "@/features/shared/action-helpers";
import { normalizeSpotifyTrackUrl } from "@/lib/spotify";

export function optionalSpotifyUrl(formData: FormData) {
  const rawUrl = formValue(formData, "spotifyUrl");
  if (!rawUrl) return { error: "", spotifyUrl: null };
  if (rawUrl.length > 300) return { error: "Spotifyリンクが長すぎます。", spotifyUrl: null };

  const spotifyUrl = normalizeSpotifyTrackUrl(rawUrl);
  if (!spotifyUrl) {
    return { error: "Spotifyの曲ページのリンクを貼り付けてください。", spotifyUrl: null };
  }
  return { error: "", spotifyUrl };
}
