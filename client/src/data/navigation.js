/* 상단 메뉴 (원본: kkk/js/data.js 의 LV.primaryNav, LV.secondaryNav)
   주소는 Next 라우트입니다. products.html?cat=… → /products?cat=…, products.html?id=글ID → /products/글ID
   page 값은 현재 메뉴 표시(is-active)에 쓰며, 주소의 첫 경로(/products → products)와 같아야 합니다.
   화면은 getNavigation() 으로만 읽습니다.

   드롭다운 항목은 여기에 적지 않습니다.
   각 목록 페이지의 분류 칩과 같은 함수(getProductCategories · getCaseCategories · getTechCategories)를 읽어 만들므로
   분류를 더하거나 고칠 때는 src/data/products.js · cases.js · tech.js 의 categories 한 곳만 고치면 됩니다. */

import { ALL, toQueryString } from "@/lib/filters";
import { getProductCategories } from "./products";
import { getCaseCategories } from "./cases";
import { getTechCategories } from "./tech";

/* 핵심(제품·사례·기술) — 드롭다운 있음. getCategories 가 드롭다운 항목의 출처 */
const primary = [
  { label: "주요제품", en: "Products", page: "products", href: "/products", getCategories: getProductCategories },
  { label: "적용사례", en: "Applications", page: "projects", href: "/projects", getCategories: getCaseCategories },
  { label: "최신기술", en: "Technology", page: "technology", href: "/technology", getCategories: getTechCategories },
];

/* 지원(회사소개·소식) — 드롭다운 없음 */
const secondary = [
  { label: "회사소개", en: "Company", page: "about", href: "/about" },
  { label: "뉴스·자료", en: "News", page: "news", href: "/news" },
];

/** 상위 메뉴가 필터 없는 전체 목록으로 연결되므로 드롭다운에는 개별 분류만 표시합니다. */
function categoryHref(base, cat) {
  return `${base}?${toQueryString({ cat })}`;
}

/** 상단 메뉴 { primary, secondary }. primary[].sub = [[라벨, 주소], …] (분류 칩과 같은 순서·이름) */
export async function getNavigation() {
  const withSub = await Promise.all(
    primary.map(async ({ getCategories, ...n }) => {
      const cats = await getCategories();
      return { ...n, sub: cats.filter(cat => cat !== ALL).map(cat => [cat, categoryHref(n.href, cat)]) };
    })
  );
  return { primary: withSub, secondary: structuredClone(secondary) };
}
