/* 적용사례 글 하나 (원본: kkk/projects.html?id=글ID)
   - generateStaticParams: 빌드할 때 모든 글 페이지를 미리 만듭니다(검색 노출용).
   - 빌드 뒤에 관리자에서 추가된 글은 처음 열릴 때 만들어지고, 없는 글이면 notFound() → app/not-found.js
   - 이 페이지는 미리 만들어 두기 위해 ?cat= 같은 검색 조건을 서버에서 읽지 않습니다.
     거른 목록에서 글을 열었을 때 왼쪽 목록은 브라우저가 주소를 읽어 거릅니다(BlogLayout 설명 참고). */
import { notFound } from "next/navigation";
import BlogLayout from "@/components/BlogLayout";
import sections from "@/config/sections";
import { getCases, getCase, getCaseCategories } from "@/data/cases";
import { createPageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const items = await getCases();
  return items.map(item => ({ id: item.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const caseItem = await getCase(id);
  if (!caseItem) return { title: "페이지를 찾을 수 없습니다" };
  return createPageMetadata({
    title: `${caseItem.title} - ${sections.projects.title}`,
    description: caseItem.lead || caseItem.sum || caseItem.result || sections.projects.desc,
    path: `/projects/${encodeURIComponent(id)}`,
    image: caseItem.thumb,
    type: "article",
  });
}

export default async function CasePage({ params }) {
  const { id } = await params;
  const caseItem = await getCase(id);
  if (!caseItem) notFound();
  const [posts, cats] = await Promise.all([getCases(), getCaseCategories()]);
  return <BlogLayout section={sections.projects} posts={posts} cats={cats} active={caseItem} />;
}
