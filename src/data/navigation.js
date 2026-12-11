/* 상단 메뉴 (원본: kkk/js/data.js 의 LV.primaryNav, LV.secondaryNav)
   주소는 Next 라우트입니다. products.html?cat=… → /products?cat=…, products.html?id=글ID → /products/글ID
   page 값은 현재 메뉴 표시(is-active)에 쓰며, 주소의 첫 경로(/products → products)와 같아야 합니다.
   화면은 getNavigation() 으로만 읽습니다. */

/* 핵심(제품·사례·기술) — 드롭다운 있음 */
const primary = [
  {
    label: "주요제품",
    en: "Products",
    page: "products",
    href: "/products",
    sub: [
      ["플라즈마 시스템", "/products?cat=플라즈마 시스템"],
      ["바이오 시스템", "/products?cat=바이오 시스템"],
      ["생산자동화 시스템", "/products?cat=생산자동화 시스템"]
    ],
  },
  {
    label: "시공사례",
    en: "Projects",
    page: "projects",
    href: "/projects",
    sub: [
      ["전체 사례", "/projects"],
      ["반도체·패키징", "/projects?cat=반도체·패키징"],
      ["디스플레이", "/projects?cat=디스플레이"],
      ["PCB·FPCB", "/projects?cat=PCB·FPCB"],
    ],
  },
  {
    label: "최신기술",
    en: "Technology",
    page: "technology",
    href: "/technology",
    sub: [
      ["플라즈마 원리", "/technology?cat=기초 원리"],
      ["플라즈마 방식", "/technology?cat=플라즈마 방식"],
      ["신뢰성 데이터", "/technology?cat=신뢰성"],
      ["자료 다운로드", "/technology/downloads"],
    ],
  },
];

/* 지원(회사소개·소식) — 드롭다운 없음 */
const secondary = [
  { label: "회사소개", en: "Company", page: "about", href: "/about" },
  { label: "뉴스·자료", en: "News", page: "news", href: "/news" },
];

/** 상단 메뉴 { primary, secondary } */
export async function getNavigation() {
  return { primary: structuredClone(primary), secondary: structuredClone(secondary) };
}
