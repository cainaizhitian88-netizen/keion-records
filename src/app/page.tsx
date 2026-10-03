import { LoginForm } from "@/components/login-form";
import { AppShell } from "@/components/app-shell";
import { MusicIcon } from "@/components/icons";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const { message } = await searchParams;
  return (
    <AppShell>
      <div className="game-topbar"><span>♡ KEION! RECORDS ♪</span><span>♡ ♪</span></div>
      <header className="game-header px-6 py-10 text-center">
        <span className="game-icon-tile mx-auto h-14 w-14"><MusicIcon width={26} height={26} /></span>
        <h1 className="brand-title mt-5 text-[31px] text-[var(--brand-strong)]">けいおん！レコーズ</h1>
      </header>

      <section className="content-surface px-5 pb-9 pt-7">
        <div className="game-card p-6">
          <p className="pixel-label text-[11px]">♡ MEMBER LOGIN ♪</p>
          <div className="mt-1 flex items-end justify-between gap-4">
            <h2 className="text-2xl text-[var(--ink)]">ログイン</h2>
            <p className="text-right text-xs leading-5 text-[var(--muted)]">おかえりなさい♡</p>
          </div>
          <LoginForm message={message} />
        </div>
      </section>
    </AppShell>
  );
}
