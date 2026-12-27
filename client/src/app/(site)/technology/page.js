/* 최신기술 목록 (원본: kkk/technology.html — 본문은 kkk/js/blog.js 가 그리던 블로그형 레이아웃)
   왼쪽은 분류 칩·글 목록, 오른쪽은 거른 글의 카드 목록입니다(BlogLayout 에 active 없이). 둘 다 주소 ?cat=분류 로 거릅니다.
   거르기는 브라우저 컴포넌트(blog/PostList · list/CardList)가 주소를 읽어서 하고, 이 페이지는 서버 컴포넌트로 남습니다.
   connection(): 요청마다 그리게 해서, 검색어가 붙은 주소를 처음 열 때도 거른 목록이 바로 나오게 합니다. */
import { connection } from "next/server";
import BlogLayout from "@/components/BlogLayout";
import sections from "@/config/sections";
import { readSearchParams } from "@/lib/filters";
import { getTechArticles, getTechCategories } from "@/data/tech";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "최신기술",
  description:
    "플라즈마 표면처리 원리, CCP·DBD 방식 비교, RF 13.56MHz 전원, 파티클·열 관리 같은 신뢰성 데이터를 그림과 함께 설명하고 기술 자료를 제공합니다.",
  path: "/technology",
});

export default async function TechnologyPage({ searchParams }) {
  await connection();
  const query = readSearchParams(await searchParams);
  const [posts, cats] = await Promise.all([getTechArticles(), getTechCategories()]);
  return <BlogLayout section={sections.technology} posts={posts} cats={cats} query={query} />;
}
