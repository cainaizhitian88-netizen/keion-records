import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";

export function SubpageHeader({
  eyebrow,
  title,
  backHref = "/bands",
  backLabel = "バンド一覧",
  sticky = false,
}: {
  eyebrow: string;
  title: string;
  backHref?: string;
  backLabel?: string;
  sticky?: boolean;
}) {
  return (
    <div className={sticky ? "sticky-app-header" : undefined}>
      <div className="game-topbar"><span>♡ KEION! RECORDS ♪</span><span>♡ ♪</span></div>
      <header className="game-header px-5 pb-9 pt-6">
        <Link className="game-button-soft inline-flex h-10 items-center gap-1.5 px-3 text-sm" href={backHref}>
          <ArrowLeftIcon width={18} height={18} />{backLabel}
        </Link>
        <p className="pixel-label mt-7 text-[11px]">♪ {eyebrow} ♡</p>
        <h1 className="mt-1 text-[27px] text-[var(--brand-strong)]">{title}</h1>
      </header>
    </div>
  );
}
