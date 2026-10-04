import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { BottomNav } from "@/components/bottom-nav";
import { PreviewBanner } from "@/components/preview-banner";
import { ProfileForm } from "@/components/profile-form";
import { SubpageHeader } from "@/components/subpage-header";
import { getViewer } from "@/features/profile/queries";

export default async function ProfilePage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/");

  return (
    <AppShell theme={viewer.theme}>
      <PreviewBanner />
      <SubpageHeader eyebrow="MY PROFILE" title="マイページ" sticky />
      <section className="content-surface px-5 pb-9 pt-7">
        <div className="game-card p-5"><ProfileForm displayName={viewer.displayName} grade={viewer.grade} email={viewer.email} theme={viewer.theme} /></div>
      </section>
      <BottomNav active="profile" />
    </AppShell>
  );
}
