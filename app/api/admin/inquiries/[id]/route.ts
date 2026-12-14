import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const answer = typeof body?.answer === "string" ? body.answer.trim().slice(0, 2000) : "";

  const updated = await prisma.inquiry.update({
    where: { id: id },
    data: { answer, answeredAt: answer ? new Date() : null },
    select: { id: true, answer: true, answeredAt: true },
  });
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }
  await prisma.inquiry.delete({ where: { id: id } });
  return NextResponse.json({ ok: true });
}
