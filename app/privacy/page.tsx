import { getSettings } from "@/lib/settings";

export const metadata = {
  title: "개인정보처리방침",
  alternates: { canonical: "/privacy" },
  description: "란뜰(난과뜨락)이 문의 응대를 위해 수집하는 개인정보와 그 처리 방법을 안내합니다.",
};
export const dynamic = "force-dynamic";

const H = "mt-10 font-serif text-xl text-ink";
const P = "mt-3 leading-relaxed text-ink-soft";

export default async function PrivacyPage() {
  const s = await getSettings();
  const officer = s.bizOwner || "대표자";

  return (
    <div className="container-soft max-w-3xl py-14">
      <h1 className="font-serif text-4xl text-ink">개인정보처리방침</h1>
      <p className={P}>
        {s.bizName}(이하 &lsquo;매장&rsquo;)은 「개인정보 보호법」에 따라 문의 게시판 이용자의 개인정보를
        안전하게 처리하기 위해 아래와 같이 방침을 정합니다.
      </p>

      <h2 className={H}>1. 수집하는 개인정보 항목과 방법</h2>
      <ul className={`${P} list-disc space-y-1 pl-5`}>
        <li>
          <b className="text-ink">필수 항목</b>: 성함, 연락처(전화번호), 문의 제목·내용, 글 비밀번호(숫자 4자리)
        </li>
        <li>수집 방법: 문의 게시판 작성 화면에서 이용자가 직접 입력</li>
        <li>
          글 비밀번호는 복호화할 수 없는 방식(단방향 암호화)으로만 저장하며 매장도 확인할 수 없습니다.
        </li>
        <li>
          서비스 이용 과정에서 접속 기록(IP 주소 등)이 호스팅 서비스에 자동으로 남을 수 있습니다.
        </li>
      </ul>

      <h2 className={H}>2. 수집·이용 목적</h2>
      <ul className={`${P} list-disc space-y-1 pl-5`}>
        <li>문의 내용 확인과 답변, 상담을 위한 연락(전화)</li>
        <li>문의 이력 관리, 민원·분쟁 처리</li>
      </ul>

      <h2 className={H}>3. 보유·이용 기간</h2>
      <p className={P}>
        문의 접수일로부터 <b className="text-ink">3년</b>간 보관한 뒤 지체 없이 파기합니다(「전자상거래 등에서의
        소비자보호에 관한 법률」의 소비자 불만·분쟁 처리 기록 보존 기간). 이용자가 삭제를 요청하면 법령에서
        보존을 요구하는 경우를 제외하고 지체 없이 삭제합니다.
      </p>

      <h2 className={H}>4. 제3자 제공</h2>
      <p className={P}>매장은 이용자의 개인정보를 제3자에게 제공하지 않습니다. 단, 법령에 근거한 수사기관의 요청이 있는 경우는 예외입니다.</p>

      <h2 className={H}>5. 처리 위탁 및 국외 이전</h2>
      <p className={P}>
        안정적인 서비스 운영을 위해 아래 클라우드 서비스에 개인정보 처리를 위탁합니다. 이들 서비스는 해외
        (미국 등)에 서버를 둘 수 있으며, 이용자가 문의를 등록하는 시점에 네트워크를 통해 전송되어 3년의 보유
        기간 동안 보관됩니다.
      </p>
      <ul className={`${P} list-disc space-y-1 pl-5`}>
        <li>웹 호스팅: Vercel Inc.</li>
        <li>데이터베이스 보관: 클라우드 데이터베이스 서비스(Neon 또는 Supabase)</li>
        <li>신규 문의 알림 메일 발송(매장 운영자에게만 발송): 이메일 발송 서비스(Resend)</li>
      </ul>

      <h2 className={H}>6. 파기 절차와 방법</h2>
      <p className={P}>보유 기간이 지났거나 처리 목적이 달성된 개인정보는 데이터베이스에서 복구할 수 없는 방법으로 삭제합니다.</p>

      <h2 className={H}>7. 이용자의 권리</h2>
      <p className={P}>
        이용자는 언제든지 자신의 개인정보에 대한 열람·정정·삭제·처리정지를 요구할 수 있습니다. 아래 보호책임자에게
        전화 또는 이메일로 요청해 주세요. 자신이 쓴 문의는 글 비밀번호로 직접 확인하실 수 있습니다.
      </p>

      <h2 className={H}>8. 동의를 거부할 권리와 불이익</h2>
      <p className={P}>
        개인정보 수집·이용에 동의하지 않을 수 있습니다. 다만 동의하지 않으면 문의 게시판을 이용할 수
        없으며, 이 경우 전화({s.phone})로 문의하실 수 있습니다.
      </p>

      <h2 className={H}>9. 안전성 확보 조치</h2>
      <ul className={`${P} list-disc space-y-1 pl-5`}>
        <li>글 비밀번호 단방향 암호화 저장, 비밀번호 5회 오류 시 일시 잠금</li>
        <li>관리자 로그인 보호(시도 횟수 제한)와 접근 권한 최소화 — 문의 내용과 연락처는 매장 운영자만 열람</li>
        <li>HTTPS 암호화 통신</li>
      </ul>

      <h2 className={H}>10. 개인정보 보호책임자</h2>
      <ul className={`${P} list-disc space-y-1 pl-5`}>
        <li>성명: {officer}</li>
        <li>연락처: {s.phone}</li>
        {s.bizEmail && <li>이메일: {s.bizEmail}</li>}
      </ul>
      <p className={P}>
        개인정보 침해에 대한 신고나 상담은 개인정보침해신고센터(privacy.kisa.or.kr, 국번없이 118),
        개인정보분쟁조정위원회(kopico.go.kr, 1833-6972)에 문의하실 수 있습니다.
      </p>

      <h2 className={H}>11. 시행일</h2>
      <p className={P}>이 방침은 2026년 12월 14일부터 시행하며, 내용이 바뀌면 이 페이지에 공지합니다.</p>
    </div>
  );
}
