import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }
  const { name, order } = await req.json();
  const category = await prisma.category.update({
    where: { id: id },
    data: {
      ...(name !== undefined && { name }),
      ...(order !== undefined && { order: Number(order) }),
    },
  });
  return NextResponse.json(category);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }
  // 카테고리 삭제 시 소속 상품도 함께 삭제됩니다 (schema onDelete: Cascade)
  await prisma.category.delete({ where: { id: id } });
  return NextResponse.json({ ok: true });
}
