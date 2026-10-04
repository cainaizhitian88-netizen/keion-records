import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { CreateBandForm } from "@/components/band-onboarding-forms";
import { BottomNav } from "@/components/bottom-nav";
import { PreviewBanner } from "@/components/preview-banner";
import { SubpageHeader } from "@/components/subpage-header";
import { getViewer } from "@/features/profile/queries";

export default async function NewBandPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/");
  return (
    <AppShell theme={viewer.theme}>
      <PreviewBanner />
      <SubpageHeader eyebrow="CREATE BAND" title="バンドを作る" sticky />
      <section className="content-surface px-5 pb-9 pt-7"><div className="game-card p-5"><CreateBandForm /></div></section>
      <BottomNav active="new" />
    </AppShell>
  );
}
