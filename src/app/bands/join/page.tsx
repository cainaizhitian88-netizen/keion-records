import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { JoinBandForm } from "@/components/band-onboarding-forms";
import { BottomNav } from "@/components/bottom-nav";
import { PreviewBanner } from "@/components/preview-banner";
import { SubpageHeader } from "@/components/subpage-header";
import { getViewer } from "@/features/profile/queries";

export default async function JoinBandPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/");
  return (
    <AppShell theme={viewer.theme}>
      <PreviewBanner />
      <SubpageHeader eyebrow="JOIN BAND" title="コードで参加" sticky />
      <section className="content-surface px-5 pb-9 pt-7"><div className="game-card p-5"><JoinBandForm /></div></section>
      <BottomNav active="join" />
    </AppShell>
  );
}
