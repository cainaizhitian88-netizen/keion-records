"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction } from "@/features/auth/actions";
import { initialActionState } from "@/lib/action-state";
import { ArrowRightIcon, EyeIcon } from "@/components/icons";
import { FormFeedback, SubmitButton, inputClass } from "@/components/form-parts";

export function LoginForm({ message }: { message?: string }) {
  const [state, action] = useActionState(loginAction, initialActionState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form className="mt-9 space-y-5" action={action} noValidate>
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-[var(--ink)]" htmlFor="email">
          メールアドレス
        </label>
        <input
          className={inputClass}
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <label className="block text-sm font-semibold text-[var(--ink)]" htmlFor="password">パスワード</label>
          <Link className="text-xs font-semibold text-[var(--brand-strong)] underline decoration-[var(--brand-soft)] underline-offset-4" href="/forgot-password">
            パスワードを忘れた方
          </Link>
        </div>
        <div className="relative">
          <input
            className={`${inputClass} pr-12`}
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="8文字以上"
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

      {message ? <p className="game-note px-3 py-2 text-sm">♡ {message}</p> : null}
      <FormFeedback state={state} />

      <SubmitButton className="h-14 w-full gap-2" pendingLabel="ログイン中…">
        ログイン
        <ArrowRightIcon width={20} height={20} />
      </SubmitButton>

      <p className="text-center text-xs leading-5 text-[var(--muted)]">
        アカウントをお持ちでない方は
        <Link className="ml-1 font-semibold text-[var(--brand)] underline decoration-[var(--brand-soft)] underline-offset-4" href="/signup">新規登録</Link>
      </p>
    </form>
  );
}
