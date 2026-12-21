/* 404 본문 — app/not-found.js(없는 주소)와 app/(site)/not-found.js(없는 글 ID)가 같이 씁니다.
   원본의 접수 완료 화면(.lv-success) 모양을 빌려 씁니다. */
import Localized from "@/components/Localized";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";

export default function NotFoundContent() {
  return (
    <Localized>
      <div className="lv-container">
        <div className="lv-success">
          <span className="lv-eyebrow">404 · Page not found</span>
          <h1>페이지를 찾을 수 없습니다</h1>
          <p className="lv-p">
            주소가 바뀌었거나 삭제된 글입니다. 아래에서 원하시는 메뉴로 이동해 주세요.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
            <Link href="/" className="lv-btn lv-btn--dark">
              홈으로 돌아가기
              <ArrowRight size={16} />
            </Link>
            <Link href="/products" className="lv-btn lv-btn--line">
              주요제품
            </Link>
            <Link href="/projects" className="lv-btn lv-btn--line">
              적용사례
            </Link>
          </div>
        </div>
      </div>
    </Localized>
  );
}
