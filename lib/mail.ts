// 사장님께 보내는 알림 메일 (Resend REST API). 환경변수가 없으면 조용히 건너뜁니다.
//  RESEND_API_KEY  : Resend 발급 키 (필수)
//  OWNER_EMAIL     : 알림 받을 사장님 메일 (없으면 '매장 정보'의 이메일 사용)
//  MAIL_FROM       : 보내는 주소 (기본값 onboarding@resend.dev — Resend 가입 메일로만 전달됨)
import { getSettings } from "@/lib/settings";

export async function ownerEmail(): Promise<string> {
  return process.env.OWNER_EMAIL || (await getSettings()).bizEmail || "";
}

export function mailConfigured(): boolean {
  return !!process.env.RESEND_API_KEY;
}

export async function sendOwnerMail(subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = await ownerEmail();
  if (!key || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || "LANTLE <onboarding@resend.dev>",
        to: [to],
        subject,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("mail failed", res.status);
    return res.ok;
  } catch (e) {
    console.error("mail error", e);
    return false;
  }
}
