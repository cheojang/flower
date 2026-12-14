import { getSettings, telHref } from "@/lib/settings";

export const metadata = {
  title: "이용약관·교환환불 안내",
  alternates: { canonical: "/terms" },
  description: "란뜰(난과뜨락) 이용약관과 교환·환불(청약철회) 안내입니다.",
};
export const dynamic = "force-dynamic";

const H = "mt-10 font-serif text-xl text-ink scroll-mt-24";
const P = "mt-3 leading-relaxed text-ink-soft";

export default async function TermsPage() {
  const s = await getSettings();

  return (
    <div className="container-soft max-w-3xl py-14">
      <h1 className="font-serif text-4xl text-ink">이용약관 · 교환/환불 안내</h1>

      <h2 className={H}>1. 서비스 안내</h2>
      <p className={P}>
        이 홈페이지는 {s.bizName}의 꽃·식물 상품 소개와 상담(전화·문의 게시판)을 위한 곳입니다. 현재 온라인
        결제와 온라인 주문서는 운영하지 않으며, 주문은 전화({s.phone}) 또는 매장 방문으로 접수하고 결제는
        접수 시 안내해 드리는 방법으로 진행합니다.
      </p>

      <h2 className={H}>2. 상품 이미지와 구성</h2>
      <p className={P}>
        홈페이지의 상품 사진은 이해를 돕기 위한 연출 이미지이며, 생화·식물의 특성상 계절·수급 상황에 따라 꽃의
        종류, 색감, 크기가 비슷한 톤으로 대체될 수 있습니다. 색상·구성·카드·리본 문구 등은 주문 시 상담으로
        정해 주세요.
      </p>

      <h2 className={H}>3. 문의 게시판 이용 규칙</h2>
      <ul className={`${P} list-disc space-y-1 pl-5`}>
        <li>모든 글은 작성자가 정한 숫자 4자리 비밀번호로 보호되는 비밀글입니다.</li>
        <li>욕설, 광고·스팸, 타인의 개인정보 게시, 허위 내용 등은 사전 안내 없이 삭제할 수 있습니다.</li>
        <li>비밀번호를 분실하면 글을 확인할 수 없으니 전화로 문의해 주세요.</li>
      </ul>

      <h2 id="refund" className={H}>
        4. 교환·환불(청약철회) 안내
      </h2>
      <ul className={`${P} list-disc space-y-2 pl-5`}>
        <li>
          <b className="text-ink">상품 하자·오배송·표시와 현저히 다른 경우</b>: 수령 후 3일 이내(꽃의 시듦 등
          신선도 문제는 수령 당일)에 사진과 함께 연락해 주시면 교환 또는 환불해 드립니다. 이 경우 배송비는 매장이
          부담합니다.
        </li>
        <li>
          <b className="text-ink">단순 변심</b>: 제작에 들어가기 전에는 전액 환불됩니다.
          주문 제작 상품(꽃다발·꽃바구니·화환 등)은 제작이 시작되면 재판매가 어려워 「전자상거래 등에서의
          소비자보호에 관한 법률」 제17조 제2항에 따라 청약철회가 제한될 수 있습니다.
        </li>
        <li>
          <b className="text-ink">화분·식물 등 재판매가 가능한 상품</b>: 수령 후 7일 이내 상태가 변하지 않은
          경우 청약철회가 가능하며, 반품 배송비는 고객 부담입니다.
        </li>
        <li>행사 일정(결혼식·개업·장례 등) 당일 변경·취소는 제작·배송이 이미 진행되어 환불이 어려울 수 있습니다.</li>
        <li>
          환불은 결제하신 방법으로 확인 후 영업일 기준 3일 이내에 진행합니다. 문의: {" "}
          <a href={telHref(s.phone)} className="underline">
            {s.phone}
          </a>
        </li>
      </ul>

      <h2 className={H}>5. 책임의 한계</h2>
      <p className={P}>
        천재지변, 교통 상황, 수령인 부재 등 매장이 통제할 수 없는 사유로 인한 배송 지연은 책임을 지지 않습니다.
        다만 매장 과실이 있는 경우 위 교환·환불 기준에 따라 처리합니다.
      </p>

      <h2 className={H}>6. 시행일</h2>
      <p className={P}>이 약관은 2026년 12월 14일부터 시행합니다.</p>
    </div>
  );
}
