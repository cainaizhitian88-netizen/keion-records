import { isSupabaseConfigured } from "@/lib/supabase/config";

export function PreviewBanner() {
  if (isSupabaseConfigured()) return null;

  return (
    <p className="border-b border-[var(--line)] bg-[var(--brand-pale)] px-5 py-2.5 text-center text-[11px] font-semibold leading-4 text-[var(--brand-strong)]">
      ♡ プレビューモード：操作結果は保存されません ♪
    </p>
  );
}
