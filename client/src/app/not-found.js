/* 404 화면 — 어느 라우트에도 맞지 않는 주소(예: /abc)
   이 파일은 루트 레이아웃 바로 아래라서 공개 사이트 틀(헤더·푸터)을 직접 씌웁니다.
   상세 페이지에서 notFound() 가 불린 경우는 (site)/not-found.js 가 그립니다(틀이 이미 있으므로 본문만).
   Next.js 가 404 응답에 <meta name="robots" content="noindex"> 를 자동으로 붙입니다. */
import SiteFrame from "@/components/SiteFrame";
import NotFoundContent from "@/components/NotFoundContent";

export const metadata = {
  title: "페이지를 찾을 수 없습니다",
  description: "요청하신 페이지가 없거나 주소가 바뀌었습니다.",
};

export default function NotFound() {
  return (
    <SiteFrame>
      <NotFoundContent />
    </SiteFrame>
  );
}
