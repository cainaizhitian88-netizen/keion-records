import Link from "next/link";
import { HomeIcon, UserIcon } from "@/components/icons";

const items = [
  { label: "ホーム", icon: HomeIcon, href: "/bands", key: "bands" },
  { label: "マイページ", icon: UserIcon, href: "/profile", key: "profile" },
];

export function BottomNav({ active = "bands" }: { active?: "bands" | "profile" }) {
  return (
    <nav
      className="sticky bottom-0 z-30 mt-auto grid shrink-0 grid-cols-2 gap-2 border-t border-[var(--line-strong)] bg-[var(--surface)] px-3 pb-[calc(9px+env(safe-area-inset-bottom))] pt-2"
      aria-label="メインナビゲーション"
    >
      {items.map(({ label, icon: Icon, href, key }) => {
        const isActive = active === key;
        const className = `flex min-h-14 flex-col items-center justify-center gap-1 rounded-[15px] border text-[11px] font-semibold ${isActive ? "border-[var(--line-strong)] bg-[var(--brand-soft)] text-[var(--brand-strong)] shadow-[inset_0_3px_0_rgba(255,255,255,0.8)]" : "border-transparent text-[var(--muted)]"}`;
        return (
          <Link className={className} href={href} key={key} aria-current={isActive ? "page" : undefined}>
            <Icon width={20} height={20} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
