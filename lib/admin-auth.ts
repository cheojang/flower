import { cookies } from "next/headers";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/db";

/**
 * 관리자 인증 (소셜 로그인과 분리된 간단한 비밀번호 방식)
 * - ADMIN_PASSWORD 와 일치하면 만료시각이 포함된 서명 쿠키를 발급합니다.
 * - 보안: 운영(NODE_ENV=production)에서는 NEXTAUTH_SECRET 이 반드시 필요하고,
 *   비밀번호는 ADMIN_PASSWORD(환경변수) 또는 관리자 화면에서 바꾼 값(DB)이 있어야 합니다.
 *   미설정 시 로그인·인증이 모두 거부됩니다(fail-closed).
 */

const COOKIE_NAME = "onsil_admin";
const isProd = process.env.NODE_ENV === "production";

// 운영에서는 환경변수 필수. 로컬(dev)에서만 기본값을 허용해 개발 편의를 제공합니다.
const SECRET = process.env.NEXTAUTH_SECRET || (isProd ? "" : "onsil-dev-secret-change-me");
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || (isProd ? "" : "onsil1234");
const MAX_AGE = 60 * 60 * 24 * 7; // 7일(초)

function sign(value: string): string {
  return createHmac("sha256", SECRET).update(value).digest("hex");
}

/** 길이 노출 없는 상수시간 비교 */
function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

const PW_KEY = "adminPasswordHash";
const RESET_KEY = "adminResetToken";
export const MIN_PASSWORD_LENGTH = 8;

function hashSecret(value: string): string {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(value, salt, 32).toString("hex")}`;
}

function verifySecret(value: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  return safeEqual(scryptSync(value, salt, 32).toString("hex"), hash);
}

/**
 * 비밀번호 검증.
 * - '비밀번호 변경/재설정'으로 저장한 값(DB)이 있으면 그 값을 사용합니다.
 * - 없으면 환경변수 ADMIN_PASSWORD 를 사용합니다. (운영에서 미설정이면 로그인 불가)
 * - 환경변수 ADMIN_FORCE_ENV_PASSWORD=1 이면 DB 값 대신 환경변수를 사용합니다(복구용).
 */
export async function verifyPassword(password: string): Promise<boolean> {
  if (typeof password !== "string" || password.length === 0 || password.length > 200) return false;
  if (process.env.ADMIN_FORCE_ENV_PASSWORD !== "1") {
    const row = await prisma.siteSetting.findUnique({ where: { key: PW_KEY } });
    if (row) return verifySecret(password, row.value);
  }
  if (!ADMIN_PASSWORD) return false; // 운영에서 ADMIN_PASSWORD 미설정 → 로그인 불가
  return safeEqual(password, ADMIN_PASSWORD);
}

export async function setStoredPassword(newPassword: string): Promise<void> {
  const value = hashSecret(newPassword);
  await prisma.siteSetting.upsert({
    where: { key: PW_KEY },
    update: { value },
    create: { key: PW_KEY, value },
  });
}

/** 메일로 보낼 1회용 재설정 토큰 발급 (30분 유효, 해시만 저장) */
export async function createResetToken(): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const value = `${createHash("sha256").update(token).digest("hex")}:${Date.now() + 30 * 60_000}`;
  await prisma.siteSetting.upsert({
    where: { key: RESET_KEY },
    update: { value },
    create: { key: RESET_KEY, value },
  });
  return token;
}

/** 토큰이 맞고 만료 전이면 true (한 번 쓰면 폐기) */
export async function consumeResetToken(token: string): Promise<boolean> {
  const row = await prisma.siteSetting.findUnique({ where: { key: RESET_KEY } });
  if (!row || typeof token !== "string" || token.length > 200) return false;
  const [hash, exp] = row.value.split(":");
  const ok =
    safeEqual(createHash("sha256").update(token).digest("hex"), hash ?? "") &&
    Date.now() < Number(exp);
  if (ok) await prisma.siteSetting.delete({ where: { key: RESET_KEY } });
  return ok;
}

export async function lastResetRequestWithinMs(ms: number): Promise<boolean> {
  const row = await prisma.siteSetting.findUnique({ where: { key: RESET_KEY } });
  if (!row) return false;
  const exp = Number(row.value.split(":")[1]);
  return exp - 30 * 60_000 > Date.now() - ms; // 발급 시각 = 만료 - 30분
}

/** 로그인 쿠키 발급 (만료시각 포함 서명) */
export async function setAdminCookie() {
  if (!SECRET) throw new Error("NEXTAUTH_SECRET 가 설정되지 않았습니다.");
  const exp = Date.now() + MAX_AGE * 1000;
  const payload = `admin.${exp}`;
  const token = `${payload}.${sign(payload)}`;
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearAdminCookie() {
  (await cookies()).delete(COOKIE_NAME);
}

/** 현재 요청이 관리자 인증 상태인지 확인 (서명 + 만료 검증) */
export async function isAdminAuthenticated(): Promise<boolean> {
  if (!SECRET) return false; // 시크릿 미설정 → 항상 거부(fail-closed)
  const raw = (await cookies()).get(COOKIE_NAME)?.value;
  if (!raw) return false;

  const parts = raw.split(".");
  if (parts.length !== 3) return false;
  const [sub, expStr, sig] = parts;
  const payload = `${sub}.${expStr}`;

  if (!safeEqual(sig, sign(payload))) return false; // 서명 위조 방지
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false; // 만료 검증
  return sub === "admin";
}
