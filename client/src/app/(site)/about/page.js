/* 회사소개 목록 (원본: kkk/about.html — 본문은 kkk/js/blog.js 가 그리던 블로그형 레이아웃)
   글ID 없이 열면 첫 번째 글을 보여 줍니다. 분류가 없어 목록을 거르지 않습니다. */
import BlogLayout from "@/components/BlogLayout";
import sections from "@/config/sections";
import { getAboutSections } from "@/data/company";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "회사소개",
  description:
    "2012년 설립된 플라즈마 표면처리·자동화 설비 전문 기업 리바이시스템의 비전, 연혁, 사업 역량, 고객사, 인증·특허, 오시는 길을 소개합니다.",
  path: "/about",
});

export default async function AboutPage() {
  const posts = await getAboutSections();
  return <BlogLayout section={sections.about} posts={posts} active={posts[0]} />;
}
