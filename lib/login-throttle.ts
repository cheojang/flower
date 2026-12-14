import { prisma } from "@/lib/db";

const IP_MAX = 5; // 한 주소에서 연속 5회 실패 → 잠금
const GLOBAL_MAX = 30; // 여러 주소를 돌려 쓰는 공격 대비(전체 합산)
const WINDOW_MS = 15 * 60_000;
const LOCK_MS = 15 * 60_000;

export function clientKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return `ip:${fwd || req.headers.get("x-real-ip") || "unknown"}`;
}

/** 잠겨 있으면 남은 분(올림)을, 아니면 0을 돌려줍니다. */
export async function lockedMinutes(key: string): Promise<number> {
  const rows = await prisma.loginAttempt.findMany({ where: { key: { in: [key, "global"] } } });
  const now = Date.now();
  let ms = 0;
  for (const r of rows) {
    if (r.lockedUntil && r.lockedUntil.getTime() > now) {
      ms = Math.max(ms, r.lockedUntil.getTime() - now);
    }
  }
  return ms > 0 ? Math.ceil(ms / 60_000) : 0;
}

async function bump(key: string, max: number) {
  const row = await prisma.loginAttempt.findUnique({ where: { key } });
  const stale = !row || Date.now() - row.updatedAt.getTime() > WINDOW_MS;
  const failures = (stale ? 0 : row.failures) + 1;
  const lock = failures >= max;
  await prisma.loginAttempt.upsert({
    where: { key },
    update: { failures: lock ? 0 : failures, lockedUntil: lock ? new Date(Date.now() + LOCK_MS) : null },
    create: { key, failures: lock ? 0 : failures, lockedUntil: lock ? new Date(Date.now() + LOCK_MS) : null },
  });
}

export async function recordFailure(key: string) {
  await bump(key, IP_MAX);
  await bump("global", GLOBAL_MAX);
  await new Promise((r) => setTimeout(r, 700)); // 실패 응답 지연
}

export async function recordSuccess(key: string) {
  await prisma.loginAttempt.deleteMany({ where: { key } });
}
