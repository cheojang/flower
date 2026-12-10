"use client";

import { useState } from "react";

type Detail = {
  topic: string;
  content: string;
  answer: string;
  answeredAt: string | null;
};

export default function InquiryViewer({ id }: { id: string }) {
  const [pin, setPin] = useState("");
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function open(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await fetch(`/api/inquiries/${id}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    const d = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(d.error ?? "확인하지 못했어요.");
    setDetail(d);
  }

  if (!detail) {
    return (
      <form onSubmit={open} className="rounded-2xl bg-cream p-5">
        <p className="text-ink">비밀글이에요. 글을 쓸 때 정한 숫자 4자리를 넣어주세요.</p>
        <div className="mt-3 flex gap-2">
          <input
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            type="password"
            inputMode="numeric"
            placeholder="••••"
            aria-label="글 비밀번호"
            className="w-32 rounded-2xl border border-rose-light bg-white px-4 py-3 text-center text-lg tracking-[0.4em] text-ink outline-none focus:border-rose-deep"
          />
          <button
            type="submit"
            disabled={busy || pin.length !== 4}
            className="btn-primary flex-1 py-3 text-base disabled:opacity-50"
          >
            {busy ? "확인 중..." : "글 보기"}
          </button>
        </div>
        {error && <p className="mt-3 font-medium text-rose-deep">{error}</p>}
      </form>
    );
  }

  return (
    <div>
      {detail.topic && <p className="text-sm text-ink-soft">문의 상품: {detail.topic}</p>}
      <p className="mt-2 whitespace-pre-line leading-relaxed text-ink">{detail.content}</p>

      <div className="mt-6 rounded-2xl bg-sage-light/60 p-5">
        <p className="font-medium text-ink">🌷 란뜰 답변</p>
        {detail.answer ? (
          <p className="mt-2 whitespace-pre-line leading-relaxed text-ink">{detail.answer}</p>
        ) : (
          <p className="mt-2 text-ink-soft">
            아직 답변 전이에요. 확인 후 전화드리거나 여기에 답변을 달아드릴게요.
          </p>
        )}
      </div>
    </div>
  );
}
