import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { PRODUCT_STATUSES, validPrice } from "@/lib/product";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "로그인이 만료됐어요." }, { status: 401 });
  }
  const products = await prisma.product.findMany({
    include: { category: { select: { name: true } } },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json(products);
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "로그인이 만료됐어요." }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "잘못된 요청이에요." }, { status: 400 });
  }
  const { name, description, price, imageUrl, badge, isFeatured, order, categoryId } = body;
  // 새 상품은 기본 '숨김'으로 만들어, 완성하기 전에는 손님 화면에 나가지 않게 합니다.
  const status = body.status ?? "HIDDEN";

  if (typeof name !== "string" || !name.trim() || !categoryId || price == null) {
    return NextResponse.json({ error: "이름, 가격, 카테고리는 필수입니다." }, { status: 400 });
  }
  if (!PRODUCT_STATUSES.includes(status)) {
    return NextResponse.json({ error: "올바르지 않은 상태예요." }, { status: 400 });
  }
  if (!validPrice(price, status === "HIDDEN")) {
    return NextResponse.json({ error: "가격은 1원 이상 숫자로 적어주세요." }, { status: 400 });
  }

  // 순서(order)를 지정하지 않으면 전체 상품의 마지막 순번 다음으로 자동 부여
  let resolvedOrder = Number(order);
  if (!Number.isFinite(resolvedOrder) || resolvedOrder <= 0) {
    const last = await prisma.product.findFirst({
      orderBy: { order: "desc" },
      select: { order: true },
    });
    resolvedOrder = (last?.order ?? 0) + 1;
  }

  const product = await prisma.product.create({
    data: {
      name: name.trim(),
      description: description ?? "",
      price: Number(price),
      imageUrl: imageUrl ?? "",
      badge: badge || null,
      isFeatured: Boolean(isFeatured),
      status,
      order: resolvedOrder,
      categoryId,
    },
  });
  return NextResponse.json(product, { status: 201 });
}
