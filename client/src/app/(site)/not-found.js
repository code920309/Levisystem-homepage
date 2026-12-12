/* 404 본문 — 상세 페이지에서 없는 글 ID 로 들어와 notFound() 가 불렸을 때 (예: /products/없는-id)
   (site) 레이아웃이 헤더·푸터를 이미 그리므로 여기서는 본문만 그립니다.
   제목(<title>)은 각 [id]/page.js 의 generateMetadata 가 "페이지를 찾을 수 없습니다"로 정합니다. */
import NotFoundContent from "@/components/NotFoundContent";

export default function SiteNotFound() {
  return <NotFoundContent />;
}
