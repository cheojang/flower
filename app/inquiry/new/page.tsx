import Link from "next/link";
import InquiryForm from "@/components/InquiryForm";

export const metadata = { title: "문의 남기기", alternates: { canonical: "/inquiry/new" } };

export default async function NewInquiryPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic: rawTopic } = await searchParams;
  const topic = typeof rawTopic === "string" ? rawTopic.slice(0, 80) : "";

  return (
    <div className="container-soft max-w-2xl py-10">
      <nav className="mb-6 text-sm text-ink-soft">
        <Link href="/inquiry" className="hover:text-ink">
          ← 문의 게시판
        </Link>
      </nav>
      <h1 className="font-serif text-3xl text-ink">문의 남기기</h1>
      <p className="mt-2 text-ink-soft">
        남겨주신 연락처로 전화드리거나, 이 게시판에 답변을 달아드려요.
      </p>
      <div className="mt-8">
        <InquiryForm topic={topic} />
      </div>
    </div>
  );
}
