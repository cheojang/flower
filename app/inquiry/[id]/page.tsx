import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSettings, telHref } from "@/lib/settings";
import { formatDate, maskName } from "@/lib/inquiry";
import InquiryViewer from "@/components/InquiryViewer";

export const dynamic = "force-dynamic";
export const metadata = { title: "문의 보기", robots: { index: false, follow: false } };

export default async function InquiryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const settings = await getSettings();
  const q = await prisma.inquiry.findUnique({
    where: { id: id },
    select: { id: true, name: true, title: true, answeredAt: true, createdAt: true },
  });
  if (!q) notFound();

  return (
    <div className="container-soft max-w-2xl py-10">
      <nav className="mb-6 text-sm text-ink-soft">
        <Link href="/inquiry" className="hover:text-ink">
          ← 문의 게시판
        </Link>
      </nav>

      {sp.new && (
        <div className="mb-6 rounded-3xl bg-sage-light/70 p-5 text-ink">
          <p className="font-medium">✓ 문의가 등록됐어요.</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            사장님이 확인 후 전화드리거나 여기에 답변을 달아드려요. 급하시면{" "}
            <a href={telHref(settings.phone)} className="underline">
              {settings.phone}
            </a>
            로 전화 주세요.
          </p>
        </div>
      )}

      <div className="rounded-3xl border border-rose-light bg-white/60 p-6">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            q.answeredAt ? "bg-sage-light text-sage-deep" : "bg-rose-light text-rose-deep"
          }`}
        >
          {q.answeredAt ? "답변완료" : "답변대기"}
        </span>
        <h1 className="mt-3 font-serif text-2xl text-ink">🔒 {q.title}</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {maskName(q.name)} · {formatDate(q.createdAt)}
        </p>
        <div className="mt-6">
          <InquiryViewer id={q.id} />
        </div>
      </div>
    </div>
  );
}
