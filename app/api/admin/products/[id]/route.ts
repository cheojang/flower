import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteUnusedUpload } from "@/lib/uploads";
import { PRODUCT_STATUSES, validPrice } from "@/lib/product";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "로그인이 만료됐어요." }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "잘못된 요청이에요." }, { status: 400 });
  }
  const { name, description, price, imageUrl, badge, isFeatured, order, categoryId, status } = body;

  const before = await prisma.product.findUnique({
    where: { id },
    select: { imageUrl: true, price: true, status: true },
  });
  if (!before) return NextResponse.json({ error: "상품을 찾을 수 없어요." }, { status: 404 });

  if (status !== undefined && !PRODUCT_STATUSES.includes(status)) {
    return NextResponse.json({ error: "올바르지 않은 상태예요." }, { status: 400 });
  }
  if (name !== undefined && (typeof name !== "string" || !name.trim())) {
    return NextResponse.json({ error: "상품 이름을 적어주세요." }, { status: 400 });
  }
  if (price !== undefined && !validPrice(price, true)) {
    return NextResponse.json({ error: "가격은 숫자로 적어주세요." }, { status: 400 });
  }
  // 손님에게 보이는 상태(판매중·품절)에서는 1원 이상이어야 함. 숨김(초안)일 때만 0원 허용.
  const nextStatus = status ?? before.status;
  const nextPrice = price !== undefined ? Number(price) : before.price;
  if (nextStatus !== "HIDDEN" && !validPrice(nextPrice, false)) {
    return NextResponse.json(
      { error: "가격은 1원 이상이어야 해요. 가격을 적은 뒤 '판매중'으로 바꿔주세요." },
      { status: 400 }
    );
  }

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...(name !== undefined && { name: name.trim() }),
      ...(description !== undefined && { description }),
      ...(price !== undefined && { price: Number(price) }),
      ...(imageUrl !== undefined && { imageUrl }),
      ...(badge !== undefined && { badge: badge || null }),
      ...(isFeatured !== undefined && { isFeatured: Boolean(isFeatured) }),
      ...(order !== undefined && { order: Number(order) }),
      ...(categoryId !== undefined && { categoryId }),
      ...(status !== undefined && { status }),
    },
  });
  if (imageUrl !== undefined && imageUrl !== before.imageUrl) {
    await deleteUnusedUpload(before.imageUrl);
  }
  return NextResponse.json(product);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "로그인이 만료됐어요." }, { status: 401 });
  }
  const p = await prisma.product.findUnique({ where: { id }, select: { imageUrl: true } });
  await prisma.product.delete({ where: { id } });
  await deleteUnusedUpload(p?.imageUrl);
  return NextResponse.json({ ok: true });
}
