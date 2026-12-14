"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";

type Inquiry = {
  id: string;
  name: string;
  phone: string;
  topic: string;
  title: string;
  content: string;
  answer: string;
  answeredAt: string | null;
  createdAt: string;
};

function fmt(dt: string) {
  const d = new Date(dt);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}

export default function InquiryManager() {
  const [list, setList] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"waiting" | "all">("waiting");
  const [cursor, setCursor] = useState<string | null>(null);
  const [counts, setCounts] = useState({ waiting: 0, total: 0 });
  const [error, setError] = useState("");
  // 방금 답한 글이 목록에서 바로 사라지면 저장됐는지 헷갈리므로 탭을 바꿀 때까지 남겨둠
  const [justAnswered, setJustAnswered] = useState<Set<string>>(new Set());

  async function load(which: "waiting" | "all", after?: string | null) {
    setError("");
    const qs = new URLSearchParams({ filter: which });
    if (after) qs.set("cursor", after);
    const res = await adminFetch(`/api/admin/inquiries?${qs}`).catch(() => null);
    if (!res || !res.ok) {
      setError("문의를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러주세요.");
      return;
    }
    const d = await res.json();
    setList((prev) => (after ? [...prev, ...d.items] : d.items));
    setCursor(d.nextCursor);
    setCounts({ waiting: d.waitingCount, total: d.totalCount });
  }

  useEffect(() => {
    setLoading(true);
    load(tab).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const shown = tab === "waiting" ? list.filter((q) => !q.answeredAt || justAnswered.has(q.id)) : list;

  if (loading) return <p className="py-10 text-center text-lg text-ink-soft">불러오는 중...</p>;

  return (
    <div>
      <div className="mb-6 flex gap-2">
        {[
          { v: "waiting" as const, label: `답변 기다리는 글 ${counts.waiting}` },
          { v: "all" as const, label: `전체 ${counts.total}` },
        ].map((t) => (
          <button
            key={t.v}
            onClick={() => {
              setTab(t.v);
              setJustAnswered(new Set());
            }}
            className={`min-h-[48px] rounded-full px-5 text-base transition ${
              tab === t.v ? "bg-rose-deep text-white" : "border border-rose-deep/30 bg-white text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <p className="mb-4 rounded-2xl border-2 border-rose-deep bg-white p-4 text-lg font-medium text-rose-deep">⚠️ {error}</p>}

      {shown.length === 0 && !error ? (
        <p className="rounded-3xl bg-white/60 py-12 text-center text-lg text-ink-soft">
          {tab === "waiting" ? "답변할 문의가 없어요 🌷" : "아직 문의가 없어요."}
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {shown.map((q) => (
            <InquiryCard
              key={q.id}
              q={q}
              onSaved={(patch) => {
                setJustAnswered((s) => new Set(s).add(q.id));
                setList((ls) => ls.map((x) => (x.id === q.id ? { ...x, ...patch } : x)));
              }}
              onDeleted={() => setList((ls) => ls.filter((x) => x.id !== q.id))}
            />
          ))}
        </div>
      )}

      {cursor && (
        <button
          onClick={() => load(tab, cursor)}
          className="mt-6 min-h-[56px] w-full rounded-full border-2 border-rose-deep/40 bg-white text-lg font-medium text-ink"
        >
          예전 글 더 보기
        </button>
      )}
    </div>
  );
}

function InquiryCard({
  q,
  onSaved,
  onDeleted,
}: {
  q: Inquiry;
  onSaved: (patch: Partial<Inquiry>) => void;
  onDeleted: () => void;
}) {
  const [answer, setAnswer] = useState(q.answer);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function save() {
    setBusy(true);
    setMsg("");
    const res = await adminFetch(`/api/admin/inquiries/${q.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer }),
    });
    setBusy(false);
    if (!res.ok) return setMsg("저장하지 못했어요. 다시 눌러주세요.");
    const d = await res.json();
    onSaved({ answer: d.answer, answeredAt: d.answeredAt });
    setMsg("✓ 답변이 저장됐어요");
  }

  async function remove() {
    if (!confirm(`'${q.title}' 문의를 지울까요? 지우면 되돌릴 수 없어요.`)) return;
    const res = await adminFetch(`/api/admin/inquiries/${q.id}`, { method: "DELETE" });
    if (res.ok) onDeleted();
  }

  return (
    <article className="rounded-3xl border border-rose-light bg-white/70 p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-3 py-1 text-sm font-medium ${
            q.answeredAt ? "bg-sage-light text-sage-deep" : "bg-rose-light text-rose-deep"
          }`}
        >
          {q.answeredAt ? "답변완료" : "답변 기다림"}
        </span>
        <span className="text-sm text-ink-soft">{fmt(q.createdAt)}</span>
      </div>

      <h2 className="mt-3 text-xl font-medium text-ink">{q.title}</h2>
      {q.topic && <p className="mt-1 text-base text-ink-soft">문의 상품: {q.topic}</p>}
      <p className="mt-3 whitespace-pre-line text-lg leading-relaxed text-ink">{q.content}</p>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-cream p-4">
        <span className="text-lg text-ink">
          {q.name} · {q.phone}
        </span>
        <a
          href={`tel:${q.phone}`}
          className="ml-auto flex min-h-[48px] items-center rounded-full bg-sage-deep px-5 text-base font-medium text-white"
        >
          📞 전화하기
        </a>
      </div>

      <label className="mt-5 block text-base font-medium text-ink" htmlFor={`ans-${q.id}`}>
        답변 적기
      </label>
      <textarea
        id={`ans-${q.id}`}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        rows={4}
        placeholder="예) 네, 토요일 오후 2시 픽업 가능합니다. 감사합니다."
        className="mt-2 w-full rounded-2xl border border-rose-light bg-white px-4 py-3 text-lg text-ink outline-none focus:border-rose-deep"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          onClick={save}
          disabled={busy}
          className="min-h-[52px] rounded-full bg-rose-deep px-7 text-lg font-medium text-white disabled:opacity-50"
        >
          {busy ? "저장 중..." : "답변 저장"}
        </button>
        {msg && <span className="text-base font-medium text-sage-deep">{msg}</span>}
        <button onClick={remove} className="ml-auto text-sm text-ink-soft underline">
          글 지우기
        </button>
      </div>
    </article>
  );
}
