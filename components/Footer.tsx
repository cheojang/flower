import Link from "next/link";
import { site, navLinks, APP_VERSION } from "@/lib/config";
import { getSettings, telHref } from "@/lib/settings";
import Logo from "./Logo";

// 버전·업데이트 시각 (버전은 수동, 시각은 빌드 시점 자동)
function buildLabel(): string {
  const iso = process.env.NEXT_PUBLIC_BUILD_TIME;
  let when = "";
  if (iso) {
    when = new Date(iso).toLocaleString("ko-KR", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return `v${APP_VERSION}${when ? ` · ${when} 업데이트` : ""}`;
}

export default async function Footer() {
  const s = await getSettings();
  const biz = [
    s.bizName && { t: "상호", v: s.bizName },
    s.bizOwner && { t: "대표", v: s.bizOwner },
    s.bizRegNo && { t: "사업자등록번호", v: s.bizRegNo },
    s.bizSalesNo && { t: "통신판매업신고", v: s.bizSalesNo },
    s.address && { t: "주소", v: s.address },
    s.phone && { t: "전화", v: s.phone },
    s.bizEmail && { t: "이메일", v: s.bizEmail },
  ].filter(Boolean) as { t: string; v: string }[];

  return (
    <footer className="mt-20 border-t border-rose-light bg-rose-light/30">
      <div className="container-soft grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs font-serif text-[15px] leading-relaxed text-ink-soft">
            {site.description}
          </p>
          <p className="mt-4 text-[15px] text-ink-soft">{site.instagramHandle}</p>
        </div>

        <div>
          <h4 className="mb-3 font-serif text-lg text-ink">바로가기</h4>
          <ul className="space-y-2">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-[15px] text-ink-soft hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/subscription" className="text-[15px] text-ink-soft hover:text-ink">
                정기구독
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-serif text-lg text-ink">상담</h4>
          <ul className="space-y-2 text-[15px] text-ink-soft">
            <li>
              <Link href="/inquiry" className="hover:text-ink">
                문의 게시판
              </Link>
            </li>
            <li>
              <a href={telHref(s.phone)} className="hover:text-ink">
                전화 {s.phone}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-serif text-lg text-ink">매장 안내</h4>
          <ul className="space-y-2 text-[15px] text-ink-soft">
            <li>{s.address}</li>
            <li>{s.hours}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-rose-light/70 py-6">
        <div className="container-soft">
          <p className="text-sm leading-relaxed text-ink-soft">
            {biz.map((b, i) => (
              <span key={b.t}>
                {i > 0 && <span className="mx-2 text-rose-light">|</span>}
                {b.t} {b.v}
              </span>
            ))}
          </p>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink">
            <Link href="/terms" className="underline-offset-2 hover:underline">
              이용약관
            </Link>
            <Link href="/privacy" className="font-medium underline-offset-2 hover:underline">
              개인정보처리방침
            </Link>
            <Link href="/terms#refund" className="underline-offset-2 hover:underline">
              교환·환불(청약철회) 안내
            </Link>
          </p>
        </div>
      </div>

      <div className="border-t border-rose-light/70 py-5">
        <div className="container-soft flex flex-col items-center gap-1 sm:flex-row sm:justify-between">
          <p className="text-xs text-ink-soft">
            © {new Date().getFullYear()} {site.name} {site.nameEn}. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            <p className="text-[10px] text-gray-400">{buildLabel()}</p>
            <Link
              href="/admin"
              className="rounded-full border border-rose-deep/30 px-3 py-1 text-xs text-ink-soft hover:bg-rose-light/60 hover:text-ink"
            >
              🔒 관리자
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
