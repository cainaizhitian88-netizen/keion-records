import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { ArrowLeftIcon, KeyIcon } from "@/components/icons";

export default function ResetPasswordPage() {
  return (
    <AppShell className="bg-[var(--surface)]">
      <div className="game-topbar"><span>♡ KEION! RECORDS ♪</span><span>♡ ♪</span></div>
      <header className="game-header px-6 pb-9 pt-6">
        <Link className="game-button-soft inline-flex h-10 items-center gap-1.5 px-3 text-sm" href="/">
          <ArrowLeftIcon width={18} height={18} />ログインへ
        </Link>
        <div className="mt-7 flex items-center gap-3">
          <span className="game-icon-tile h-12 w-12"><KeyIcon /></span>
          <div>
            <p className="pixel-label text-[11px]">♪ NEW PASSWORD ♡</p>
            <h1 className="mt-1 text-2xl text-[var(--brand-strong)]">新しいパスワード</h1>
          </div>
        </div>
      </header>
      <section className="content-surface px-5 pb-9 pt-7">
        <div className="game-card p-5">
          <p className="game-note px-4 py-3 text-sm leading-6">
            ♡ 8文字以上の新しいパスワードを2回入力してください。
          </p>
          <ResetPasswordForm />
        </div>
      </section>
    </AppShell>
  );
}
