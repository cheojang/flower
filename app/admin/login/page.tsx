"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("expired")) {
      setNotice("로그인이 만료됐어요. 다시 로그인해 주세요.");
    }
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "로그인에 실패했습니다.");
    }
  }

  async function forgot() {
    setError("");
    setNotice("");
    const res = await fetch("/api/admin/forgot", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) setNotice("사장님 메일로 비밀번호 재설정 링크를 보냈어요. 30분 안에 눌러주세요.");
    else setError(data.error ?? "요청하지 못했어요.");
  }

  return (
    <div className="container-soft flex min-h-[70vh] items-center justify-center py-16">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-4xl border border-rose-light bg-white/70 p-8 text-center shadow-soft"
      >
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="mt-6 font-serif text-2xl text-ink">관리자 로그인</h1>
        <p className="mt-2 text-sm text-ink-soft">상품과 가격을 관리하는 공간입니다.</p>

        {notice && <p className="mt-4 rounded-2xl bg-sage-light/70 p-3 text-base text-ink">{notice}</p>}

        <label htmlFor="admin-password" className="mt-6 block text-left text-base font-medium text-ink">
          관리자 비밀번호
        </label>
        <div className="relative mt-2">
          <input
            id="admin-password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-2xl border border-rose-light bg-cream px-4 py-3.5 pr-20 text-lg text-ink outline-none focus:border-rose-deep"
            autoFocus
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-pressed={show}
            className="absolute right-2 top-1/2 min-h-[44px] -translate-y-1/2 rounded-xl px-3 text-base text-ink-soft"
          >
            {show ? "숨기기" : "보기"}
          </button>
        </div>
        {error && <p className="mt-3 text-base font-medium text-rose-deep">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary mt-5 w-full py-4 text-lg">
          {loading ? "확인 중..." : "로그인"}
        </button>

        <button type="button" onClick={forgot} className="mt-4 text-base text-ink-soft underline">
          비밀번호를 잊으셨나요?
        </button>
      </form>
    </div>
  );
}
