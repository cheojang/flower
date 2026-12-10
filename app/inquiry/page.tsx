import Link from "next/link";
import { prisma } from "@/lib/db";
import { site } from "@/lib/config";
import { formatDate, formatShortDate, maskName } from "@/lib/inquiry";

export const dynamic = "force-dynamic";
export const metadata = { title: "문의 게시판" };

export default async function InquiryListPage() {
  const list = await prisma.inquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    select: { id: true, name: true, title: true, answeredAt: true, createdAt: true },
  });

  return (
    <div className="container-soft max-w-3xl py-14">
      <div className="text-center">
        <p className="label-chip">Q&amp;A</p>
        <h1 className="mt-4 font-serif text-4xl text-ink">문의 게시판</h1>
        <p className="mt-4 leading-relaxed text-ink-soft">
          궁금한 점을 남겨주시면 사장님이 직접 답변드려요.
          <br />
          모든 글은 비밀글이라, 작성하신 분만 비밀번호로 볼 수 있어요.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href="/inquiry/new" className="btn-primary py-4 text-base">
          ✏️ 문의 남기기
        </Link>
        <a href={`tel:${site.phone}`} className="btn-ghost py-4 text-base">
          📞 급하시면 전화 {site.phone}
        </a>
      </div>

      <ul className="mt-10 divide-y divide-rose-light/70 rounded-3xl border border-rose-light bg-white/60">
        {list.length === 0 && (
          <li className="p-8 text-center text-ink-soft">아직 문의가 없어요.</li>
        )}
        {list.map((q) => (
          <li key={q.id}>
            <Link
              href={`/inquiry/${q.id}`}
              className="flex items-center gap-3 px-5 py-4 transition hover:bg-rose-light/40"
            >
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                  q.answeredAt ? "bg-sage-light text-sage-deep" : "bg-rose-light text-rose-deep"
                }`}
              >
                {q.answeredAt ? "답변완료" : "답변대기"}
              </span>
              <span className="min-w-0 flex-1 truncate text-ink">🔒 {q.title}</span>
              <span className="hidden shrink-0 text-sm text-ink-soft sm:inline">
                {maskName(q.name)}
              </span>
              <span className="hidden shrink-0 text-sm text-ink-soft sm:inline">
                {formatDate(q.createdAt)}
              </span>
              <span className="shrink-0 text-sm text-ink-soft sm:hidden">
                {formatShortDate(q.createdAt)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
