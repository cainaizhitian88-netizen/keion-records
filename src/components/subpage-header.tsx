import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";
import { ScrollAwareHeader } from "@/components/scroll-aware-header";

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
  if (sticky) {
    return (
      <ScrollAwareHeader>
        <div className="game-topbar"><span>♡ KEION! RECORDS ♪</span><span>♡ ♪</span></div>
        <header className="game-header flex min-h-14 items-center gap-3 px-4 py-2">
          <Link className="game-button-soft inline-flex h-9 shrink-0 items-center gap-1 px-2.5 text-xs" href={backHref}>
            <ArrowLeftIcon width={16} height={16} />{backLabel}
          </Link>
          <div className="min-w-0">
            <p className="pixel-label truncate text-[9px]">♪ {eyebrow} ♡</p>
            <h1 className="truncate text-[20px] leading-6 text-[var(--brand-strong)]">{title}</h1>
          </div>
        </header>
      </ScrollAwareHeader>
    );
  }

  const header = (
    <>
      <div className="game-topbar"><span>♡ KEION! RECORDS ♪</span><span>♡ ♪</span></div>
      <header className="game-header px-5 pb-9 pt-6">
        <Link className="game-button-soft inline-flex h-10 items-center gap-1.5 px-3 text-sm" href={backHref}>
          <ArrowLeftIcon width={18} height={18} />{backLabel}
        </Link>
        <p className="pixel-label mt-7 text-[11px]">♪ {eyebrow} ♡</p>
        <h1 className="mt-1 text-[27px] text-[var(--brand-strong)]">{title}</h1>
      </header>
    </>
  );

  return <div>{header}</div>;
}
