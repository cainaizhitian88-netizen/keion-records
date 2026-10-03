"use client";

import { useActionState, useState } from "react";
import { updatePasswordAction } from "@/features/auth/actions";
import { initialActionState } from "@/lib/action-state";
import { EyeIcon } from "@/components/icons";
import { FormFeedback, SubmitButton, inputClass } from "@/components/form-parts";

export function ResetPasswordForm() {
  const [state, action] = useActionState(updatePasswordAction, initialActionState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="mt-7 space-y-5" noValidate>
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-[var(--ink)]" htmlFor="new-password">
          新しいパスワード
        </label>
        <div className="relative">
          <input
            className={`${inputClass} pr-12`}
            id="new-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="8文字以上"
            minLength={8}
            required
          />
          <button
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[var(--muted)]"
            type="button"
            aria-label={showPassword ? "パスワードを隠す" : "パスワードを表示する"}
            onClick={() => setShowPassword((current) => !current)}
          >
            <EyeIcon crossed={showPassword} width={20} height={20} />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-[var(--ink)]" htmlFor="new-password-confirmation">
          新しいパスワード（確認）
        </label>
        <input
          className={inputClass}
          id="new-password-confirmation"
          name="passwordConfirmation"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="もう一度入力"
          minLength={8}
          required
        />
      </div>

      <FormFeedback state={state} />
      <SubmitButton className="h-14 w-full" pendingLabel="変更中…">
        パスワードを変更する
      </SubmitButton>
    </form>
  );
}
