"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { ArrowLeftIcon, KeyIcon } from "@/components/icons";

function getRecoveryTokenHash() {
  const marker = "#token_hash=";
  if (!window.location.hash.startsWith(marker)) return null;

  const value = window.location.hash.slice(marker.length);
  return /^[A-Za-z0-9_-]{20,}$/.test(value) ? value : null;
}

export function RecoveryLinkConfirmation() {
  const [errorMessage, setErrorMessage] = useState("");

  function continuePasswordReset() {
    const tokenHash = getRecoveryTokenHash();

    if (!tokenHash) {
      setErrorMessage("再設定リンクを確認できませんでした。もう一度、新しいメールを送ってください。");
      return;
    }

    window.history.replaceState(null, "", window.location.pathname);

    const form = document.createElement("form");
    form.method = "POST";
    form.action = "/auth/recovery/confirm";

    const tokenInput = document.createElement("input");
    tokenInput.type = "hidden";
    tokenInput.name = "token_hash";
    tokenInput.value = tokenHash;
    form.appendChild(tokenInput);

    document.body.appendChild(form);
    form.submit();
  }

  return (
    <AppShell className="bg-[var(--surface)]">
      <div className="game-topbar"><span>♡ KEION! RECORDS ♪</span><span>♡ ♪</span></div>
      <header className="game-header px-6 pb-9 pt-6">
        <Link className="game-button-soft inline-flex h-10 items-center gap-1.5 px-3 text-sm" href="/">
          <ArrowLeftIcon width={18} height={18} />ログインへ
        </Link>
        <div className="mt-7 flex items-center gap-3">
          <span className="game-icon-tile h-12 w-12"><KeyIcon /></span>
          <div>
            <p className="pixel-label text-[11px]">♪ PASSWORD RESET ♡</p>
            <h1 className="mt-1 text-2xl text-[var(--brand-strong)]">再設定リンクの確認</h1>
          </div>
        </div>
      </header>

      <section className="content-surface px-5 pb-9 pt-7">
        <div className="game-card p-5 text-center">
          <p className="game-note px-4 py-3 text-left text-sm font-semibold leading-6">
            ♡ メールのリンクを確認しました。
          </p>
          <span className="game-icon-tile mx-auto mt-6 h-16 w-16 text-[var(--brand-strong)]"><KeyIcon width={28} height={28} /></span>
          <h2 className="mt-5 text-xl leading-8">パスワード再設定へ<br />進みますか？</h2>
          <p className="mt-3 text-sm font-semibold leading-6 text-[var(--muted)]">
            安全のため、下のボタンを押したときにだけ再設定リンクを使用します。
          </p>

          {errorMessage ? (
            <p className="mt-5 rounded-[14px] border border-[#efbfd0] bg-[#fff1f5] px-3.5 py-3 text-left text-sm font-semibold leading-5 text-[var(--danger)]" role="alert">
              {errorMessage}
            </p>
          ) : null}

          <button className="game-button-primary mt-6 flex h-14 w-full items-center justify-center" type="button" onClick={continuePasswordReset}>
            パスワード再設定へ進む
          </button>
          <p className="mt-5 text-xs font-semibold leading-5 text-[var(--muted)]">
            このリンクは一度だけ使用できます。<br />心当たりがない場合は、そのまま画面を閉じてください。
          </p>
        </div>
      </section>
    </AppShell>
  );
}
