import Link from "next/link";
import { HomeIcon, KeyIcon, PlusIcon, UserIcon } from "@/components/icons";

const items = [
  { label: "ホーム", icon: HomeIcon, href: "/bands", key: "bands" },
  { label: "バンドを作る", icon: PlusIcon, href: "/bands/new", key: "new" },
  { label: "コードで参加", icon: KeyIcon, href: "/bands/join", key: "join" },
  { label: "マイページ", icon: UserIcon, href: "/profile", key: "profile" },
];

export function BottomNav({ active = "bands" }: { active?: "bands" | "new" | "join" | "profile" }) {
  return (
    <>
      <div className="bottom-nav-spacer" aria-hidden="true" />
      <nav
        className="bottom-nav grid grid-cols-4 gap-0.5 border-t border-[var(--line-strong)] px-1 pb-[calc(5px+env(safe-area-inset-bottom))] pt-1"
        aria-label="メインナビゲーション"
      >
        {items.map(({ label, icon: Icon, href, key }) => {
          const isActive = active === key;
          const className = `flex min-h-11 flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-[11px] border text-[9px] font-semibold ${isActive ? "border-[var(--line-strong)] bg-[var(--brand-soft)] text-[var(--brand-strong)] shadow-[inset_0_3px_0_rgba(255,255,255,0.8)]" : "border-transparent text-[var(--muted)]"}`;
          return (
            <Link className={className} href={href} key={key} aria-current={isActive ? "page" : undefined}>
              <Icon width={18} height={18} />
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
