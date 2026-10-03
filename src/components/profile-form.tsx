"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/features/profile/actions";
import { initialActionState } from "@/lib/action-state";
import { FormFeedback, SubmitButton, inputClass } from "@/components/form-parts";
import { GRADE_OPTIONS, normalizeGrade } from "@/lib/grades";

export function ProfileForm({ displayName, grade, email }: { displayName: string; grade: string; email: string }) {
  const [state, action] = useActionState(updateProfileAction, initialActionState);
  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <label className="block text-sm font-semibold" htmlFor="profile-name">名前</label>
        <input className={inputClass} id="profile-name" name="displayName" defaultValue={displayName} maxLength={40} required />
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
      <p className="text-xs leading-5 text-[var(--muted)]">パートは、各バンドの詳細画面からバンドごとに変更できます。</p>
      <FormFeedback state={state} />
      <SubmitButton className="h-14 w-full" pendingLabel="保存中…">プロフィールを保存</SubmitButton>
    </form>
  );
}
