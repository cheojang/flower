import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import AdminNav from "@/components/admin/AdminNav";
import InquiryManager from "@/components/admin/InquiryManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "문의함" };

export default async function AdminInquiriesPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");

  return (
    <div className="container-soft py-10">
      <AdminNav />
      <h1 className="font-serif text-3xl text-ink">💬 손님 문의함</h1>
      <p className="mt-2 text-base text-ink-soft">
        전화로 답하셔도 되고, 아래 칸에 답변을 적어 저장하면 손님이 게시판에서 볼 수 있어요.
      </p>
      <div className="mt-8">
        <InquiryManager />
      </div>
    </div>
  );
}
