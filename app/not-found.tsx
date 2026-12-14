import Link from "next/link";

export const metadata = { title: "페이지를 찾을 수 없어요", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="container-soft flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="text-6xl" aria-hidden="true">
        🥀
      </p>
      <h1 className="mt-6 font-serif text-3xl text-ink">꽃을 찾지 못했어요</h1>
      <p className="mt-3 max-w-sm leading-relaxed text-ink-soft">
        주소가 바뀌었거나, 이미 내려간 상품일 수 있어요. 아래에서 원하시는 곳으로 가보세요.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn-primary px-8 py-3.5 text-base">
          홈으로
        </Link>
        <Link href="/shop" className="btn-ghost px-8 py-3.5 text-base">
          꽃 구경하기
        </Link>
        <Link href="/inquiry" className="btn-ghost px-8 py-3.5 text-base">
          문의 남기기
        </Link>
      </div>
    </div>
  );
}
