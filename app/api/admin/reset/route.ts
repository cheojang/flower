import { NextResponse } from "next/server";
import { consumeResetToken, MIN_PASSWORD_LENGTH, setStoredPassword } from "@/lib/admin-auth";
import { clientKey, lockedMinutes, recordFailure } from "@/lib/login-throttle";

export async function POST(req: Request) {
  const key = clientKey(req);
  if ((await lockedMinutes(key)) > 0) {
    return NextResponse.json({ error: "잠시 후 다시 해주세요." }, { status: 429 });
  }
  const { token, password } = await req.json().catch(() => ({}));
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH || password.length > 100) {
    return NextResponse.json(
      { error: `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상으로 정해주세요.` },
      { status: 400 }
    );
  }
  if (!(await consumeResetToken(token))) {
    await recordFailure(key);
    return NextResponse.json(
      { error: "링크가 만료됐거나 올바르지 않아요. 로그인 화면에서 다시 요청해 주세요." },
      { status: 400 }
    );
  }
  await setStoredPassword(password);
  return NextResponse.json({ ok: true });
}
