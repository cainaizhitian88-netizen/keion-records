import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { AlertIcon } from "@/components/icons";

export default async function AuthErrorPage({ searchParams }: { searchParams: Promise<{ reason?: string; code?: string }> }) {
  const { reason, code } = await searchParams;
  const isRecovery = reason === "recovery";
  const isExpiredRecoveryLink = isRecovery && code === "otp_expired";
  const recoveryMessage = isExpiredRecoveryLink
    ? "このリンクは期限切れか、すでに使用されています。最新の再設定メールから、もう一度お試しください。"
    : "再設定リンクを確認できませんでした。もう一度再設定メールを送ってください。";

  return (
    <AppShell className="items-center justify-center bg-[var(--surface-soft)] px-5 text-center">
      <div className="game-card w-full p-7">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-[#efbfd0] bg-[#fff1f5] text-[var(--danger)]"><AlertIcon width={28} height={28} /></span>
        <h1 className="mt-6 text-2xl">{isRecovery ? "再設定リンクを開けませんでした" : "確認リンクを開けませんでした"}</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          {isRecovery
            ? recoveryMessage
            : "リンクの有効期限が切れている可能性があります。もう一度新規登録をお試しください。"}
        </p>
        <Link className="game-button-primary mt-7 flex h-13 w-full items-center justify-center" href={isRecovery ? "/forgot-password" : "/signup"}>
          {isRecovery ? "再設定メールを送る" : "新規登録へ戻る"}
        </Link>
      </div>
    </AppShell>
  );
}
