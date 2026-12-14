import Link from "next/link";
import Image from "next/image";
import { imageOpts } from "@/lib/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { site, formatPrice, ORDER_ENABLED } from "@/lib/config";
import { getSettings, telHref } from "@/lib/settings";
import { VISIBLE } from "@/lib/product";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: { select: { name: true } } },
  });
  if (!product || product.status === "HIDDEN") return { title: "상품을 찾을 수 없어요" };

  const desc = product.description
    ? product.description.slice(0, 120)
    : `${product.category.name} · ${formatPrice(product.price)} — 양재 화훼센타 직영 ${site.name}`;

  return {
    title: `${product.name} | ${product.category.name}`,
    description: desc,
    alternates: { canonical: `/shop/${product.id}` },
    openGraph: {
      title: `${product.name} · ${site.name}`,
      description: desc,
      url: `/shop/${product.id}`,
      siteName: `${site.name} ${site.nameEn}`,
      locale: "ko_KR",
      images: [{ url: product.imageUrl || "/og-default.jpg" }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} · ${site.name}`,
      description: desc,
      images: [product.imageUrl || "/og-default.jpg"],
    },
  };
}

export default async function ProductDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const settings = await getSettings();
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!product || product.status === "HIDDEN") notFound();

  const related = await prisma.product.findMany({
    where: { categoryId: product.categoryId, id: { not: product.id }, ...VISIBLE },
    include: { category: { select: { name: true } } },
    take: 4,
    orderBy: { order: "asc" },
  });

  return (
    <div className="container-soft py-10">
      <nav className="mb-6 text-sm text-ink-soft">
        <Link href="/shop" className="hover:text-ink">
          상품
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-ink">
          {product.category.name}
        </Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-4xl bg-rose-light/40 shadow-soft">
          {product.imageUrl && (
            <Image
              src={product.imageUrl}
              {...imageOpts(product.imageUrl)}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          )}
          {product.badge && (
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-rose-deep shadow-soft">
              {product.badge}
            </span>
          )}
        </div>

        <div className="flex flex-col">
          <p className="text-sm text-ink-soft">{product.category.name}</p>
          <h1 className="mt-2 font-serif text-3xl text-ink">{product.name}</h1>
          <p className="mt-4 font-serif text-2xl text-rose-deep">
            {formatPrice(product.price)}
          </p>
          {product.status === "SOLD_OUT" && (
            <p className="mt-4 rounded-2xl bg-rose-light/70 p-4 text-base font-medium text-ink">
              현재 품절이에요. 다시 들어오는 날은 전화나 문의로 알려드려요.
            </p>
          )}
          <p className="mt-6 whitespace-pre-line leading-relaxed text-ink-soft">
            {product.description}
          </p>

          <div className="mt-8 rounded-3xl bg-sage-light/60 p-5 text-sm leading-relaxed text-ink-soft">
            <p>· 꽃은 시즌·수급 상황에 따라 비슷한 톤으로 대체될 수 있어요.</p>
            <p>· 색상/사이즈 변경, 카드 문구는 상담으로 요청해 주세요.</p>
          </div>

          {/* 주문/상담 CTA */}
          <div className="mt-6 flex flex-col gap-3">
            {ORDER_ENABLED ? (
              <Link
                href={`/order/${product.id}`}
                className="btn-primary w-full py-4 text-base"
              >
                바로 주문하기
              </Link>
            ) : (
              <a href={telHref(settings.phone)} className="btn-primary w-full py-4 text-base">
                📞 {product.status === "SOLD_OUT" ? "전화로 문의하기" : "전화로 주문하기"} {settings.phone}
              </a>
            )}
            <Link
              href={`/inquiry/new?topic=${encodeURIComponent(product.name)}`}
              className="btn-ghost w-full py-4 text-base"
            >
              ✏️ 이 상품 문의 남기기
            </Link>
          </div>
          {ORDER_ENABLED && (
            <a
              href={telHref(settings.phone)}
              className="mt-3 text-center text-sm text-ink-soft hover:text-ink"
            >
              전화 주문 {settings.phone}
            </a>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="section-title mb-6">함께 보면 좋은 꽃</h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
