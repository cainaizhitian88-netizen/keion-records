"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { ActionState } from "@/lib/action-state";

export const inputClass = "game-field h-13 w-full border px-4 text-base outline-none transition";
export const textareaClass = "game-field min-h-28 w-full resize-y border px-4 py-3 text-base leading-6 outline-none transition";

export function SubmitButton({ children, pendingLabel = "送信中…", tone = "brand", className = "" }: { children: ReactNode; pendingLabel?: string; tone?: "brand" | "danger" | "soft"; className?: string }) {
  const { pending } = useFormStatus();
  const toneClass = tone === "danger"
    ? "border border-[var(--danger)] bg-[#fff1f5] text-[var(--danger)] shadow-[0_3px_0_rgba(166,43,82,0.22)]"
    : tone === "soft"
      ? "game-button-soft"
      : "game-button-primary";

  return (
    <button className={`flex min-h-12 items-center justify-center rounded-[17px] px-5 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-60 ${toneClass} ${className}`} disabled={pending} type="submit">
      {pending ? pendingLabel : children}
    </button>
  );
}

export function FormFeedback({ state }: { state: ActionState }) {
  if (!state.message) return null;
  const success = state.status === "success";
  return (
    <p className={`rounded-[14px] border px-3.5 py-3 text-sm font-semibold leading-5 ${success ? "border-[#b9ded3] bg-[#effaf6] text-[var(--success)]" : "border-[#efbfd0] bg-[#fff1f5] text-[var(--danger)]"}`} aria-live="polite" role={success ? "status" : "alert"}>
      {state.message}
    </p>
  );
}

export function ConfirmSubmitButton({ children, message, tone = "danger", className = "" }: { children: ReactNode; message: string; tone?: "danger" | "soft"; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      className={`flex min-h-10 items-center justify-center rounded-[14px] border px-3 text-xs font-semibold disabled:opacity-60 ${tone === "danger" ? "border-[#efbfd0] bg-[#fff1f5] text-[var(--danger)]" : "border-[var(--line)] bg-white text-[var(--muted)]"} ${className}`}
      disabled={pending}
      type="submit"
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {pending ? "処理中…" : children}
    </button>
  );
}
