import { NextResponse } from "next/server";
import { createResetToken, lastResetRequestWithinMs } from "@/lib/admin-auth";
import { mailConfigured, ownerEmail, sendOwnerMail } from "@/lib/mail";
import { clientKey, lockedMinutes, recordFailure } from "@/lib/login-throttle";
import { site } from "@/lib/config";

// 비밀번호를 잊었을 때: 사장님 메일로 30분짜리 재설정 링크를 보냅니다.
export async function POST(req: Request) {
  const key = clientKey(req);
  if ((await lockedMinutes(key)) > 0) {
    return NextResponse.json({ error: "잠시 후 다시 해주세요." }, { status: 429 });
  }
  if (!mailConfigured() || !(await ownerEmail())) {
    return NextResponse.json(
      {
        error:
          "아직 메일 설정이 안 되어 있어요. 사이트를 만들어 준 분께 비밀번호 초기화를 요청해 주세요.",
      },
      { status: 400 }
    );
  }
  if (await lastResetRequestWithinMs(5 * 60_000)) {
    return NextResponse.json({ ok: true }); // 5분 안의 중복 요청은 조용히 무시
  }
  await recordFailure(key); // 남용 방지: 요청도 시도 횟수에 포함
  const token = await createResetToken();
  const link = `${site.url}/admin/reset?token=${token}`;
  await sendOwnerMail(
    "[란뜰] 관리자 비밀번호 재설정 링크",
    `비밀번호를 다시 정하려면 30분 안에 아래 링크를 눌러주세요.\n\n${link}\n\n본인이 요청하지 않았다면 이 메일을 무시하셔도 됩니다.`
  );
  return NextResponse.json({ ok: true });
}
