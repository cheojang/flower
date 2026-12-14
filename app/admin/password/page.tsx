import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import AdminNav from "@/components/admin/AdminNav";
import PasswordForm from "@/components/admin/PasswordForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "비밀번호 변경" };

export default async function AdminPasswordPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  return (
    <div className="container-soft max-w-xl py-10">
      <AdminNav />
      <h1 className="font-serif text-3xl text-ink">🔑 비밀번호 바꾸기</h1>
      <p className="mt-2 text-base text-ink-soft">
        기억하기 쉬운 문장이나 숫자로 8자 이상 정해주세요. 휴대폰 메모에 적어두시면 좋아요.
      </p>
      <div className="mt-8">
        <PasswordForm />
      </div>
    </div>
  );
}
