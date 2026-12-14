import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { VISIBLE } from "@/lib/product";
import { usp } from "@/lib/config";
import ShopFilter from "@/components/ShopFilter";
import Reveal from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata = { title: "상품", alternates: { canonical: "/shop" } };

export default async function ShopPage() {
  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.product.findMany({
      where: VISIBLE,
      include: { category: { select: { name: true, slug: true } } },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  const tabs = [{ slug: "all", name: "전체" }, ...categories];

  const productData = products.map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    imageUrl: p.imageUrl,
    badge: p.badge,
    status: p.status,
    category: p.category ? { name: p.category.name } : null,
    categorySlug: p.category?.slug ?? "",
  }));

  return (
    <div className="container-soft py-12">
      <Reveal className="text-center">
        <p className="label-chip">Shop</p>
        <h1 className="section-title mt-3">란뜰의 꽃</h1>
        <p className="mt-2 text-sm text-ink-soft">
          마음을 전하고 싶은 순간, 어울리는 꽃을 골라보세요
        </p>
        <p className="mt-3 inline-block rounded-full bg-sage-light px-4 py-1.5 text-xs font-medium text-sage-deep">
          🌿 {usp.headline}
        </p>
      </Reveal>

      <Suspense fallback={null}>
        <ShopFilter tabs={tabs} products={productData} />
      </Suspense>

      <p className="mt-12 text-center text-base text-ink-soft">
        매주 새 꽃을 받아보고 싶으신가요?{" "}
        <Link href="/subscription" className="font-medium text-rose-deep underline">
          정기구독 보기
        </Link>
      </p>
    </div>
  );
}
