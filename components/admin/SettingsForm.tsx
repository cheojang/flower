"use client";

import { useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";
import type { Settings, SettingKey } from "@/lib/settings";

type Field = { key: SettingKey; label: string; hint?: string; multiline?: boolean; inputMode?: "numeric" | "tel" | "email" };
type Section = { title: string; emoji: string; fields: Field[] };

const SECTIONS: Section[] = [
  {
    title: "휴무·공지 (홈페이지 맨 위에 띄워요)",
    emoji: "📢",
    fields: [
      {
        key: "notice",
        label: "공지 문구",
        hint: "예) 12/24~12/25 성탄 연휴로 쉽니다. 비워두면 공지가 보이지 않아요.",
        multiline: true,
      },
    ],
  },
  {
    title: "가게 기본 정보",
    emoji: "🏪",
    fields: [
      { key: "phone", label: "전화번호", inputMode: "tel" },
      { key: "hours", label: "영업시간", hint: "예) 매일 10:00 - 20:00 (연중무휴)" },
      { key: "address", label: "주소" },
      { key: "deliveryNote", label: "당일 배송 안내 문구" },
    ],
  },
  {
    title: "클래스·정기구독 가격 (원)",
    emoji: "💰",
    fields: [
      { key: "classOnedayPrice", label: "원데이 클래스", inputMode: "numeric" },
      { key: "subDailyPrice", label: "정기구독 데일리 (매주)", inputMode: "numeric" },
      { key: "subBasicPrice", label: "정기구독 베이직 (격주)", inputMode: "numeric" },
      { key: "subPremiumPrice", label: "정기구독 프리미엄 (매월)", inputMode: "numeric" },
    ],
  },
  {
    title: "사업자 정보 (홈페이지 맨 아래에 표시돼요)",
    emoji: "🧾",
    fields: [
      { key: "bizName", label: "상호" },
      { key: "bizOwner", label: "대표자 이름" },
      { key: "bizRegNo", label: "사업자등록번호", hint: "예) 123-45-67890", inputMode: "numeric" },
      { key: "bizSalesNo", label: "통신판매업 신고번호", hint: "아직 없으면 비워두세요" },
      { key: "bizEmail", label: "이메일", inputMode: "email" },
    ],
  },
];

const inputCls =
  "w-full rounded-2xl border border-rose-light bg-white px-4 py-3 text-lg text-ink outline-none focus:border-rose-deep";

export default function SettingsForm({ initial }: { initial: Settings }) {
  const [values, setValues] = useState<Settings>(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await adminFetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setBusy(false);
    const d = await res.json().catch(() => ({}));
    setMsg(
      res.ok
        ? { ok: true, text: "✓ 저장됐어요. 홈페이지에 바로 반영돼요." }
        : { ok: false, text: d.error ?? "저장하지 못했어요. 다시 눌러주세요." }
    );
    if (res.ok) window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  }

  return (
    <form onSubmit={save} className="space-y-8">
      {SECTIONS.map((sec) => (
        <section key={sec.title} className="rounded-3xl border border-rose-light bg-white/70 p-5 sm:p-6">
          <h2 className="text-xl font-medium text-ink">
            {sec.emoji} {sec.title}
          </h2>
          <div className="mt-5 space-y-5">
            {sec.fields.map((f) => (
              <div key={f.key}>
                <label htmlFor={`s-${f.key}`} className="mb-1.5 block text-base font-medium text-ink">
                  {f.label}
                </label>
                {f.multiline ? (
                  <textarea
                    id={`s-${f.key}`}
                    rows={3}
                    maxLength={300}
                    value={values[f.key]}
                    onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                    className={inputCls}
                  />
                ) : (
                  <input
                    id={`s-${f.key}`}
                    inputMode={f.inputMode}
                    maxLength={300}
                    value={values[f.key]}
                    onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                    className={inputCls}
                  />
                )}
                {f.hint && <p className="mt-1 text-sm text-ink-soft">{f.hint}</p>}
              </div>
            ))}
          </div>
        </section>
      ))}

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center gap-3 rounded-3xl bg-cream/95 p-3 shadow-soft-lg">
        <button
          type="submit"
          disabled={busy}
          className="min-h-[56px] rounded-full bg-rose-deep px-10 text-lg font-medium text-white disabled:opacity-50"
        >
          {busy ? "저장 중..." : "저장하기"}
        </button>
        {msg && (
          <span className={`text-base font-medium ${msg.ok ? "text-sage-deep" : "text-rose-deep"}`}>
            {msg.text}
          </span>
        )}
      </div>
    </form>
  );
}
