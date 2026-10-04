"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signupAction } from "@/features/auth/actions";
import { initialActionState } from "@/lib/action-state";
import { EyeIcon } from "@/components/icons";
import { FormFeedback, SubmitButton, inputClass } from "@/components/form-parts";
import { GRADE_OPTIONS } from "@/lib/grades";

export function SignupForm() {
  const [state, action] = useActionState(signupAction, initialActionState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="mt-7 space-y-4" noValidate>
      <div className="space-y-2">
        <label className="block text-sm font-semibold" htmlFor="displayName">名前</label>
        <input aria-describedby="display-name-help" className={inputClass} id="displayName" name="displayName" placeholder="バンド さくら" autoComplete="name" required />
        <p className="text-xs leading-5 text-[var(--muted)]" id="display-name-help">♡ みんなが分かる名前で記入してね</p>
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-semibold" htmlFor="grade">学年</label>
        <select className={`${inputClass} cursor-pointer bg-white`} defaultValue="" id="grade" name="grade" required>
          <option disabled value="">選択してください</option>
          {GRADE_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-semibold" htmlFor="signup-email">メールアドレス</label>
        <input className={inputClass} id="signup-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-semibold" htmlFor="signup-password">パスワード</label>
        <div className="relative">
          <input className={`${inputClass} pr-12`} id="signup-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="8文字以上" required />
          <button className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[var(--muted)]" type="button" aria-label={showPassword ? "パスワードを隠す" : "パスワードを表示する"} onClick={() => setShowPassword((current) => !current)}>
            <EyeIcon crossed={showPassword} width={20} height={20} />
          </button>
        </div>
      </div>
      <FormFeedback state={state} />
      <SubmitButton className="h-14 w-full" pendingLabel="登録中…">アカウントを作る</SubmitButton>
      <p className="text-center text-xs text-[var(--muted)]">
        すでに登録済みの方は <Link className="font-semibold text-[var(--brand)] underline underline-offset-4" href="/">ログイン</Link>
      </p>
    </form>
  );
}
