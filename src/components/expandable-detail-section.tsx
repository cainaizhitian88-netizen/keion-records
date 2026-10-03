import type { ReactNode } from "react";

type ExpandableDetailSectionProps = {
  children: ReactNode;
  className?: string;
  count?: string;
  description?: string;
  title: string;
  titleId: string;
};

export function ExpandableDetailSection({
  children,
  className = "",
  count,
  description,
  title,
  titleId,
}: ExpandableDetailSectionProps) {
  return (
    <details className={`detail-disclosure game-panel ${className}`}>
      <summary className="cursor-pointer list-none px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-lg text-[var(--ink)]" id={titleId}>{title}</h2>
            {description ? <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{description}</p> : null}
          </div>
          {count ? <span className="game-chip shrink-0">{count}</span> : null}
        </div>
        <span className="mt-3 flex items-center justify-end gap-1.5 text-xs font-semibold text-[var(--brand-strong)]">
          <span className="detail-more-label">もっと見る</span>
          <span className="detail-close-label hidden">閉じる</span>
          <span className="detail-open-icon text-base leading-none" aria-hidden="true">＋</span>
          <span className="detail-close-icon hidden text-base leading-none" aria-hidden="true">−</span>
        </span>
      </summary>
      <div className="border-t border-[var(--line)] p-5">
        {children}
      </div>
    </details>
  );
}
