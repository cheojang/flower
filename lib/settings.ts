import { cache } from "react";
import { prisma } from "@/lib/db";
import { site } from "@/lib/config";

export type SettingKey =
  | "phone"
  | "address"
  | "hours"
  | "notice"
  | "deliveryNote"
  | "classOnedayPrice"
  | "subDailyPrice"
  | "subBasicPrice"
  | "subPremiumPrice"
  | "bizName"
  | "bizOwner"
  | "bizRegNo"
  | "bizSalesNo"
  | "bizEmail";

export type Settings = Record<SettingKey, string>;

export const SETTING_DEFAULTS: Settings = {
  phone: site.phone,
  address: site.address,
  hours: site.hours,
  notice: "",
  deliveryNote: "오후 2시 이전 주문 시 당일 수령 가능 (지역별 상이)",
  classOnedayPrice: "55000",
  subDailyPrice: "25000",
  subBasicPrice: "39000",
  subPremiumPrice: "69000",
  bizName: site.storeName,
  bizOwner: "",
  bizRegNo: "",
  bizSalesNo: "",
  bizEmail: "",
};

export const SETTING_KEYS = Object.keys(SETTING_DEFAULTS) as SettingKey[];
export const PRICE_KEYS: SettingKey[] = [
  "classOnedayPrice",
  "subDailyPrice",
  "subBasicPrice",
  "subPremiumPrice",
];

/** 저장된 값이 있으면 그 값을, 없으면 기본값을 사용합니다. DB 오류 시에도 기본값으로 사이트가 열립니다. */
export const getSettings = cache(async (): Promise<Settings> => {
  try {
    const rows = await prisma.siteSetting.findMany();
    const merged = { ...SETTING_DEFAULTS };
    for (const r of rows) {
      if ((SETTING_KEYS as string[]).includes(r.key)) merged[r.key as SettingKey] = r.value;
    }
    return merged;
  } catch {
    return { ...SETTING_DEFAULTS };
  }
});

export function priceOf(s: Settings, key: SettingKey): number {
  const n = Number(s[key]);
  return Number.isFinite(n) && n >= 0 ? n : Number(SETTING_DEFAULTS[key]);
}

/** 전화번호에서 tel: 링크용 숫자만 추출 */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
