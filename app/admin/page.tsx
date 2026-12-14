import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import AdminNav from "@/components/admin/AdminNav";
import { ORDER_ENABLED } from "@/lib/config";
import { getSettings } from "@/lib/settings";
import { mailConfigured, ownerEmail } from "@/lib/mail";

export const dynamic = "force-dynamic";
export const metadata = { title: "관리자" };

export default async function AdminDashboard() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");

  const [productCount, soldOutCount, hiddenCount, newOrderCount, waitingInquiryCount, settings, mailTo] =
    await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { status: "SOLD_OUT" } }),
      prisma.product.count({ where: { status: "HIDDEN" } }),
      prisma.order.count({ where: { status: "NEW" } }),
      prisma.inquiry.count({ where: { answeredAt: null } }),
      getSettings(),
      ownerEmail(),
    ]);

  const warnings: { text: string; href: string; cta: string }[] = [];
  if (!settings.bizOwner || !settings.bizRegNo) {
    warnings.push({
      text: "홈페이지 맨 아래에 표시할 사업자 정보(대표자·사업자등록번호)가 비어 있어요.",
      href: "/admin/settings",
      cta: "채우러 가기",
    });
  }
  if (!mailConfigured() || !mailTo) {
    warnings.push({
      text: "새 문의가 오면 메일로 알려드리는 기능이 아직 꺼져 있어요. (비밀번호를 잊었을 때 메일 복구도 이 설정이 필요해요)",
      href: "/admin/settings",
      cta: "안내 보기",
    });
  }

  const actions = [
    {
      emoji: "💬",
      t: "손님 문의 답변하기",
      d: waitingInquiryCount > 0 ? `답변 기다리는 글 ${waitingInquiryCount}건` : "답변할 글이 없어요",
      href: "/admin/inquiries",
      highlight: waitingInquiryCount > 0,
    },
    {
      emoji: "📷",
      t: "사진·가격·품절 바꾸기",
      d: `상품 ${productCount}개 (품절 ${soldOutCount} · 숨김 ${hiddenCount})`,
      href: "/admin/editor",
      highlight: false,
    },
    {
      emoji: "🏪",
      t: "영업시간·휴무 공지 바꾸기",
      d: "전화번호, 클래스·구독 가격",
      href: "/admin/settings",
      highlight: false,
    },
    ...(ORDER_ENABLED
      ? [{ emoji: "📦", t: "신규 주문 보기", d: `신규 ${newOrderCount}건`, href: "/admin/orders", highlight: newOrderCount > 0 }]
      : []),
  ];

  return (
    <div className="container-soft max-w-3xl py-10">
      <AdminNav />
      <h1 className="font-serif text-3xl text-ink">안녕하세요, 사장님 🌷</h1>
      <p className="mt-2 text-lg text-ink-soft">오늘 할 일을 눌러서 시작하세요.</p>

      {warnings.length > 0 && (
        <div className="mt-6 space-y-3">
          {warnings.map((w) => (
            <div key={w.text} className="flex flex-wrap items-center gap-3 rounded-2xl border border-rose-deep/40 bg-white p-4">
              <p className="min-w-0 flex-1 text-base text-ink">⚠️ {w.text}</p>
              <Link href={w.href} className="min-h-[44px] rounded-full bg-rose-deep px-5 py-2.5 text-base font-medium text-white">
                {w.cta}
              </Link>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-4">
        {actions.map((a) => (
          <Link
            key={a.t}
            href={a.href}
            className={`flex min-h-[88px] items-center gap-4 rounded-3xl border-2 p-5 transition hover:shadow-soft ${
              a.highlight ? "border-rose-deep bg-rose-light/60" : "border-rose-light bg-white/70"
            }`}
          >
            <span className="text-4xl" aria-hidden="true">
              {a.emoji}
            </span>
            <span>
              <span className="block text-xl font-medium text-ink">{a.t}</span>
              <span className={`mt-0.5 block text-base ${a.highlight ? "font-medium text-rose-deep" : "text-ink-soft"}`}>
                {a.d}
              </span>
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/admin/products" className="btn-ghost">
          상품 목록(표) 보기
        </Link>
        <Link href="/admin/categories" className="btn-ghost">
          카테고리 관리
        </Link>
        <Link href="/admin/password" className="btn-ghost">
          🔑 비밀번호 바꾸기
        </Link>
      </div>
    </div>
  );
}
