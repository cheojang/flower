import { NextResponse, after } from "next/server";
import { prisma } from "@/lib/db";
import { hashPin, PIN_PATTERN } from "@/lib/inquiry";
import { sendOwnerMail } from "@/lib/mail";
import { site } from "@/lib/config";

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "잘못된 요청이에요." }, { status: 400 });
  }

  // 봇이 채우는 숨은 칸 — 채워져 있으면 저장하지 않고 성공처럼 응답
  if (str(body.company, 100)) {
    return NextResponse.json({ id: "ok" }, { status: 201 });
  }

  const name = str(body.name, 30);
  const phone = str(body.phone, 20).replace(/[^\d-]/g, "");
  const topic = str(body.topic, 80);
  const title = str(body.title, 80);
  const content = str(body.content, 2000);
  const pin = str(body.pin, 4);
  const consent = body.consent === true || body.consent === "true";

  if (!consent)
    return NextResponse.json(
      { error: "개인정보 수집·이용에 동의해 주셔야 문의를 남길 수 있어요." },
      { status: 400 }
    );
  if (!name) return NextResponse.json({ error: "성함을 적어주세요." }, { status: 400 });
  if (phone.replace(/-/g, "").length < 9)
    return NextResponse.json({ error: "연락처를 정확히 적어주세요." }, { status: 400 });
  if (!title) return NextResponse.json({ error: "제목을 적어주세요." }, { status: 400 });
  if (!content) return NextResponse.json({ error: "문의 내용을 적어주세요." }, { status: 400 });
  if (!PIN_PATTERN.test(pin))
    return NextResponse.json({ error: "비밀번호는 숫자 4자리로 정해주세요." }, { status: 400 });

  const recent = await prisma.inquiry.count({
    where: { phone, createdAt: { gte: new Date(Date.now() - 10 * 60_000) } },
  });
  if (recent >= 3) {
    return NextResponse.json(
      { error: "잠시 후 다시 남겨주세요. 급하시면 전화 주세요." },
      { status: 429 }
    );
  }

  const created = await prisma.inquiry.create({
    data: { name, phone, topic, title, content, pinHash: hashPin(pin), consentAt: new Date() },
    select: { id: true },
  });
  // 사장님께 새 문의 알림 메일 (연락처·내용은 담지 않고 관리자 화면 링크만)
  after(() =>
    sendOwnerMail(
      "[란뜰] 새 문의가 도착했어요",
      `${name}님이 문의를 남겼어요.\n제목: ${title}\n\n답변하기: ${site.url}/admin/inquiries`
    )
  );
  return NextResponse.json({ id: created.id }, { status: 201 });
}
