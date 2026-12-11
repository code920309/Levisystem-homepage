/* 홈 (원본: kkk/index.html 의 <main> 안쪽)
   시공사례 카드·고객사·뉴스 카드·연락처는 src/data/ 함수로 읽습니다.
   히어로·사업 분야·적용 공정·원리 그림은 홈 화면 문구라 이 파일에 둡니다. */
import Link from "next/link";
import { getCases } from "@/data/cases";
import { getCompany, getCustomers } from "@/data/company";
import { getPosts } from "@/data/posts";

export const metadata = {
  title: {
    absolute: "리바이시스템 | 플라즈마 표면처리·자동화 설비",
  },
  description:
    "리바이시스템은 대기압·진공 플라즈마 표면처리 설비와 바이오·생산자동화 설비를 설계·제작합니다. 반도체 패키징, 디스플레이, PCB·FPCB 공정 맞춤 장비.",
};

/* 홈에 보이는 개수: 뉴스 카드, 고객사 이름 (나머지는 "외 N곳 전체 보기") */
const HOME_POSTS = 2;
const HOME_CUSTOMERS = 15;

export default async function HomePage() {
  const [featuredCases, posts, customers, company] = await Promise.all([
    getCases({ featured: true }),
    getPosts(),
    getCustomers(),
    getCompany(),
  ]);
  const latestPosts = posts.slice(0, HOME_POSTS);

  return (
    <>
      <section className="lv-hero">
        <div className="lv-container">
          <div className="lv-hero-grid">
            <div>
              <span className="lv-eyebrow">Plasma surface treatment · FA system</span>
              <h1>
                공정에 맞춰 설계하는
                <br />
                플라즈마 표면처리 설비
              </h1>
              <p className="lv-lead">
                리바이시스템은 대기압·진공 플라즈마 소스부터 이송·제어 자동화까지 직접 설계하고
                제작합니다. 반도체 패키징, 디스플레이, PCB·FPCB 라인에 맞는 장비를 공급합니다.
              </p>
              <div className="lv-hero-actions">
                <Link href="/request" className="lv-btn lv-btn--dark ">
                  <span data-en="Request a quote">견적·샘플 테스트 문의</span>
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
                    className="lucide lucide-arrow-right"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </Link>
                <Link href="/projects" className="lv-btn lv-btn--line ">
                  <span data-en="View projects">시공사례 보기</span>
                </Link>
              </div>
              <p className="lv-cap">
                샘플을 보내주시면 플라즈마 처리 후 접촉각 측정 결과를 보내드립니다.
              </p>
            </div>
            <div className="lv-hero-photo">
              <img src="/images/hero-chamber.jpg" alt="플라즈마 방전 중인 처리 챔버" />
              <div className="lv-hero-note">
                <img src="/images/hero-linehead.jpg" alt="대기압 RF 라인 플라즈마 헤드" />
                <p className="lv-cap">
                  실제 납품 장비 사진입니다. 위는 플라즈마 챔버 방전, 왼쪽은 대기압 RF 라인 플라즈마
                  헤드입니다.
                </p>
              </div>
            </div>
          </div>
          <div className="lv-stats">
            <div>
              <strong>2012</strong>
              <small>설립 · 플라즈마 설비 전문</small>
            </div>
            <div>
              <strong>
                4,000<span style={{ fontSize: ".55em" }}>mm</span>
              </strong>
              <small>대기압 플라즈마 최대 처리폭 · 10.5세대 글라스 대응</small>
            </div>
            <div>
              <strong>10W–15kW</strong>
              <small>플라즈마 전원 라인업</small>
            </div>
            <div>
              <strong>5° 이하</strong>
              <small>처리 후 접촉각 · LCD Bare Glass, 60mm/s</small>
            </div>
          </div>
        </div>
      </section>
      <section className="lv-section lv-section--stone">
        <div className="lv-container">
          <div className="lv-section-head">
            <div>
              <span className="lv-eyebrow">Business areas</span>
              <h2 className="lv-h2">세 가지 사업 분야</h2>
            </div>
            <p className="lv-p">
              플라즈마 소스와 자동화 설비를 한 회사에서 설계하기 때문에, 상위 장비와 연동되는 인라인
              설비까지 한 번에 맡길 수 있습니다.
            </p>
          </div>
          <div className="lv-biz-grid">
            <Link href="/products?cat=플라즈마 시스템" className="lv-biz-card">
              <img src="/images/prod-ar-conveyor.jpg" alt="" loading="lazy" />
              <div>
                <span className="lv-mono" style={{ fontSize: "12px", color: "var(--accent)" }}>
                  01 · PLASMA SYSTEMS
                </span>
                <h3>플라즈마 시스템</h3>
                <p className="lv-p" style={{ fontSize: "15px" }}>
                  Ar·N₂·Air 대기압 플라즈마와 진공 플라즈마로 세정, 표면 활성화, 접착력 개선 공정을
                  처리합니다.
                </p>
                <div className="lv-tags">
                  <span>Ar 대기압</span>
                  <span>N₂ DBD</span>
                  <span>Plasma Jet</span>
                  <span>진공</span>
                </div>
                <span className="lv-link">
                  제품 보기{" "}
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
                </span>
              </div>
            </Link>
            <Link href="/products?cat=바이오 시스템" className="lv-biz-card">
              <img src="/images/dev-labchip.jpg" alt="" loading="lazy" />
              <div>
                <span className="lv-mono" style={{ fontSize: "12px", color: "var(--accent)" }}>
                  02 · BIO SYSTEMS
                </span>
                <h3>바이오 시스템</h3>
                <p className="lv-p" style={{ fontSize: "15px" }}>
                  진단시약 자동화, 레이저 실링, 비드 디스펜서와 Lab on a Chip 표면 개질 설비를
                  만듭니다.
                </p>
                <div className="lv-tags">
                  <span>진단시약 자동화</span>
                  <span>레이저 실링</span>
                  <span>Lab on a Chip</span>
                </div>
                <span className="lv-link">
                  제품 보기{" "}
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
                </span>
              </div>
            </Link>
            <Link href="/products?cat=생산자동화 시스템" className="lv-biz-card">
              <img src="/images/fa-machine.jpg" alt="" loading="lazy" />
              <div>
                <span className="lv-mono" style={{ fontSize: "12px", color: "var(--accent)" }}>
                  03 · PRODUCTION AUTOMATION
                </span>
                <h3>생산자동화 시스템</h3>
                <p className="lv-p" style={{ fontSize: "15px" }}>
                  3D CAD 기구설계와 PLC·HMI 제어설계로 이송·로봇·디스펜서 설비를 주문 제작합니다.
                </p>
                <div className="lv-tags">
                  <span>3D CAD</span>
                  <span>PLC · HMI</span>
                  <span>CC-Link</span>
                  <span>협동로봇</span>
                </div>
                <span className="lv-link">
                  제품 보기{" "}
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
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>
      <section className="lv-section">
        <div className="lv-container">
          <div className="lv-section-head">
            <div>
              <span className="lv-eyebrow">Industries</span>
              <h2 className="lv-h2">어떤 공정에 쓰이나요</h2>
            </div>
          </div>
          <div className="lv-ind-grid">
            <Link href="/projects?cat=반도체·패키징" className="lv-ind-card">
              <h3>반도체·패키징</h3>
              <p>Wire Bonding · Die Attach · Mold · Ball Attach 전처리</p>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1F5E99"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-arrow-right"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>{" "}
            </Link>
            <Link href="/projects?cat=디스플레이" className="lv-ind-card">
              <h3>디스플레이</h3>
              <p>LCD·OLED 글라스 세정 · 컬러필터 · POL 필름 부착 전처리</p>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1F5E99"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-arrow-right"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>{" "}
            </Link>
            <Link href="/projects?cat=PCB·FPCB" className="lv-ind-card">
              <h3>PCB·FPCB</h3>
              <p>PSR 인쇄 · Ni/Au 도금 · 드라이필름 라미네이션 · 잔사 제거</p>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1F5E99"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-arrow-right"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>{" "}
            </Link>
            <Link href="/projects?cat=전자부품" className="lv-ind-card">
              <h3>전자부품·모바일</h3>
              <p>카메라 모듈 · SMT 스크린 프린터 · 렌즈 인쇄 전처리</p>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1F5E99"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-arrow-right"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>{" "}
            </Link>
            <Link href="/products?cat=바이오 시스템" className="lv-ind-card">
              <h3>바이오·연구</h3>
              <p>Lab on a Chip · 임플란트 표면 개질 · 연구용 진공 챔버</p>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1F5E99"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-arrow-right"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>{" "}
            </Link>
          </div>
        </div>
      </section>
      <section className="lv-section lv-section--stone">
        <div className="lv-container lv-split">
          <div>
            <span className="lv-eyebrow">Technology</span>
            <h2 className="lv-h2">
              물방울 하나로 보는
              <br />
              표면의 변화
            </h2>
            <p className="lv-p">
              플라즈마는 표면의 유기 오염물을 분해하고 친수성 작용기를 만듭니다. 처리 전 동그랗게
              맺히던 물방울이 처리 후에는 얇게 퍼집니다. 이 각도가 작을수록 인쇄, 도금, 접착이 잘
              됩니다.
            </p>
            <div className="lv-mini-stats">
              <div>
                <strong>≤ 5°</strong>
                <span className="lv-cap">처리 후 접촉각</span>
              </div>
              <div>
                <strong>≥ 70</strong>
                <span className="lv-cap">표면장력 dyn/cm</span>
              </div>
              <div>
                <strong>σ ≤ 2°</strong>
                <span className="lv-cap">처리 영역 편차</span>
              </div>
            </div>
            <Link href="/technology" className="lv-btn lv-btn--line lv-self-start">
              원리 자세히 보기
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
                className="lucide lucide-arrow-right"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
          </div>
          <div
            style={{
              background: "#fff",
              borderRadius: "24px",
              padding: "clamp(24px,3vw,40px)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(min(200px,100%),1fr))",
              gap: "32px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <svg
                viewBox="0 0 320 170"
                role="img"
                aria-label="처리 전 물방울. 접촉각 90도 이상으로 둥글게 맺힘"
              >
                <rect x="10" y="126" width="300" height="20" rx="3" fill="#E3DDD1" />
                <rect x="10" y="121" width="300" height="6" fill="#C9BFAE" />
                <g fill="#B89F6E">
                  <circle cx="40" cy="119" r="2.2" />
                  <circle cx="66" cy="119" r="1.8" />
                  <circle cx="250" cy="119" r="2.2" />
                  <circle cx="282" cy="119" r="1.8" />
                </g>
                <path
                  d="M112 121 C86 121 88 38 160 38 C232 38 234 121 208 121 Z"
                  fill="#D6E4F1"
                  stroke="#1F5E99"
                  strokeWidth="1.8"
                />
                <path
                  d="M128 58 C136 50 146 48 154 48"
                  stroke="#fff"
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path d="M208 121 L262 121" stroke="#1F2421" strokeWidth="1.3" />
                <path
                  d="M208 121 L234 60"
                  stroke="#1F2421"
                  strokeWidth="1.3"
                  strokeDasharray="3 3"
                />
                <path
                  d="M238 121 A30 30 0 0 0 220 94"
                  stroke="#1F2421"
                  strokeWidth="1.3"
                  fill="none"
                />
                <text
                  x="246"
                  y="102"
                  fontSize="13"
                  fill="#1F2421"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  θ &gt; 90°
                </text>
              </svg>
              <span className="lv-mono" style={{ fontSize: "12px", color: "#6B6F69" }}>
                BEFORE
              </span>
              <b style={{ fontSize: "17px" }}>처리 전 · 90° 이상</b>
              <span className="lv-cap">오염물 때문에 물을 밀어내는 소수성 표면</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <svg
                viewBox="0 0 320 170"
                role="img"
                aria-label="처리 후 물방울. 접촉각 5도 이하로 얇게 퍼짐"
              >
                <rect x="10" y="126" width="300" height="20" rx="3" fill="#E3DDD1" />
                <rect x="10" y="121" width="300" height="6" fill="#C9BFAE" />
                <path
                  d="M36 121 C80 108 236 108 280 121 Z"
                  fill="#D6E4F1"
                  stroke="#1F5E99"
                  strokeWidth="1.8"
                />
                <path d="M280 121 L306 121" stroke="#1F2421" strokeWidth="1.3" />
                <g fill="#7B6CF0" opacity=".6">
                  <circle cx="60" cy="56" r="3.2" />
                  <circle cx="104" cy="40" r="2.6" />
                  <circle cx="150" cy="60" r="3.2" />
                  <circle cx="198" cy="42" r="2.6" />
                  <circle cx="246" cy="58" r="3.2" />
                </g>
                <g stroke="#7B6CF0" strokeWidth="1.3" opacity=".6" strokeDasharray="2 4">
                  <path d="M60 64 L60 100" />
                  <path d="M150 68 L150 102" />
                  <path d="M246 66 L246 100" />
                </g>
                <text
                  x="222"
                  y="100"
                  fontSize="13"
                  fill="#1F5E99"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  θ ≤ 5°
                </text>
              </svg>
              <span className="lv-mono" style={{ fontSize: "12px", color: "var(--accent)" }}>
                AFTER
              </span>
              <b style={{ fontSize: "17px" }}>처리 후 · 5° 이하</b>
              <span className="lv-cap">라디칼이 표면을 활성화해 물이 고르게 퍼짐</span>
            </div>
          </div>
        </div>
      </section>
      <section className="lv-section">
        <div className="lv-container">
          <div className="lv-section-head">
            <div>
              <span className="lv-eyebrow">Selected projects</span>
              <h2 className="lv-h2">현장에서 검증된 시공사례</h2>
            </div>
            <Link href="/projects" className="lv-btn lv-btn--line ">
              시공사례 전체보기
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
                className="lucide lucide-arrow-right"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
          </div>
          <div className="lv-case-grid">
            {featuredCases.map(c => (
              <Link key={c.id} href={`/projects/${c.id}`} className="lv-case-card">
                <img src={c.thumb} alt="" loading="lazy" />
                <span className="lv-meta-row">
                  <span>{c.cat}</span>
                  {c.badge && <span>{`· ${c.badge}`}</span>}
                </span>
                <h3>{c.title}</h3>
                <span className="lv-result">{c.result}</span>{" "}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="lv-section lv-section--stone" style={{ padding: "80px 0" }}>
        <div className="lv-container">
          <div className="lv-section-head">
            <div>
              <span className="lv-eyebrow">Customers</span>
              <h2 className="lv-h2" style={{ fontSize: "26px" }}>
                {`${customers.length}개 기업·연구기관에 플라즈마 설비를 구축했습니다`}
              </h2>
            </div>
            <span className="lv-cap">고객사 로고는 게재 동의 후 교체 예정</span>
          </div>
          <div className="lv-customers">
            {customers.slice(0, HOME_CUSTOMERS).map(name => (
              <span key={name}>{name}</span>
            ))}
            {customers.length > HOME_CUSTOMERS && (
              <Link href="/about/customers">{`외 ${customers.length - HOME_CUSTOMERS}곳 전체 보기 →`}</Link>
            )}
          </div>
        </div>
      </section>
      <section className="lv-section">
        <div className="lv-container">
          <div className="lv-section-head">
            <div>
              <span className="lv-eyebrow">News &amp; insights</span>
              <h2 className="lv-h2">뉴스·자료</h2>
            </div>
            <Link href="/news" className="lv-btn lv-btn--line ">
              전체 글 보기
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
                className="lucide lucide-arrow-right"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
          </div>
          <div className="lv-news-grid">
            {latestPosts.map(p => (
              <Link key={p.id} href={`/news/${p.id}`} className="lv-news-card">
                <span className="lv-meta">
                  <span style={{ color: "var(--accent)" }}>{p.cat}</span>
                  <span>{p.date}</span>
                </span>
                <h3>{p.title}</h3>
              </Link>
            ))}
            <a
              href={company.youtube}
              target="_blank"
              rel="noreferrer"
              className="lv-news-card lv-news-card--dark"
            >
              <span className="lv-meta" style={{ color: "#C9C3B7" }}>
                {`YOUTUBE · ${company.youtube.split("/").pop()}`}
              </span>
              <h3>장비가 실제로 돌아가는 모습을 영상으로 확인하세요</h3>
              <span className="lv-cap">
                대기압 플라즈마 · 진공 플라즈마 · 바이오 · 생산자동화 영상
              </span>{" "}
            </a>
          </div>
        </div>
      </section>
      <section className="lv-container" style={{ paddingBottom: "96px" }}>
        <div className="lv-cta-band">
          <div>
            <h2 className="lv-h2" style={{ fontSize: "clamp(26px,3vw,34px)" }}>
              우리 공정에도 적용될까요?
            </h2>
            <p className="lv-p">
              처리하실 소재 샘플을 보내주시면 플라즈마 처리 후 접촉각을 측정해 결과를 보내드립니다.
              맞는 장비가 없다면 공정에 맞춰 새로 설계합니다.
            </p>
          </div>
          <div className="lv-actions">
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <Link href="/request" className="lv-btn lv-btn--dark ">
                샘플 테스트 신청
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
                  className="lucide lucide-arrow-right"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </Link>
              <Link href="/request" className="lv-btn lv-btn--line ">
                맞춤 설비 상담
              </Link>
            </div>
            <span className="lv-mono" style={{ fontSize: "14px", color: "var(--body)" }}>
              {`TEL ${company.tel} · ${company.email}`}
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
