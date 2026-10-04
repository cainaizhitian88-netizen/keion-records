import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { BandDetailContent } from "@/components/band-detail-content";
import { ArrowLeftIcon, UsersIcon } from "@/components/icons";
import { BottomNav } from "@/components/bottom-nav";
import { PreviewBanner } from "@/components/preview-banner";
import { ScrollAwareHeader } from "@/components/scroll-aware-header";
import { getBandDetail } from "@/features/bands/queries";
import { getViewer } from "@/features/profile/queries";

export default async function BandDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ bandId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { bandId } = await params;
  const { error: pageError } = await searchParams;
  const viewer = await getViewer();
  if (!viewer) redirect("/");
  const band = await getBandDetail(bandId, viewer.id);

  if (!band) {
    notFound();
  }

  return (
    <AppShell theme={viewer.theme}>
      <PreviewBanner />
      <ScrollAwareHeader>
        <div className="game-topbar"><span>♡ KEION! RECORDS ♪</span><span>♡ ♪</span></div>
        <header className="game-header px-4 py-2.5">
          <div className="flex items-center gap-3">
            <Link
              className="game-button-soft flex h-9 shrink-0 items-center gap-1 px-2.5 text-xs focus:outline-none focus:ring-4 focus:ring-[var(--brand-soft)]"
              href="/bands"
            >
              <ArrowLeftIcon width={16} height={16} />
              一覧
            </Link>
            <div className="min-w-0 flex-1">
              <h1 className="brand-title truncate text-[20px] leading-6 text-[var(--brand-strong)]">{band.name}</h1>
              <div className="mt-0.5 flex items-center gap-x-1.5 text-[10px] text-[var(--muted)]">
                <UsersIcon width={13} height={13} />
                <span>{band.memberCount}人</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">パート：{band.myInstrument}</span>
              </div>
            </div>
            <span className="game-chip shrink-0 text-[10px]">
              {band.role}
            </span>
          </div>
          {band.description ? <p className="mt-1 truncate text-[10px] text-[var(--muted)]">{band.description}</p> : null}
        </header>
      </ScrollAwareHeader>

      <BandDetailContent band={band} pageError={pageError} />

      <BottomNav />
    </AppShell>
  );
}
