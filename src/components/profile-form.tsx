"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/features/profile/actions";
import { initialActionState } from "@/lib/action-state";
import { FormFeedback, SubmitButton, inputClass } from "@/components/form-parts";
import { GRADE_OPTIONS, normalizeGrade } from "@/lib/grades";
import { THEME_OPTIONS, type ThemeColor } from "@/lib/themes";

export function ProfileForm({
  displayName,
  grade,
  email,
  theme,
}: {
  displayName: string;
  grade: string;
  email: string;
  theme: ThemeColor;
}) {
  const [state, action] = useActionState(updateProfileAction, initialActionState);
  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <label className="block text-sm font-semibold" htmlFor="profile-name">名前</label>
        <input aria-describedby="profile-name-help" className={inputClass} id="profile-name" name="displayName" defaultValue={displayName} maxLength={40} required />
        <p className="text-xs leading-5 text-[var(--muted)]" id="profile-name-help">♡ みんなが分かる名前で記入してね</p>
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-semibold" htmlFor="profile-grade">学年</label>
        <select className={`${inputClass} cursor-pointer bg-white`} defaultValue={normalizeGrade(grade)} id="profile-grade" name="grade" required>
          <option disabled value="">選択してください</option>
          {GRADE_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </div>
      <div className="space-y-2">
        <span className="block text-sm font-semibold">メールアドレス</span>
        <p className="game-field flex min-h-13 items-center border bg-[var(--brand-pale)] px-4 text-sm text-[var(--muted)]">{email || "登録済み"}</p>
      </div>
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold">テーマカラー</legend>
        <p className="text-xs leading-5 text-[var(--muted)]">好きなパステルカラーを選ぶと、アプリ全体の色が変わります。</p>
        <div className="grid grid-cols-3 gap-2">
          {THEME_OPTIONS.map((option) => (
            <label className="cursor-pointer" key={option.value}>
              <input
                className="peer sr-only"
                defaultChecked={theme === option.value}
                name="theme"
                type="radio"
                value={option.value}
              />
              <span className="flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-[16px] border border-[var(--line)] bg-white px-2 text-[11px] font-semibold text-[var(--muted)] shadow-[0_2px_0_var(--brand-soft)] transition peer-checked:border-[var(--brand-strong)] peer-checked:bg-[var(--brand-pale)] peer-checked:text-[var(--brand-strong)] peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--brand-soft)]">
                <span
                  aria-hidden="true"
                  className="h-6 w-6 rounded-full border-2 border-white shadow-[0_0_0_1px_var(--line)]"
                  style={{ backgroundColor: option.swatch }}
                />
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-xs leading-5 text-[var(--muted)]">パートは、各バンドの詳細画面からバンドごとに変更できます。</p>
      <FormFeedback state={state} />
      <SubmitButton className="h-14 w-full" pendingLabel="保存中…">プロフィールを保存</SubmitButton>
    </form>
  );
}
