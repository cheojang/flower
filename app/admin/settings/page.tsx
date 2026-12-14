import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSettings } from "@/lib/settings";
import AdminNav from "@/components/admin/AdminNav";
import SettingsForm from "@/components/admin/SettingsForm";
import { mailConfigured, ownerEmail } from "@/lib/mail";

export const dynamic = "force-dynamic";
export const metadata = { title: "매장 정보" };

export default async function AdminSettingsPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const settings = await getSettings();
  const mailTo = await ownerEmail();
  const mailOn = mailConfigured() && !!mailTo;

  return (
    <div className="container-soft max-w-3xl py-10">
      <AdminNav />
      <h1 className="font-serif text-3xl text-ink">🏪 매장 정보</h1>
      <p className="mt-2 text-base text-ink-soft">
        전화번호·영업시간·휴무 공지·가격을 여기서 바꾸면 홈페이지에 바로 반영돼요.
      </p>
      <div className="mt-8">
        <SettingsForm initial={settings} />
      </div>

      <section className="mt-10 rounded-3xl border border-rose-light bg-white/70 p-5 sm:p-6">
        <h2 className="text-xl font-medium text-ink">📧 새 문의 메일 알림</h2>
        {mailOn ? (
          <p className="mt-3 text-lg text-ink">
            ✓ 켜져 있어요. 새 문의가 오면 <b>{mailTo}</b> 로 알려드려요. 비밀번호를 잊었을 때도 이 주소로 재설정 링크가
            가요.
          </p>
        ) : (
          <div className="mt-3 text-base leading-relaxed text-ink-soft">
            <p>
              지금은 꺼져 있어서, 새 문의가 와도 알림이 오지 않아요. 도와주시는 분(가족·관리자)께 아래 안내를
              보여주세요.
            </p>
            <ol className="mt-3 list-decimal space-y-1 pl-5">
              <li>resend.com 에서 무료 가입하고 API 키를 만들어요.</li>
              <li>
                Vercel → 프로젝트 → Settings → Environment Variables 에 <b>RESEND_API_KEY</b>(키)와{" "}
                <b>OWNER_EMAIL</b>(알림 받을 메일)을 넣어요.
              </li>
              <li>Deployments 에서 Redeploy 를 누르면 켜져요.</li>
            </ol>
            <p className="mt-3 text-sm">
              ※ 처음에는 Resend 에 가입한 메일 주소로만 보낼 수 있어요. 다른 메일로 받으려면 Resend 에서 도메인을
              등록해야 해요.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
