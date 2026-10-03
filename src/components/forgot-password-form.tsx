"use client";

import { useActionState, useEffect, useState } from "react";
import { requestPasswordResetAction } from "@/features/auth/actions";
import { initialActionState } from "@/lib/action-state";
import { FormFeedback, inputClass } from "@/components/form-parts";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordResetAction, initialActionState);
  const [retrySeconds, setRetrySeconds] = useState(0);

  useEffect(() => {
    if (state.status !== "success") return;

    const timer = window.setInterval(() => {
      setRetrySeconds((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [state]);

  const retrying = state.status === "success" && retrySeconds > 0;

  return (
    <form action={action} className="mt-7 space-y-5" noValidate onSubmit={() => setRetrySeconds(60)}>
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-[var(--ink)]" htmlFor="reset-email">
          メールアドレス
        </label>
        <input
          className={inputClass}
          id="reset-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />
      </div>
      <FormFeedback state={state} />
      <button
        className="game-button-primary flex h-14 w-full items-center justify-center rounded-[17px] px-5 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-60"
        disabled={pending || retrying}
        type="submit"
      >
        {pending ? "送信中…" : retrying ? `再送まで ${retrySeconds}秒` : "再設定メールを送る"}
      </button>
    </form>
  );
}
