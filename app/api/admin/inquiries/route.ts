import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const PAGE = 30;

// ?filter=waiting|all  &cursor=<마지막 글 id>  → { items, nextCursor, waitingCount, totalCount }
export async function GET(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "로그인이 만료됐어요." }, { status: 401 });
  }
  const url = new URL(req.url);
  const waitingOnly = url.searchParams.get("filter") !== "all";
  const cursor = url.searchParams.get("cursor");

  const where = waitingOnly ? { answeredAt: null } : {};
  const rows = await prisma.inquiry.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: PAGE + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    select: {
      id: true,
      name: true,
      phone: true,
      topic: true,
      title: true,
      content: true,
      answer: true,
      answeredAt: true,
      createdAt: true,
    },
  });
  const hasMore = rows.length > PAGE;
  const items = hasMore ? rows.slice(0, PAGE) : rows;

  const [waitingCount, totalCount] = await Promise.all([
    prisma.inquiry.count({ where: { answeredAt: null } }),
    prisma.inquiry.count(),
  ]);
  return NextResponse.json({
    items,
    nextCursor: hasMore ? items[items.length - 1].id : null,
    waitingCount,
    totalCount,
  });
}
