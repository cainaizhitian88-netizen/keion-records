import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { SignupForm } from "@/components/signup-form";
import { ArrowLeftIcon, MusicIcon } from "@/components/icons";

export default function SignupPage() {
  return (
    <AppShell className="bg-[var(--surface)]">
      <div className="game-topbar"><span>♡ KEION! RECORDS ♪</span><span>♡ ♪</span></div>
      <header className="game-header px-6 pb-9 pt-6">
        <Link className="game-button-soft inline-flex h-10 items-center gap-1.5 px-3 text-sm" href="/">
          <ArrowLeftIcon width={18} height={18} />ログインへ
        </Link>
        <div className="mt-7 flex items-center gap-3">
          <span className="game-icon-tile h-12 w-12"><MusicIcon /></span>
          <div>
            <p className="pixel-label text-[11px]">♪ CREATE ACCOUNT ♡</p>
            <h1 className="mt-1 text-2xl text-[var(--brand-strong)]">新規登録</h1>
          </div>
        </div>
      </header>
      <section className="content-surface px-5 pb-9 pt-7">
        <div className="game-card p-5">
          <p className="game-note px-4 py-3 text-sm leading-6">♡ 名前と学年は、同じバンドのメンバーに表示されます。</p>
          <SignupForm />
        </div>
      </section>
    </AppShell>
  );
}
