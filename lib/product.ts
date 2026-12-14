export const PRODUCT_STATUSES = ["ACTIVE", "SOLD_OUT", "HIDDEN"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

/** 가격 검사. allowZero=true면 0원(초안)도 허용합니다. */
export function validPrice(value: unknown, allowZero: boolean): boolean {
  if (typeof value === "string" && value.trim() === "") return false;
  const n = Number(value);
  return Number.isInteger(n) && n <= 100_000_000 && (allowZero ? n >= 0 : n >= 1);
}

/** 손님 화면에 보여줄 상품 조건 (숨김 제외) */
export const VISIBLE = { status: { not: "HIDDEN" } } as const;
