/* 홈 (원본: kkk/index.html 의 <main> 안쪽)
   적용사례 카드·고객사·뉴스 카드·연락처는 src/data/ 함수로 읽습니다.
   사업 분야·적용 공정·원리 설명은 홈 화면 문구라 이 파일에 둡니다. */
import { ArrowRight } from "@/components/icons";
import HeroCarousel from "@/components/HeroCarousel";
import HomeReveal from "@/components/HomeReveal";
import { heroSlides } from "@/data/heroSlides";
import Image from "next/image";
import Link from "next/link";
import { getCases } from "@/data/cases";
import { getCompany, getCustomers } from "@/data/company";
import { getPosts } from "@/data/posts";
import { createPageMetadata } from "@/lib/seo";

const homeTitle = "리바이시스템 | 플라즈마 표면처리·자동화 설비";
const homeDescription =
  "리바이시스템은 대기압·진공 플라즈마 표면처리 설비와 바이오·생산자동화 설비를 설계·제작합니다. 반도체 패키징, 디스플레이, PCB·FPCB 공정 맞춤 장비.";

export const metadata = {
  ...createPageMetadata({ title: homeTitle, description: homeDescription, path: "/" }),
  title: { absolute: homeTitle },
};

/* 홈에 보이는 개수: 뉴스 카드, 고객사 이름 (나머지는 "외 N곳 전체 보기") */
const HOME_POSTS = 2;
const HOME_CUSTOMERS = 15;

/* 1·2·3열 카드 폭에 맞는 이미지를 내려받아 원본 사진 세 장의 전송량을 줄입니다. */
function HomeCardPhoto({ src, alt }) {
  if (!src) return null;
  return (
    <Image
      src={src}
      alt={alt}
      width={1448}
      height={1086}
      // 배포 환경의 Next 이미지 최적화가 상대경로 rewrite를 내부에서 다시 해석하지 못할 수 있어 원본을 직접 불러옵니다.
      unoptimized
      sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, (max-width: 1320px) 33vw, 406px"
      style={{ height: "auto" }}
    />
  );
}

/* 원본 폭이 다른 두 사진을 같은 비율의 칸에 맞춰 각도 표기를 자르지 않고 나란히 비교합니다. */
function ContactAnglePhoto({ src, alt, width }) {
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={704}
      unoptimized
      sizes="(max-width: 520px) 100vw, (max-width: 1023px) 50vw, 280px"
    />
  );
}

export default async function HomePage() {
  const [featuredCases, posts, customers, company] = await Promise.all([
    getCases({ featured: true }),
    getPosts(),
    getCustomers(),
    getCompany(),
  ]);
  const latestPosts = posts.slice(0, HOME_POSTS);

  return (
    <HomeReveal>
      <section className="lv-hero">
        <div className="lv-container">
          <h1 className="lv-hero-title">공정에 맞춰 설계하는 플라즈마 표면처리 설비</h1>
          <HeroCarousel slides={heroSlides} />
          <div className="lv-hero-links">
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
                <span data-en="View applications">적용사례 보기</span>
              </Link>
            </div>
            <p className="lv-cap">
              샘플을 보내주시면 플라즈마 처리 후 접촉각 측정 결과를 보내드립니다.
            </p>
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
              <HomeCardPhoto src="/images/business/plasma.png" alt="정밀 이송 트랙 위의 원뿔형 금속 헤드" />
              <div>
                <span className="lv-mono">
                  01 · PLASMA SYSTEMS
                </span>
                <h3>플라즈마 시스템</h3>
                <p className="lv-p">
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
              <HomeCardPhoto src="/images/business/bio.png" alt="시약 용기 위에 정렬된 자동 분주 노즐" />
              <div>
                <span className="lv-mono">
                  02 · BIO SYSTEMS
                </span>
                <h3>바이오 시스템</h3>
                <p className="lv-p">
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
              <HomeCardPhoto src="/images/business/automation.png" alt="클린룸 정밀 장비의 이송 스테이지와 구동 모터" />
              <div>
                <span className="lv-mono">
                  03 · PRODUCTION AUTOMATION
                </span>
                <h3>생산자동화 시스템</h3>
                <p className="lv-p">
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
      <section className="lv-section lv-section--stone lv-technology">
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
          <div className="lv-angle-comparison">
            <div>
              <ContactAnglePhoto
                src="/images/contact-angle-before.png"
                alt="처리 전 표면에 둥글게 맺힌 물방울, 접촉각 90도 초과"
                width={1437}
              />
              <span className="lv-mono">
                BEFORE
              </span>
              <b>처리 전 · 90° 초과</b>
              <span className="lv-cap">오염물 때문에 물을 밀어내는 소수성 표면</span>
            </div>
            <div>
              <ContactAnglePhoto
                src="/images/contact-angle-after.png"
                alt="처리 후 표면에 얇게 퍼진 물방울, 접촉각 5도 이하"
                width={1457}
              />
              <span className="lv-mono">
                AFTER
              </span>
              <b>처리 후 · 5° 이하</b>
              <span className="lv-cap">라디칼이 표면을 활성화해 물이 고르게 퍼짐</span>
            </div>
          </div>
        </div>
      </section>
      <section className="lv-section">
        <div className="lv-container">
          <div className="lv-section-head">
            <div>
              <span className="lv-eyebrow">Selected applications</span>
              <h2 className="lv-h2">현장에서 검증된 적용사례</h2>
            </div>
            <Link href="/projects" className="lv-btn lv-btn--line ">
              적용사례 전체보기 <ArrowRight size={16} hidden />
            </Link>
          </div>
          <div className="lv-case-grid">
            {featuredCases.map(c => (
              <Link key={c.id} href={`/projects/${c.id}`} className="lv-case-card">
                <HomeCardPhoto src={c.homePhoto?.src ?? c.thumb} alt={c.homePhoto?.alt ?? ""} />
                <div className="lv-case-content">
                  <span className="lv-meta-row">
                    <span>{c.cat}</span>
                    {c.badge && <span>{c.badge}</span>}
                  </span>
                  <h3>{c.title}</h3>
                  <span className="lv-result">
                    {c.result}
                    <ArrowRight size={18} hidden />
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <p className="lv-cap lv-case-note">
            이미지는 공정 예시입니다. 실제 현장 사진은 각 적용사례에서 확인하실 수 있습니다.
          </p>
        </div>
      </section>
      <section className="lv-section lv-section--stone lv-home-customers">
        <div className="lv-container">
          <div className="lv-section-head">
            <div>
              <span className="lv-eyebrow">Customers</span>
              <h2 className="lv-h2">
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
              <span className="lv-meta">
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
      <section className="lv-container lv-home-contact">
        <div className="lv-cta-band">
          <div>
            <h2 className="lv-h2">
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
            <span className="lv-mono">
              {`TEL ${company.tel} · ${company.email}`}
            </span>
          </div>
        </div>
      </section>
    </HomeReveal>
  );
}
