"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";

export default function AdminResetPage() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") ?? "");
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== again) return setError("두 비밀번호가 서로 달라요.");
    setBusy(true);
    const res = await fetch("/api/admin/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    setBusy(false);
    const d = await res.json().catch(() => ({}));
    if (res.ok) setDone(true);
    else setError(d.error ?? "바꾸지 못했어요.");
  }

  const input =
    "mt-2 w-full rounded-2xl border border-rose-light bg-cream px-4 py-3.5 text-lg text-ink outline-none focus:border-rose-deep";

  return (
    <div className="container-soft flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-sm rounded-4xl border border-rose-light bg-white/70 p-8 shadow-soft">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="mt-6 text-center font-serif text-2xl text-ink">새 비밀번호 정하기</h1>

        {done ? (
          <div className="mt-6 text-center">
            <p className="text-lg text-ink">✓ 비밀번호를 바꿨어요.</p>
            <Link href="/admin/login" className="btn-primary mt-5 w-full py-4 text-lg">
              로그인하러 가기
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 text-left">
            <label htmlFor="new-pw" className="text-base font-medium text-ink">
              새 비밀번호 (8자 이상)
            </label>
            <input
              id="new-pw"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={input}
            />
            <label htmlFor="new-pw2" className="mt-4 block text-base font-medium text-ink">
              한 번 더 입력
            </label>
            <input
              id="new-pw2"
              type="password"
              autoComplete="new-password"
              value={again}
              onChange={(e) => setAgain(e.target.value)}
              className={input}
            />
            {error && <p className="mt-3 text-base font-medium text-rose-deep">{error}</p>}
            <button type="submit" disabled={busy || !token} className="btn-primary mt-5 w-full py-4 text-lg">
              {busy ? "바꾸는 중..." : "비밀번호 바꾸기"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
