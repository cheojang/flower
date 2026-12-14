import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR, Gowun_Batang } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingConsult from "@/components/FloatingConsult";
import NavProgress from "@/components/NavProgress";
import { site } from "@/lib/config";
import { getSettings } from "@/lib/settings";

const sans = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-pretendard",
  display: "swap",
});

const serif = Gowun_Batang({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-gowun",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} ${site.nameEn} · 양재꽃시장 꽃집`,
    template: `%s · ${site.name}`,
  },
  description: `${site.description} 양재 화훼센타 안에서 매일 새벽 경매로 들어온 신선한 꽃을 직영가로. 꽃다발·꽃바구니·개업화환·플라워클래스, 매장 픽업과 배송. ${site.address}`,
  keywords: [
    "양재 꽃집",
    "양재꽃시장",
    "양재 화훼센타",
    "양재 꽃다발",
    "서초 꽃집",
    "서초 꽃배달",
    "양재동 꽃집",
    "개업화환",
    "플라워 클래스",
    "꽃다발 주문",
    site.name,
    site.nameEn,
  ],
  // canonical·og:url 은 각 페이지가 자기 주소로 지정합니다. (여기서 "/"로 고정하면 모든 페이지가 홈의 중복으로 판단됨)
  openGraph: {
    title: `${site.name} · 양재꽃시장 화훼센타 안의 꽃집`,
    description: site.description,
    siteName: `${site.name} ${site.nameEn}`,
    locale: "ko_KR",
    type: "website",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: `${site.name} ${site.nameEn} 꽃다발` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} · 양재꽃시장 화훼센타 안의 꽃집`,
    description: site.description,
    images: ["/og-default.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FBF6F0",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Florist",
    name: `${site.name} ${site.nameEn}`,
    alternateName: settings.bizName,
    url: site.url,
    image: `${site.url}/og-default.jpg`,
    telephone: settings.phone,
    address: { "@type": "PostalAddress", streetAddress: settings.address, addressCountry: "KR" },
    openingHours: settings.hours,
    sameAs: [site.instagramUrl],
  };
  return (
    <html lang="ko" className={`${sans.variable} ${serif.variable}`}>
      <body className="flex min-h-screen flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-white"
        >
          본문으로 바로가기
        </a>
        {settings.notice && (
          <div role="status" className="bg-rose-light px-4 py-2.5 text-center text-base font-medium text-ink">
            📢 {settings.notice}
          </div>
        )}
        <NavProgress />
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <FloatingConsult phone={settings.phone} />
      </body>
    </html>
  );
}
