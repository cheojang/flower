import { NextResponse } from "next/server";
import {
  isAdminAuthenticated,
  MIN_PASSWORD_LENGTH,
  setStoredPassword,
  verifyPassword,
} from "@/lib/admin-auth";
import { clientKey, lockedMinutes, recordFailure, recordSuccess } from "@/lib/login-throttle";

// 로그인한 상태에서 비밀번호 변경 (현재 비밀번호 확인 필요)
export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "로그인이 만료됐어요." }, { status: 401 });
  }
  const key = clientKey(req);
  if ((await lockedMinutes(key)) > 0) {
    return NextResponse.json({ error: "잠시 후 다시 해주세요." }, { status: 429 });
  }
  const { current, next } = await req.json().catch(() => ({}));
  if (typeof next !== "string" || next.length < MIN_PASSWORD_LENGTH || next.length > 100) {
    return NextResponse.json(
      { error: `새 비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상으로 정해주세요.` },
      { status: 400 }
    );
  }
  if (!(await verifyPassword(current ?? ""))) {
    await recordFailure(key);
    return NextResponse.json({ error: "지금 쓰는 비밀번호가 맞지 않아요." }, { status: 403 });
  }
  await recordSuccess(key);
  await setStoredPassword(next);
  return NextResponse.json({ ok: true });
}
