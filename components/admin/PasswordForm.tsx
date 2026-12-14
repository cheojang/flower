"use client";

import { useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";

const input =
  "mt-2 w-full rounded-2xl border border-rose-light bg-white px-4 py-3.5 text-lg text-ink outline-none focus:border-rose-deep";

export default function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (next !== again) return setMsg({ ok: false, text: "새 비밀번호 두 칸이 서로 달라요." });
    setBusy(true);
    const res = await adminFetch("/api/admin/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current, next }),
    });
    setBusy(false);
    const d = await res.json().catch(() => ({}));
    if (res.ok) {
      setCurrent("");
      setNext("");
      setAgain("");
      setMsg({ ok: true, text: "✓ 비밀번호를 바꿨어요. 다음 로그인부터 새 비밀번호를 쓰세요." });
    } else setMsg({ ok: false, text: d.error ?? "바꾸지 못했어요." });
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-rose-light bg-white/70 p-6">
      <label htmlFor="cur-pw" className="text-base font-medium text-ink">
        지금 쓰는 비밀번호
      </label>
      <input id="cur-pw" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className={input} />
      <label htmlFor="nx-pw" className="mt-5 block text-base font-medium text-ink">
        새 비밀번호 (8자 이상)
      </label>
      <input id="nx-pw" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className={input} />
      <label htmlFor="nx-pw2" className="mt-5 block text-base font-medium text-ink">
        새 비밀번호 한 번 더
      </label>
      <input id="nx-pw2" type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} className={input} />
      {msg && (
        <p className={`mt-4 text-base font-medium ${msg.ok ? "text-sage-deep" : "text-rose-deep"}`}>{msg.text}</p>
      )}
      <button type="submit" disabled={busy} className="mt-6 min-h-[56px] w-full rounded-full bg-rose-deep text-lg font-medium text-white disabled:opacity-50">
        {busy ? "바꾸는 중..." : "비밀번호 바꾸기"}
      </button>
    </form>
  );
}
