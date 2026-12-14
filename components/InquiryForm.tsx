"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const input =
  "w-full rounded-2xl border border-rose-light bg-cream px-4 py-3 text-base text-ink outline-none focus:border-rose-deep";
const label = "mb-1.5 block text-sm font-medium text-ink";

export default function InquiryForm({ topic }: { topic: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    data.consent = data.consent === "on" ? "true" : "";
    setBusy(true);
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const d = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(d.error ?? "등록하지 못했어요. 다시 시도해 주세요.");
    router.push(d.id === "ok" ? "/inquiry" : `/inquiry/${d.id}?new=1`);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {/* 봇 차단용 숨은 칸 */}
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {topic && (
        <div>
          <label className={label}>문의 상품</label>
          <input name="topic" defaultValue={topic} readOnly className={`${input} bg-rose-light/30`} />
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="q-name">성함 *</label>
          <input id="q-name" name="name" required maxLength={30} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="q-phone">연락처 *</label>
          <input
            id="q-phone"
            name="phone"
            required
            type="tel"
            inputMode="tel"
            placeholder="010-1234-5678"
            className={input}
          />
          <p className="mt-1 text-xs text-ink-soft">사장님만 볼 수 있어요.</p>
        </div>
      </div>

      <div>
        <label className={label} htmlFor="q-title">제목 *</label>
        <input
          id="q-title"
          name="title"
          required
          maxLength={80}
          placeholder="예) 토요일 꽃다발 픽업 가능할까요?"
          className={input}
        />
        <p className="mt-1 text-xs text-ink-soft">제목은 게시판 목록에 보여요.</p>
      </div>

      <div>
        <label className={label} htmlFor="q-content">문의 내용 *</label>
        <textarea
          id="q-content"
          name="content"
          required
          rows={6}
          maxLength={2000}
          placeholder="원하시는 꽃, 예산, 날짜 등을 편하게 적어주세요."
          className={input}
        />
      </div>

      <div>
        <label className={label} htmlFor="q-pin">글 비밀번호 (숫자 4자리) *</label>
        <input
          id="q-pin"
          name="pin"
          required
          type="password"
          inputMode="numeric"
          pattern="\d{4}"
          maxLength={4}
          placeholder="••••"
          className={`${input} max-w-[10rem] tracking-[0.4em]`}
        />
        <p className="mt-1 text-xs text-ink-soft">답변을 확인할 때 필요해요. 꼭 기억해 주세요.</p>
      </div>

      <div className="rounded-2xl border border-rose-light bg-white/60 p-4 text-sm leading-relaxed text-ink-soft">
        <p className="font-medium text-ink">개인정보 수집·이용 안내</p>
        <ul className="mt-2 list-disc space-y-0.5 pl-5">
          <li>수집 항목: 성함, 연락처, 문의 내용, 글 비밀번호(암호화 저장)</li>
          <li>이용 목적: 문의 확인·답변·상담 연락</li>
          <li>보유 기간: 접수일로부터 3년 후 파기</li>
          <li>동의하지 않을 수 있으며, 이 경우 전화로 문의해 주세요.</li>
        </ul>
        <label className="mt-3 flex items-start gap-3 text-base text-ink">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-1 h-6 w-6 shrink-0 accent-rose-deep"
          />
          <span>
            개인정보 수집·이용에 동의합니다 (필수){" "}
            <Link href="/privacy" target="_blank" className="whitespace-nowrap text-rose-deep underline">
              자세히 보기
            </Link>
          </span>
        </label>
      </div>

      {error && <p className="text-base font-medium text-rose-deep">{error}</p>}

      <button type="submit" disabled={busy} className="btn-primary w-full py-4 text-base">
        {busy ? "등록 중..." : "문의 남기기"}
      </button>
    </form>
  );
}
