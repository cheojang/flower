import { NextResponse } from "next/server";
import { verifyPassword, setAdminCookie, clearAdminCookie } from "@/lib/admin-auth";
import { clientKey, lockedMinutes, recordFailure, recordSuccess } from "@/lib/login-throttle";

export async function POST(req: Request) {
  const key = clientKey(req);
  const locked = await lockedMinutes(key);
  if (locked > 0) {
    return NextResponse.json(
      { error: `비밀번호를 여러 번 틀려서 잠겼어요. ${locked}분 뒤에 다시 해주세요.` },
      { status: 429 }
    );
  }

  const { password } = await req.json().catch(() => ({ password: "" }));
  if (!(await verifyPassword(password ?? ""))) {
    await recordFailure(key);
    return NextResponse.json({ error: "비밀번호가 올바르지 않습니다." }, { status: 401 });
  }
  await recordSuccess(key);
  await setAdminCookie();
  return NextResponse.json({ ok: true });
}

// 로그아웃
export async function DELETE() {
  await clearAdminCookie();
  return NextResponse.json({ ok: true });
}
