/* 최신기술 목록 (원본: kkk/technology.html — 본문은 kkk/js/blog.js 가 그리던 블로그형 레이아웃)
   글ID 없이 열면 첫 번째 글을 보여 줍니다. 왼쪽 목록은 주소 ?cat=분류 로 거릅니다.
   거르기는 브라우저 컴포넌트(blog/PostList)가 주소를 읽어서 하고, 이 페이지는 서버 컴포넌트로 남습니다.
   connection(): 요청마다 그리게 해서, 검색어가 붙은 주소를 처음 열 때도 거른 목록이 바로 나오게 합니다. */
import { connection } from "next/server";
import BlogLayout from "@/components/BlogLayout";
import sections from "@/config/sections";
import { getTechArticles, getTechCategories } from "@/data/tech";

export const metadata = {
  title: "최신기술",
  description:
    "플라즈마 표면처리 원리, CCP·DBD 방식 비교, RF 13.56MHz 전원, 파티클·열 관리 같은 신뢰성 데이터를 그림과 함께 설명하고 기술 자료를 제공합니다.",
};

export default async function TechnologyPage() {
  await connection();
  const [posts, cats] = await Promise.all([getTechArticles(), getTechCategories()]);
  return <BlogLayout section={sections.technology} posts={posts} cats={cats} active={posts[0]} />;
}
