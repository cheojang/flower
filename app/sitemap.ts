import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { site } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url;

  // 고정 페이지
  const staticPaths = ["", "/shop", "/class", "/about", "/contact", "/subscription", "/inquiry", "/privacy", "/terms"];
  // 요청 시각이 아니라 마지막 배포 시각을 lastmod 로 사용 (검색엔진이 신뢰할 수 있는 값)
  const deployedAt = new Date(process.env.NEXT_PUBLIC_BUILD_TIME ?? Date.now());
  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${base}${p}`,
    lastModified: deployedAt,
    changeFrequency: "weekly",
    priority: p === "" ? 1 : 0.7,
  }));

  // 상품 상세 페이지 (DB 접근 실패해도 사이트맵은 반환)
  let productEntries: MetadataRoute.Sitemap = [];
  try {
    const products = await prisma.product.findMany({ where: { status: { not: "HIDDEN" } }, select: { id: true, createdAt: true } });
    productEntries = products.map((p) => ({
      url: `${base}/shop/${p.id}`,
      lastModified: p.createdAt,
      changeFrequency: "weekly",
      priority: 0.6,
    }));
  } catch {
    productEntries = [];
  }

  return [...staticEntries, ...productEntries];
}
