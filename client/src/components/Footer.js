/* 공개 사이트 푸터 (원본: kkk/js/common.js 의 renderFooter)
   동작이 없으므로 서버 컴포넌트입니다. 회사 정보는 getCompany() 로 읽습니다. */
import Localized from "@/components/Localized";
import Link from "next/link";
import { getCompany } from "@/data/company";

export default async function Footer({ company }) {
  const c = company ?? await getCompany();
  return (
    <Localized>
      <footer className="lv-footer">
        <div className="lv-container">
          <div className="lv-footer-top">
            <div className="lv-footer-brand">
              <b>{c.name}</b>
              <p>
                플라즈마 표면처리 설비와 바이오·생산자동화 설비를 설계하고 제작합니다. 공정 상담과
                샘플 테스트는 언제든 문의해 주세요.
              </p>
              {/* 로고만 표시해도 링크 목적과 새 창 열림을 낭독할 수 있도록 이름을 지정합니다. */}
              <div className="lv-sns">
                <a href={c.youtube} target="_blank" rel="noreferrer" aria-label="YouTube (새 창)" title="YouTube">
                  <svg width="28" height="20" viewBox="0 0 28 20" aria-hidden="true">
                    <path fill="#ff0033" d="M14 0C11 0 5.3.1 3 .7A3.6 3.6 0 0 0 .7 3.2C.2 5.3 0 7.6 0 10s.2 4.7.7 6.8A3.6 3.6 0 0 0 3 19.3c2.3.6 8 .7 11 .7s8.7-.1 11-.7a3.6 3.6 0 0 0 2.3-2.5c.5-2.1.7-4.4.7-6.8s-.2-4.7-.7-6.8A3.6 3.6 0 0 0 25 .7C22.7.1 17 0 14 0Z" />
                    <path fill="#fff" d="M11.3 5.8v8.4l7.3-4.2Z" />
                  </svg>
                </a>
                <a href={c.blog} target="_blank" rel="noreferrer" aria-label="네이버 블로그 (새 창)" title="네이버 블로그">
                  <svg width="30" height="26" viewBox="0 0 36 31" aria-hidden="true">
                    <path fill="#03c75a" d="M7 1h22a7 7 0 0 1 7 7v10a7 7 0 0 1-7 7h-7.5L18 30l-3.5-5H7a7 7 0 0 1-7-7V8a7 7 0 0 1 7-7Z" />
                    <g fill="none" stroke="#fff" strokeWidth="2.25">
                      <path d="M5 6.7V17m6.3-10q2 0 2 2.5V17" />
                      <circle cx="7.7" cy="13.6" r="2.8" />
                      <circle cx="19.1" cy="13.6" r="2.8" />
                      <circle cx="27.2" cy="13.6" r="2.8" />
                      <path d="M30 10.1v7.2c0 3-3.3 3.7-5.2 2.1" />
                    </g>
                  </svg>
                </a>
              </div>
            </div>
            <div className="lv-footer-cols">
              <nav aria-label="제품과 기술">
                <span>PRODUCTS</span>
                <Link href="/products">주요제품</Link>
                <Link href="/projects">적용사례</Link>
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
                {/* 언어 전환 시 회사 연락처는 그대로 두고 항목명만 번역합니다. */}
                <dl className="lv-footer-contact">
                  <dt>전화</dt>
                  <dd><a href={`tel:${c.tel}`}>{c.tel}</a></dd>
                  <dt>Mail</dt>
                  <dd><a href={`mailto:${c.email}`}>{c.email}</a></dd>
                  {/* 회사 정보에 등록된 휴대전화로 통화와 문자를 각각 연결합니다. */}
                  {c.sms && (
                    <>
                      <dt><a href={`sms:${c.sms}`}>SMS</a></dt>
                      <dd><a href={`tel:${c.sms}`}>{c.sms}</a></dd>
                    </>
                  )}
                  <dt>Fax</dt>
                  <dd>{c.fax}</dd>
                  <dt className="lv-footer-hours">상담시간</dt>
                  <dd>평일 09:00~18:00</dd>
                </dl>
                <Link href="/request" className="lv-footer-inquiry">견적 및 기술 상담 →</Link>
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
    </Localized>
  );
}
