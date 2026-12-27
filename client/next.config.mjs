import path from "node:path";
import { fileURLToPath } from "node:url";

/* 상위 폴더(plasmatech-renewal)에 pnpm-lock.yaml 이 있어서 Turbopack 이 그쪽을 루트로 잡지 않도록 고정합니다. */
const projectRoot = path.dirname(fileURLToPath(import.meta.url));

/* 모든 응답에 붙이는 보안 헤더.
   - 스크립트 출처를 제한하는 전체 CSP 는 넣지 않았습니다. 카카오맵·영상 임베드·인라인 스타일을 쓰는 화면이 많아
     잘못 넣으면 화면이 깨집니다. 넣을 때는 node_modules/next/dist/docs/app/guides/content-security-policy.md 참고.
     대신 다른 사이트가 이 사이트를 iframe 으로 감싸는 것(클릭재킹)만 CSP frame-ancestors 로 막습니다. */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  // HTTPS 로만 접속하게 합니다. 브라우저는 HTTP 응답의 이 헤더를 무시하므로 HTTPS 로 배포했을 때만 효과가 있습니다.
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]
    : []),
];

/* 관리자 화면: 검색 엔진에 나오지 않게 합니다(페이지 메타데이터의 robots 와 같은 뜻을 응답 헤더로도 보냄). */
const adminHeaders = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
const supabaseBucket = process.env.NEXT_PUBLIC_SUPABASE_BUCKET;

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: projectRoot,
  },
  async redirects() {
    if (!supabaseUrl || !supabaseBucket) return [];
    const bucket = encodeURIComponent(supabaseBucket);
    return [{
      source: "/images/:path*",
      destination: `${supabaseUrl}/storage/v1/object/public/${bucket}/site/images/:path*`,
      permanent: false,
    }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin", headers: adminHeaders },
      { source: "/admin/:path*", headers: adminHeaders },
      { source: "/admin-login", headers: adminHeaders },
      { source: "/admin-password", headers: adminHeaders },
      { source: "/crm-erp", headers: adminHeaders },
      { source: "/crm-erp/:path*", headers: adminHeaders },
    ];
  },
  /* 관리자 이미지 올리기(최대 10MB)가 서버 액션을 거칩니다. 기본값은 1MB 입니다. */
  experimental: {
    serverActions: { bodySizeLimit: "11mb" },
  },
};

export default nextConfig;
