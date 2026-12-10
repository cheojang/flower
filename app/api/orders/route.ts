import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/auth";
import { ORDER_ENABLED } from "@/lib/config";

/** 주문번호 생성: L + YYMMDD + - + 당일 순번 3자리 (예: L250612-003) */
async function generateOrderNo(): Promise<string> {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const prefix = `L${yy}${mm}${dd}`;

  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayCount = await prisma.order.count({
    where: { createdAt: { gte: startOfDay } },
  });
  return `${prefix}-${String(todayCount + 1).padStart(3, "0")}`;
}

export async function POST(req: Request) {
  if (!ORDER_ENABLED) {
    return NextResponse.json(
      { error: "지금은 온라인 주문을 받지 않아요. 전화로 주문해 주세요." },
      { status: 403 }
    );
  }
  const body = await req.json();
  const {
    productId,
    quantity,
    customerName,
    phone,
    receiveType,
    desiredAt,
    address,
    cardMessage,
    request: requestNote,
  } = body;

  // 검증
  if (!productId || !customerName?.trim() || !phone?.trim() || !desiredAt) {
    return NextResponse.json(
      { error: "상품, 이름, 연락처, 희망 일시는 필수입니다." },
      { status: 400 }
    );
  }
  if (receiveType !== "pickup" && receiveType !== "delivery") {
    return NextResponse.json({ error: "수령 방법을 선택해 주세요." }, { status: 400 });
  }
  if (receiveType === "delivery" && !address?.trim()) {
    return NextResponse.json({ error: "배송 주소를 입력해 주세요." }, { status: 400 });
  }
  const qty = Math.max(1, Math.min(99, Number(quantity) || 1));
  const when = new Date(desiredAt);
  if (Number.isNaN(when.getTime())) {
    return NextResponse.json({ error: "희망 일시가 올바르지 않습니다." }, { status: 400 });
  }

  // 허니팟(봇 차단): 화면에 없는 숨김 필드가 채워져 있으면 봇으로 간주
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return NextResponse.json({ orderNo: "L000000-000" }, { status: 201 }); // 조용히 무시
  }

  // 간단한 스팸 방지: 같은 연락처로 최근 60초 내 3건 이상이면 차단
  const recent = await prisma.order.count({
    where: { phone: phone.trim(), createdAt: { gte: new Date(Date.now() - 60_000) } },
  });
  if (recent >= 3) {
    return NextResponse.json(
      { error: "잠시 후 다시 시도해 주세요. (짧은 시간에 너무 많은 주문)" },
      { status: 429 }
    );
  }

  // 가격은 클라이언트 값을 믿지 않고 DB에서 스냅샷
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return NextResponse.json({ error: "상품을 찾을 수 없습니다." }, { status: 404 });
  }

  // 로그인 상태면 회원 연결 (비로그인 주문도 허용)
  const session = await auth().catch(() => null);
  const userId = (session?.user as { id?: string } | undefined)?.id ?? null;

  // 주문번호 충돌(동시 주문) 시 최대 3회 재시도
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const order = await prisma.order.create({
        data: {
          orderNo: await generateOrderNo(),
          productName: product.name,
          price: product.price,
          quantity: qty,
          customerName: customerName.trim(),
          phone: phone.trim(),
          receiveType,
          desiredAt: when,
          address: address?.trim() ?? "",
          cardMessage: cardMessage?.trim() ?? "",
          request: requestNote?.trim() ?? "",
          userId,
        },
      });
      return NextResponse.json(
        { orderNo: order.orderNo, token: order.accessToken },
        { status: 201 }
      );
    } catch (e: unknown) {
      const isUniqueConflict =
        typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002";
      if (!isUniqueConflict || attempt === 2) throw e;
    }
  }
  return NextResponse.json({ error: "주문 처리에 실패했어요. 다시 시도해 주세요." }, { status: 500 });
}
