/** @type {import('next').NextConfig} */

// 보안 헤더 — CSP는 Next가 쓰는 인라인 스크립트를 막지 않는 안전한 지시어만 사용합니다.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    // 빌드(배포) 시점과 커밋 해시 기록 — 푸터 버전 표기용
    NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
    NEXT_PUBLIC_COMMIT_SHA: process.env.VERCEL_GIT_COMMIT_SHA || "local",
  },
  images: {
    // 이미지는 이 사이트 안의 파일(/img/*, /api/img/*)만 최적화합니다.
    // 외부 호스트 허용(remotePatterns)과 SVG 최적화는 의도적으로 끕니다.
    remotePatterns: [],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

module.exports = nextConfig;
