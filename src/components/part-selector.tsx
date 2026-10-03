"use client";

import { useRef, useState } from "react";
import { BAND_PART_OPTIONS, parseBandParts } from "@/lib/band-parts";
import { inputClass } from "@/components/form-parts";

export function PartSelector({ idPrefix, initialValue = "" }: { idPrefix: string; initialValue?: string }) {
  const initialParts = parseBandParts(initialValue);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [selectedParts, setSelectedParts] = useState<string[]>(initialParts.selected);
  const [otherSelected, setOtherSelected] = useState(Boolean(initialParts.other));
  const [otherPart, setOtherPart] = useState(initialParts.other);
  const selectedLabels = [
    ...selectedParts,
    ...(otherSelected ? [otherPart.trim() || "その他"] : []),
  ];

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold">
        パート <span className="font-normal text-[var(--muted)]">（複数選択できます）</span>
      </legend>
      <details className="part-select-details" ref={detailsRef}>
        <summary className="game-field flex min-h-13 cursor-pointer list-none items-center justify-between gap-3 border px-4 text-sm font-semibold">
          <span className={selectedLabels.length ? "text-[var(--ink)]" : "text-[var(--muted)]"}>
            {selectedLabels.length ? selectedLabels.join("・") : "選択してください"}
          </span>
          <span aria-hidden="true" className="part-select-chevron shrink-0 text-lg text-[var(--brand-strong)] transition">⌄</span>
        </summary>

        <div className="mt-2 space-y-2 rounded-[16px] border border-[var(--line)] bg-white p-3 shadow-[0_8px_24px_rgba(185,63,115,0.18)]">
          {BAND_PART_OPTIONS.map((part) => (
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[12px] px-3 text-sm font-semibold hover:bg-[var(--brand-pale)]" key={part}>
              <input
                checked={selectedParts.includes(part)}
                className="h-5 w-5 accent-[var(--brand-strong)]"
                name="parts"
                onChange={(event) => {
                  setSelectedParts((current) => event.target.checked
                    ? [...current, part]
                    : current.filter((selected) => selected !== part));
                }}
                type="checkbox"
                value={part}
              />
              <span>{part}</span>
            </label>
          ))}
          <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[12px] px-3 text-sm font-semibold hover:bg-[var(--brand-pale)]">
            <input
              checked={otherSelected}
              className="h-5 w-5 accent-[var(--brand-strong)]"
              name="includeOther"
              onChange={(event) => setOtherSelected(event.target.checked)}
              type="checkbox"
              value="true"
            />
            <span>その他</span>
          </label>

          {otherSelected ? (
            <div className="space-y-2 px-1 pb-1">
              <label className="block text-xs font-semibold" htmlFor={`${idPrefix}-other-part`}>その他のパート</label>
              <input
                className={inputClass}
                id={`${idPrefix}-other-part`}
                maxLength={40}
                name="otherPart"
                onChange={(event) => setOtherPart(event.target.value)}
                placeholder="サックス、DJなど"
                required
                value={otherPart}
              />
            </div>
          ) : null}

          <button
            className="game-button-soft flex min-h-10 w-full items-center justify-center rounded-[13px] text-sm font-semibold"
            onClick={() => detailsRef.current?.removeAttribute("open")}
            type="button"
          >
            選択を完了
          </button>
        </div>
      </details>
    </fieldset>
  );
}
