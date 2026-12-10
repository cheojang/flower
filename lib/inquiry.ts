import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

export const PIN_PATTERN = /^\d{4}$/;
export const MAX_FAILED_TRIES = 5;
export const LOCK_MINUTES = 15;

export function hashPin(pin: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(pin, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPin(pin: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const actual = scryptSync(pin, salt, 32);
  const expected = Buffer.from(hash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** 홍길동 → 홍** */
export function maskName(name: string): string {
  const chars = Array.from(name.trim());
  if (chars.length <= 1) return chars.join("") + "*";
  return chars[0] + "*".repeat(chars.length - 1);
}

/** 12.10 (한국 시간) */
export function formatShortDate(d: Date): string {
  const [m, day] = d
    .toLocaleDateString("en-US", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric" })
    .split("/");
  return `${m}.${day}`;
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}
