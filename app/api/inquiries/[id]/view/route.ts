import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { LOCK_MINUTES, MAX_FAILED_TRIES, PIN_PATTERN, verifyPin } from "@/lib/inquiry";

// 작성자가 4자리 비밀번호로 자기 문의와 답변을 확인
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const pin = typeof body?.pin === "string" ? body.pin : "";
  if (!PIN_PATTERN.test(pin)) {
    return NextResponse.json({ error: "비밀번호 숫자 4자리를 넣어주세요." }, { status: 400 });
  }

  const q = await prisma.inquiry.findUnique({ where: { id: id } });
  if (!q) return NextResponse.json({ error: "글을 찾을 수 없어요." }, { status: 404 });

  if (q.lockedUntil && q.lockedUntil > new Date()) {
    return NextResponse.json(
      { error: `비밀번호를 여러 번 틀려서 ${LOCK_MINUTES}분 동안 잠겼어요. 잠시 후 다시 해주세요.` },
      { status: 429 }
    );
  }

  if (!verifyPin(pin, q.pinHash)) {
    const tries = q.failedTries + 1;
    const lock = tries >= MAX_FAILED_TRIES;
    await prisma.inquiry.update({
      where: { id: q.id },
      data: lock
        ? { failedTries: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) }
        : { failedTries: tries },
    });
    return NextResponse.json({ error: "비밀번호가 맞지 않아요." }, { status: 403 });
  }

  if (q.failedTries > 0 || q.lockedUntil) {
    await prisma.inquiry.update({
      where: { id: q.id },
      data: { failedTries: 0, lockedUntil: null },
    });
  }

  return NextResponse.json({
    topic: q.topic,
    title: q.title,
    content: q.content,
    answer: q.answer,
    answeredAt: q.answeredAt,
  });
}
