/* 공개 사이트 레이아웃: 헤더 + <main> + 푸터 (components/SiteFrame.js)
   (site) 는 주소에 나타나지 않는 폴더 묶음(route group)입니다. */
import SiteFrame from "@/components/SiteFrame";

export default function SiteLayout({ children }) {
  return <SiteFrame>{children}</SiteFrame>;
}
