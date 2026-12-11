/* 공개 사이트 푸터 (원본: kkk/js/common.js 의 renderFooter)
   동작이 없으므로 서버 컴포넌트입니다. 회사 정보는 getCompany() 로 읽습니다. */
import Link from "next/link";
import { getCompany } from "@/data/company";

export default async function Footer() {
  const c = await getCompany();
  return (
    <footer className="lv-footer">
      <div className="lv-container">
        <div className="lv-footer-top">
          <div className="lv-footer-brand">
            <b>{c.name}</b>
            <p>
              플라즈마 표면처리 설비와 바이오·생산자동화 설비를 설계하고 제작합니다. 공정 상담과
              샘플 테스트는 언제든 문의해 주세요.
            </p>
            <div className="lv-sns">
              <a href={c.youtube} target="_blank" rel="noreferrer">
                YouTube
              </a>
              <a href={c.blog} target="_blank" rel="noreferrer">
                네이버 블로그
              </a>
            </div>
          </div>
          <div className="lv-footer-cols">
            <nav aria-label="제품과 기술">
              <span>PRODUCTS</span>
              <Link href="/products">주요제품</Link>
              <Link href="/projects">시공사례</Link>
              <Link href="/technology">최신기술</Link>
              <Link href="/technology/downloads">자료 다운로드</Link>
            </nav>
            <nav aria-label="회사">
              <span>COMPANY</span>
              <Link href="/about">회사소개</Link>
              <Link href="/news">뉴스·자료</Link>
              <Link href="/request">견적·상담 신청</Link>
              <Link href="/about/location">오시는 길</Link>
            </nav>
            <div>
              <span>CONTACT</span>
              {/* 글자를 `T ${…}` 처럼 한 문자열로 만들어야 원본과 같은 텍스트 노드 하나가 됩니다
                  (T {c.tel} 로 쓰면 노드가 나뉘어 글자 경계의 안티앨리어싱이 1px 달라짐) */}
              <b className="lv-mono" style={{ color: "#fff", fontWeight: 500 }}>{`T ${c.tel}`}</b>
              <span
                className="lv-mono"
                style={{ color: "#D9D4CA", fontSize: 14 }}
              >{`F ${c.fax}`}</span>
              <a href={`mailto:${c.email}`} className="lv-mono">
                {c.email}
              </a>
            </div>
          </div>
        </div>
        <div className="lv-footer-bottom">
          <span>{`대표 ${c.ceo} · 사업자등록번호 ${c.bizNo} · ${c.address}`}</span>
          <span>
            <Link href="/request">개인정보처리방침</Link>
            {`　© 2026 ${c.nameEn}`}
          </span>
        </div>
      </div>
    </footer>
  );
}
