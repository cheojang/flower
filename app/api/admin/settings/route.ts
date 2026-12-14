import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSettings, PRICE_KEYS, SETTING_KEYS, type SettingKey } from "@/lib/settings";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "로그인이 만료됐어요." }, { status: 401 });
  }
  return NextResponse.json(await getSettings());
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "로그인이 만료됐어요." }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "잘못된 요청이에요." }, { status: 400 });
  }

  const updates: { key: SettingKey; value: string }[] = [];
  for (const key of SETTING_KEYS) {
    if (!(key in body)) continue;
    const raw = typeof body[key] === "string" ? body[key].trim() : String(body[key] ?? "").trim();
    if (raw.length > 300) {
      return NextResponse.json({ error: "글이 너무 길어요." }, { status: 400 });
    }
    if (PRICE_KEYS.includes(key)) {
      const n = Number(raw.replace(/,/g, ""));
      if (!Number.isInteger(n) || n < 0 || n > 10_000_000) {
        return NextResponse.json({ error: "가격은 0 이상의 숫자로 적어주세요." }, { status: 400 });
      }
      updates.push({ key, value: String(n) });
    } else if (key === "phone" && !/^[\d\s()+-]{7,20}$/.test(raw)) {
      return NextResponse.json({ error: "전화번호를 숫자로 정확히 적어주세요." }, { status: 400 });
    } else if (key === "bizEmail" && raw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
      return NextResponse.json({ error: "이메일 주소를 확인해 주세요." }, { status: 400 });
    } else {
      updates.push({ key, value: raw });
    }
  }

  await prisma.$transaction(
    updates.map((u) =>
      prisma.siteSetting.upsert({
        where: { key: u.key },
        update: { value: u.value },
        create: u,
      })
    )
  );
  return NextResponse.json({ ok: true });
}
