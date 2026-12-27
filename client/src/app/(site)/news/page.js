/* 뉴스·자료 목록 (원본: kkk/news.html — 본문은 kkk/js/blog.js 가 그리던 블로그형 레이아웃)
   글ID 없이 열면 첫 번째 글을 보여 줍니다. 왼쪽 목록은 주소 ?cat=분류 로 거릅니다.
   거르기는 브라우저 컴포넌트(blog/PostList)가 주소를 읽어서 하고, 이 페이지는 서버 컴포넌트로 남습니다.
   connection(): 요청마다 그리게 해서, 검색어가 붙은 주소를 처음 열 때도 거른 목록이 바로 나오게 합니다. */
import { connection } from "next/server";
import BlogLayout from "@/components/BlogLayout";
import sections from "@/config/sections";
import { getPosts, getPost, getPostTags } from "@/data/posts";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "뉴스·자료",
  description:
    "리바이시스템의 회사 소식과 언론보도, 샘플 테스트 안내 같은 기술 블로그, 대기압·진공 플라즈마 장비 영상을 한곳에 모았습니다.",
  path: "/news",
});

export default async function NewsPage() {
  await connection();
  const [posts, cats] = await Promise.all([getPosts(), getPostTags()]);
  // 목록에는 본문이 없으므로 첫 글은 상세로 다시 읽습니다. 글이 없으면 빈 목록 화면이 나옵니다.
  const active = posts[0] && (await getPost(posts[0].id));
  return <BlogLayout section={sections.news} posts={posts} cats={cats} active={active} />;
}
