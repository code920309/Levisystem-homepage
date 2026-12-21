/* 디자인 시스템 안내 (원본: kkk/design-system.html 의 <main> 안쪽) — 내부 참고용이라 검색 노출을 막았습니다. */
import Localized from "@/components/Localized";
import Link from "next/link";

export const metadata = {
  title: "디자인 시스템",
  description:
    "리바이시스템 웹사이트의 색상 토큰, 타이포그래피, 간격·모서리·그림자, 버튼·배지·입력 필드 같은 핵심 컴포넌트 기준을 정리한 안내 페이지입니다.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignSystemPage() {
  return (
    <Localized>
      <div className="design-system">
        <section className="page-intro container">
          <div className="eyebrow">
            <span></span>DESIGN SYSTEM / 01
          </div>
          <h1>정밀하고 읽기 쉬운 기술 기업 UI</h1>
          <p>
            리바이시스템 퍼스널 컬러(밝은 베이지·그레이)를 적용한 디자인 토대입니다.
            색·타입·간격·컴포넌트를 일관되게 관리합니다.
          </p>
        </section>
        <div className="container">
          <div className="ds-section">
            <h2>Color tokens</h2>
            <p>밝은 베이지·그레이 바탕 + 로고 블루 포인트 하나</p>
            <div className="swatches">
              <div>
                <span style={{ background: "#163F66" }}></span>
                <b>Accent / 700</b>
                <small>#163F66</small>
              </div>
              <div>
                <span style={{ background: "#1F5E99" }}></span>
                <b>Accent / 500</b>
                <small>#1F5E99</small>
              </div>
              <div>
                <span style={{ background: "#1F2421" }}></span>
                <b>Ink / 900</b>
                <small>#1F2421</small>
              </div>
              <div>
                <span style={{ background: "#454B48" }}></span>
                <b>Body / 600</b>
                <small>#454B48</small>
              </div>
              <div>
                <span style={{ background: "#F6F3ED" }}></span>
                <b>Beige / 100</b>
                <small>#F6F3ED</small>
              </div>
              <div>
                <span style={{ background: "#ECEAE5" }}></span>
                <b>Gray / 200</b>
                <small>#ECEAE5</small>
              </div>
              <div>
                <span style={{ background: "#F1EADD" }}></span>
                <b>CTA / Sand</b>
                <small>#F1EADD</small>
              </div>
              <div>
                <span style={{ background: "#DEDAD1" }}></span>
                <b>Line</b>
                <small>#DEDAD1</small>
              </div>
            </div>
          </div>
          <div className="ds-section">
            <h2>Typography</h2>
            <div className="type-samples">
              <div>
                <small>DISPLAY · 56 / 1.15</small>
                <h1>공정의 기준을 만듭니다.</h1>
              </div>
              <div>
                <small>HEADING · 32 / 1.3</small>
                <h2>현장에서 검증된 솔루션</h2>
              </div>
              <div>
                <small>BODY · 16 / 1.7</small>
                <p>플라즈마 기술을 기반으로 고객의 공정에 꼭 맞는 설비와 솔루션을 제공합니다.</p>
              </div>
              <div>
                <small>CAPTION · 13 / 1.5</small>
                <p>도움말과 보조 설명은 본문과 충분한 대비를 유지합니다.</p>
              </div>
            </div>
          </div>
          <div className="ds-section">
            <h2>Spacing · Radius · Shadow</h2>
            <div className="token-row">
              <div>
                <i style={{ width: "6px" }}></i>
                <small>space-4</small>
              </div>
              <div>
                <i style={{ width: "12px" }}></i>
                <small>space-8</small>
              </div>
              <div>
                <i style={{ width: "18px" }}></i>
                <small>space-12</small>
              </div>
              <div>
                <i style={{ width: "24px" }}></i>
                <small>space-16</small>
              </div>
              <div>
                <i style={{ width: "36px" }}></i>
                <small>space-24</small>
              </div>
              <div>
                <i style={{ width: "48px" }}></i>
                <small>space-32</small>
              </div>
              <div>
                <i style={{ width: "72px" }}></i>
                <small>space-48</small>
              </div>
              <div>
                <i style={{ width: "96px" }}></i>
                <small>space-64</small>
              </div>
            </div>
            <div className="token-boxes">
              <div>radius-sm · 4px</div>
              <div>radius-md · 8px</div>
              <div>radius-lg · 14px</div>
              <div className="shadow-box">shadow-sm · 0 2px 12px / 6%</div>
            </div>
          </div>
          <div className="ds-section">
            <h2>Core components</h2>
            <div className="component-row">
              <Link href="/request" className="btn primary ">
                주요 액션
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-arrow-right"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </Link>
              <Link href="/request" className="btn outline ">
                보조 액션
              </Link>
              <Link href="/request" className="btn text ">
                텍스트 액션
              </Link>
              <span className="badge new">신규</span>
              <span className="badge published">공개</span>
              <span className="badge draft">임시저장</span>
            </div>
            <div className="component-row">
              <label className="field">
                <span>
                  회사명 <b>*</b>
                </span>
                <input type="text" placeholder="입력 도움말이 포함된 필드" required />
              </label>
              <div className="notice">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-circle-alert"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
                상담 내용을 확인한 뒤 영업일 2일 이내 연락드립니다.
              </div>
            </div>
            <table className="spec-table">
              <tbody>
                <tr>
                  <th>플라즈마 전원</th>
                  <td>RF 13.56MHz + Matcher</td>
                </tr>
                <tr>
                  <th>플라즈마 크기</th>
                  <td>최대 2,000mm</td>
                </tr>
                <tr>
                  <th>공정 가스</th>
                  <td>Ar, O₂, N₂ · 3채널 MFC</td>
                </tr>
                <tr>
                  <th>제어</th>
                  <td>PLC · 컬러 터치스크린</td>
                </tr>
                <tr>
                  <th>입력 전원</th>
                  <td>AC 220V · 3상 · 50/60Hz</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="ds-section">
            <h2>Responsive notes</h2>
            <p>
              Desktop 1440px / content max 1240px · Tablet 768px · Mobile 375px. Mobile header
              collapses to hamburger; 상담신청 CTA stays visible. Interactive elements are keyboard
              accessible with visible focus, semantic labels, and 4.5:1 text contrast target.
            </p>
          </div>
        </div>
      </div>
    </Localized>
  );
}
