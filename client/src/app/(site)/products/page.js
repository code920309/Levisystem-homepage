/* 주요제품 목록 (원본: kkk/products.html — 본문은 kkk/js/blog.js 가 그리던 블로그형 레이아웃)
   왼쪽은 분류 칩·글 목록, 오른쪽은 거른 글의 카드 목록입니다(BlogLayout 에 active 없이). 둘 다 주소 ?cat=분류&method=처리 방식&width=처리 폭&gas=가스 로 거릅니다.
   거르기는 브라우저 컴포넌트(blog/PostList · list/CardList)가 주소를 읽어서 하고, 이 페이지는 서버 컴포넌트로 남습니다.
   connection(): 요청마다 그리게 해서, 검색어가 붙은 주소를 처음 열 때도 거른 목록이 바로 나오게 합니다. */
import { connection } from "next/server";
import BlogLayout from "@/components/BlogLayout";
import sections from "@/config/sections";
import { readSearchParams } from "@/lib/filters";
import { getProducts, getProductCategories,  } from "@/data/products";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "주요제품",
  description:
    "대기압 Ar·N₂ 플라즈마, 플라즈마 제트, 진공 플라즈마부터 바이오·생산자동화 설비까지 처리 방식, 처리 폭, 가스, 전원 사양을 비교하고 공정에 맞는 장비를 고르세요.",
  path: "/products",
});

export default async function ProductsPage({ searchParams }) {
  await connection();
  const query = readSearchParams(await searchParams);
  const [posts, cats, facets] = await Promise.all([
    getProducts(),
    getProductCategories(),
    // getProductFacets(),
  ]);
  return (
    <BlogLayout
      section={sections.products}
      posts={posts}
      cats={cats}
      facets={facets}
      query={query}
    />
  );
}
