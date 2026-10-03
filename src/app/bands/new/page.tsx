import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { CreateBandForm } from "@/components/band-onboarding-forms";
import { PreviewBanner } from "@/components/preview-banner";
import { SubpageHeader } from "@/components/subpage-header";
import { getViewer } from "@/features/profile/queries";

export default async function NewBandPage() {
  if (!(await getViewer())) redirect("/");
  return (
    <AppShell>
      <PreviewBanner />
      <SubpageHeader eyebrow="CREATE BAND" title="バンドを作る" />
      <section className="content-surface px-5 pb-9 pt-7"><div className="game-card p-5"><CreateBandForm /></div></section>
    </AppShell>
  );
}
