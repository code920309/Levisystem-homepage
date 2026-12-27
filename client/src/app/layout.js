/* 루트 레이아웃: html/body 와 사이트 공통 metadata 만 둡니다.
   공개 사이트의 헤더·푸터는 (site)/layout.js 에 있습니다. 관리자 화면(admin, admin-login)은 헤더·푸터가 없습니다.
   글꼴은 globals.css 맨 위의 CDN @import 로 불러옵니다(next/font 는 나중에). */
import "./globals.css";
import ScrollToTop from "@/components/ScrollToTop";
import { DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/seo";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "리바이시스템 | 플라즈마 표면처리·자동화 설비",
    template: "%s | 리바이시스템",
  },
  description:
    "리바이시스템은 대기압·진공 플라즈마 표면처리 설비와 바이오·생산자동화 설비를 설계·제작합니다. 반도체 패키징, 디스플레이, PCB·FPCB 공정 맞춤 장비.",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "리바이시스템",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "리바이시스템 플라즈마·자동화 설비" }],
  },
  twitter: {
    card: "summary_large_image",
    images: [DEFAULT_OG_IMAGE],
  },
};

/* 원본: <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1"> */
export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        {/* 경로가 바뀌면 맨 위로 (검색어만 바뀌는 조건 변경은 그대로) */}
        <ScrollToTop />
        {children}
      </body>
    </html>
  );
}
