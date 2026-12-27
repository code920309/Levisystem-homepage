/* 회사 정보 · 고객사 · 연혁 · 회사소개 글
   원본: kkk/js/data.js (LV.company, LV.customers, LV.history) + kkk/js/pages/about.js 의 posts 배열

   화면은 export 함수로만 읽습니다(함수는 모두 async). 관리자의 "사이트 설정"에서 바꿀 회사 정보,
   "일반 콘텐츠"에서 바꿀 고객사·연혁·회사소개 글이 여기 모여 있습니다.
   연혁과 고객사는 회사소개 본문과 홈 화면이 같은 배열을 씁니다(한 곳만 고치면 둘 다 바뀜).

   값 규칙: 반드시 있어야 하는 항목인데 자료가 없으면 "[확인 필요]" 문자열을 넣습니다. 임의로 만들어 넣지 않습니다. */

import { apiGet } from "@/lib/api";
import { DataError, createItem, updateItem, deleteItem } from "@/lib/store";
import KakaoMap from "@/components/KakaoMap";

const company = {
  name: "(주)리바이시스템",
  nameEn: "LEVI SYSTEM Co., Ltd.",
  ceo: "박종헌",
  bizNo: "135-86-28521",
  tel: "031-375-2784",
  fax: "0504-014-2784",
  sms: "010-9006-2784",
  email: "levi@levisystem.com",
  address: "경기도 수원시 권선구 오목천로152번길 40, 608호",
  youtube: "https://www.youtube.com/@levisystem",
  blog: "https://blog.naver.com/icewater00",
  founded: "2012",
};

/* 플라즈마 설비 구축 고객사 (회사소개서 2026). 순서대로 홈에는 앞 15곳, 회사소개에는 전체가 나옵니다. */
const customers = [
  "삼성전자",
  "LG디스플레이",
  "SK에너지",
  "LG전자",
  "효성",
  "BYD",
  "BIEL",
  "제노스",
  "루멘스",
  "노아닉스",
  "아이센스",
  "레티널",
  "솔베이",
  "파워로직스",
  "얼라인드제네틱스",
  "광주과학기술원",
  "나노종합기술원",
  "SD바이오센서",
  "한국화학연구원",
  "KAIST",
  "서울대학교",
  "POSTECH",
];

/* 연혁 (회사소개서 2023) [연도, 내용] — 최신순 */
const history = [
  ["2020", "중국 BIEL 플라즈마 15대 납품"],
  ["2019", "엔젯 EHD JET 인쇄 전처리 플라즈마 10대 납품"],
  ["2015", "베트남 삼성전자 SEVT 스마트폰 라인 플라즈마 15대 납품"],
  ["2014", "SMT 스크린 프린터 전처리 플라즈마 납품"],
  ["2013", "중국 BIEL 플라즈마 5대 납품"],
  ["2012", "H사 카메라 모듈 공정 플라즈마 5대 납품"],
  ["2012", "(주)리바이시스템 법인 설립"],
];

/* 회사소개 글. 필드: id(주소 /about/id) · cat · thumb · title · sum · lead · body(본문 JSX) */
const sections = [
  {
    id: "greeting",
    cat: "인사말·비전",
    thumb: "/images/hero-chamber.jpg",
    title: "기술은 현장의 문제를 해결할 때 완성됩니다",
    sum: "BEST SOLUTION PARTNER",
    lead: "2012년 수원에서 시작해, 제조 현장의 표면처리와 자동화 과제를 고객과 함께 풀어 왔습니다.",
    body: (
      <>
        <p>
          안녕하십니까. 리바이시스템은 플라즈마 기술을 기반으로 고객의 공정에 꼭 맞는 설비와
          솔루션을 제공합니다. 작은 공정 개선부터 생산라인 통합까지, 기술팀이 처음부터 끝까지
          함께하겠습니다.
        </p>
        <p>
          고객의 신뢰를 최우선으로 삼고, 검증된 기술과 책임 있는 실행으로 지속 가능한 제조 경쟁력을
          만들겠습니다.
        </p>
        <p style={{ fontWeight: "600", color: "var(--ink)" }}>대표이사 박종헌</p>
        <p className="lv-cap">대표 인사말은 초안입니다. 대표님 원고를 받는 대로 교체합니다.</p>
        <h2>비전</h2>
        <div className="lv-auto">
          <div className="lv-pane">
            <span className="lv-mono" style={{ fontSize: "12px", color: "var(--accent)" }}>
              VISION
            </span>
            <h3>Best Solution Partner</h3>
            <span className="lv-cap">고객 공정에 맞는 답을 찾는 설비 파트너</span>
          </div>
          <div className="lv-pane">
            <span className="lv-mono" style={{ fontSize: "12px", color: "var(--accent)" }}>
              MISSION
            </span>
            <h3>플라즈마 기술로 더 나은 생활을</h3>
            <span className="lv-cap">
              A better life through the application of plasma technology
            </span>
          </div>
          <div className="lv-pane">
            <span className="lv-mono" style={{ fontSize: "12px", color: "var(--accent)" }}>
              VALUE
            </span>
            <h3>계속 도전하고 개발합니다</h3>
            <span className="lv-cap">Continuously Challenging and Developing</span>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "history",
    cat: "연혁",
    thumb: "/images/prod-ar-conveyor.jpg",
    title: "연혁",
    sum: "2012 설립부터 해외 양산 라인 납품까지",
    lead: "카메라 모듈 공정 납품으로 시작해 국내외 양산 라인으로 넓혀 왔습니다.",
    body: (
      <>
        <div className="lv-timeline">
          {history.map(([year, text]) => (
            <div key={year + text}>
              <b>{year}</b>
              <span>{text}</span>
            </div>
          ))}
        </div>
        <p className="lv-cap">2021년 이후 실적은 확인 후 추가합니다.</p>
      </>
    ),
  },
  {
    id: "capability",
    cat: "사업 역량·조직",
    thumb: "/images/fa-cad.jpg",
    title: "설계부터 기술지원까지 한 팀이 맡습니다",
    sum: "설계부터 기술지원까지 한 팀에서",
    lead: "플라즈마 소스·전원, 기구설계, 제어설계를 모두 사내에서 다루기 때문에 요구사항이 바뀌어도 빠르게 대응합니다.",
    body: (
      <>
        <h2>진행 방식</h2>
        <div className="lv-steps">
          <span style={{ display: "contents" }}>
            <div className="lv-pane" style={{ flex: "1 1 140px" }}>
              <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
                1
              </span>
              <h3>요구사항 확인</h3>
              <span className="lv-cap">소재·처리 폭·라인 속도·설치 공간</span>
            </div>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <div className="lv-pane" style={{ flex: "1 1 140px" }}>
              <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
                2
              </span>
              <h3>설계</h3>
              <span className="lv-cap">3D CAD 기구설계, PLC·HMI 제어설계</span>
            </div>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <div className="lv-pane" style={{ flex: "1 1 140px" }}>
              <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
                3
              </span>
              <h3>제작</h3>
              <span className="lv-cap">플라즈마 소스·전원·이송 조립</span>
            </div>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <div className="lv-pane" style={{ flex: "1 1 140px" }}>
              <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
                4
              </span>
              <h3>납품·설치</h3>
              <span className="lv-cap">상위 장비 CC-Link 연동, 시운전</span>
            </div>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <div className="lv-pane" style={{ flex: "1 1 140px" }}>
              <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
                5
              </span>
              <h3>기술지원</h3>
              <span className="lv-cap">조건 최적화, 유지보수</span>
            </div>
          </span>
        </div>
        <h2>조직</h2>
        <div className="lv-org">
          <div className="lv-org-node">대표이사 (CEO)</div>
          <div className="lv-org-line"></div>
          <div className="lv-org-row">
            <div>
              <b>마케팅</b>
              <span className="lv-cap">마케팅 · 국내 에이전트 2명 · 해외 에이전트 1명</span>
            </div>
            <div>
              <b>경영지원</b>
              <span className="lv-cap">경영 · 관리</span>
            </div>
            <div>
              <b>개발</b>
              <span className="lv-cap">기구설계 · 제어설계</span>
            </div>
          </div>
        </div>
        <p className="lv-cap">세부 팀명과 인원은 확인 후 반영합니다.</p>
      </>
    ),
  },
  {
    id: "customers",
    cat: "고객사·개발 실적",
    thumb: "/images/dev-vac-multi.jpg",
    title: "고객사와 플라즈마 유형별 개발 실적",
    sum: `${customers.length}개 기업·연구기관, 16가지 개발 유형`,
    lead: "대기업 양산 라인부터 대학·국책 연구기관의 연구 설비까지 플라즈마 설비를 구축했습니다.",
    body: (
      <>
        <h2>플라즈마 설비 구축 고객사</h2>
        <div className="lv-customers">
          {customers.map(name => (
            <span key={name}>{name}</span>
          ))}
        </div>
        <p className="lv-cap">고객사 로고는 게재 동의를 받은 뒤 교체합니다.</p>
        <h2>플라즈마 유형별 개발 실사례</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(min(150px,100%),1fr))",
            gap: "14px",
          }}
        >
          <figure className="lv-fig">
            <img
              src="/images/dev-vac-large.jpg"
              alt="진공 · 대형 챔버"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>진공 · 대형 챔버 — 연구·파일럿 공정용 표면 활성화</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-vac-multi.jpg"
              alt="진공 · 다단 챔버"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>진공 · 다단 챔버 — 대량 표면 처리 공정</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-vac-single.jpg"
              alt="진공 · 싱글 챔버"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>진공 · 싱글 챔버 — 웨이퍼·기판 정밀 공정</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-vac-rie.jpg"
              alt="진공 · RIE/ICP"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>진공 · RIE/ICP — 반도체 미세 패턴 식각 공정</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-ap-jet.jpg"
              alt="대기압 · Jet"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>대기압 · Jet — 포인트 표면 활성화</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-ap-jetauto.jpg"
              alt="대기압 · Jet 자동화"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>대기압 · Jet 자동화 — 로봇 연동 생산라인 처리</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-ap-argon.jpg"
              alt="대기압 · 아르곤"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>대기압 · 아르곤 — 생산 인라인 롤러 타입</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-ap-oled.jpg"
              alt="대기압 · OLED 인라인"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>대기압 · OLED 인라인 — 디스플레이 연속 표면 활성화</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-r2r.jpg"
              alt="특수 · Roll-to-Roll"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>특수 · Roll-to-Roll — 필름 연속 생산 전처리</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-spray.jpg"
              alt="특수 · Spray"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>특수 · Spray — 대면적 고속 표면 활성화</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-rotary.jpg"
              alt="특수 · Rotary"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>특수 · Rotary — 원통·입체 형상 균일 처리</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-multiclean.jpg"
              alt="특수 · 다단 Cleaner"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>특수 · 다단 Cleaner — 표면 세정 및 활성화</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-labchip.jpg"
              alt="특수 · Lab on a Chip"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>특수 · Lab on a Chip — 바이오·미세유체 칩 접합</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-implant.jpg"
              alt="특수 · 임플란트"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>특수 · 임플란트 — 생체적합성 개선</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-lowtemp.jpg"
              alt="특수 · 저온 플라즈마"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>특수 · 저온 플라즈마 — 민감 소재 처리</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-skin.jpg"
              alt="특수 · 피부관리"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>특수 · 피부관리 — 저온 플라즈마 케어</figcaption>
          </figure>
        </div>
      </>
    ),
  },
  {
    id: "certificates",
    cat: "인증·특허·언론",
    thumb: "/images/cert-ce.jpg",
    title: "인증·특허와 언론보도",
    sum: "벤처기업 확인 · CE · 특허 · 언론보도",
    lead: "기술력을 인정받은 인증과 특허, 언론에 소개된 기사를 모았습니다.",
    body: (
      <>
        <h2>인증·특허</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(min(160px,100%),1fr))",
            gap: "14px",
          }}
        >
          <figure className="lv-fig">
            <img
              src="/images/cert-venture.jpg"
              alt="벤처기업확인서"
              loading="lazy"
              className="is-contain"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>벤처기업확인서 (기술보증기금)</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/cert-ce.jpg"
              alt="CE 인증서"
              loading="lazy"
              className="is-contain"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>CE 적합성 인증 (TÜV)</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/cert-patent1.jpg"
              alt="특허증"
              loading="lazy"
              className="is-contain"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>특허증 — 명칭 확인 후 기재</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/cert-patent2.jpg"
              alt="특허증"
              loading="lazy"
              className="is-contain"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>특허증 — 명칭 확인 후 기재</figcaption>
          </figure>
        </div>
        <p className="lv-cap">고해상도 스캔본을 받는 대로 교체합니다.</p>
        <h2>언론보도</h2>
        <div className="lv-auto lv-auto--wide">
          <figure className="lv-fig">
            <img
              src="/images/press-asiae.jpg"
              alt="아시아경제 기사 지면"
              loading="lazy"
              className="is-contain"
              style={{ aspectRatio: "4/3" }}
            />
            <figcaption>아시아경제 · 플라즈마 피부재생기, 美 독점 깬 사나이</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/press-magazine.jpg"
              alt="잡지 기사 지면"
              loading="lazy"
              style={{ aspectRatio: "4/3" }}
            />
            <figcaption>기업나라 · 리바이시스템 소개 기사</figcaption>
          </figure>
        </div>
      </>
    ),
  },
  {
    id: "location",
    cat: "오시는 길",
    thumb: "/images/vac-interior.jpg",
    title: "오시는 길",
    sum: "경기도 수원시 권선구",
    lead: "샘플 접수와 방문 상담은 아래 주소로 연락 후 방문해 주세요.",
    body: (
      <>
        <KakaoMap
          address="경기도 수원시 권선구 오목천로152번길 40"
          label="(주)리바이시스템"
          fallback={
            <div className="lv-map" role="img" aria-label="지도 자리">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-map-pin"
              >
                <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <b style={{ color: "var(--ink)" }}>경기도 수원시 권선구 오목천로152번길 40, 608호</b>
              <span>카카오맵·네이버 지도 삽입 자리</span>
            </div>
          }
        />
        <div className="lv-auto">
          <div className="lv-pane">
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
              className="lucide lucide-map-pin"
            >
              <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <b>주소</b>
            <span className="lv-cap">경기도 수원시 권선구 오목천로152번길 40, 608호</span>
          </div>
          <div className="lv-pane">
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
              className="lucide lucide-phone"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            <b>전화</b>
            <span className="lv-mono" style={{ fontSize: "14px" }}>
              031-375-2784
            </span>
            <span className="lv-cap">문자 010-9006-2784</span>
          </div>
          <div className="lv-pane">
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
              className="lucide lucide-printer"
            >
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" />
              <rect x="6" y="14" width="12" height="8" rx="1" />
            </svg>
            <b>팩스</b>
            <span className="lv-mono" style={{ fontSize: "14px" }}>
              0504-014-2784
            </span>
          </div>
          <div className="lv-pane">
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
              className="lucide lucide-mail"
            >
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            <b>이메일</b>
            <span className="lv-mono" style={{ fontSize: "14px" }}>
              levi@levisystem.com
            </span>
          </div>
        </div>
        <p className="lv-cap">
          대중교통·주차 안내와 샘플 접수 주소(본사와 다를 경우)는 확인 후 추가합니다.
        </p>
      </>
    ),
  },
];

/** 회사 정보(상호·대표·전화·팩스·이메일·주소·SNS).
    DB(site_setting 의 company)에 있는 칸은 DB 값을, 없는 칸은 위 company 값을 씁니다.
    푸터가 모든 페이지에 있어서, API 가 꺼져 있어도 오류 대신 위 값으로 그립니다. */
export async function getCompany() {
  try {
    return { ...company, ...(await apiGet("/company")) };
  } catch (error) {
    console.error("회사 정보를 읽지 못해 기본값을 씁니다.", error);
    return { ...company };
  }
}

/** 고객사 이름 목록 */
export async function getCustomers() {
  return [...customers];
}

/** 연혁 [연도, 내용] 목록 */
export async function getHistory() {
  return history.map(h => [...h]);
}

/** 회사소개 글 목록(배열 순서 = 목록·이전/다음 순서) */
export async function getAboutSections() {
  return [...sections];
}

/** 회사소개 글 하나. 없으면 null */
export async function getAboutSection(id) {
  return sections.find(s => s.id === id) ?? null;
}

/* ───────── 만들기·고치기·지우기 (규칙: src/lib/store.js) ─────────
   주의: 회사소개의 "연혁"·"고객사" 글은 본문과 요약을 파일을 읽을 때 한 번만 만듭니다.
   아래 함수로 연혁·고객사를 바꾸면 홈 화면에는 반영되지만, 그 두 글의 본문·요약은 바뀌지 않습니다. */

function text(v) {
  return typeof v === "string" ? v.trim() : "";
}

/* 회사 정보 — 하나뿐이라 고치기만 있습니다 */

/** 회사 정보 고치기. patch 에 보낸 필드만 바뀝니다. 없는 필드 이름이 오면 DataError. 반환: 고친 회사 정보 */
export async function updateCompany(patch = {}) {
  for (const key of Object.keys(patch)) {
    if (!(key in company)) throw new DataError("VALIDATION_FAILED", `회사 정보에 ${key} 칸은 없습니다.`);
  }
  Object.assign(company, patch);
  return { ...company };
}

/* 고객사 — 이름 배열이라 이름으로 찾습니다. 배열 순서 = 화면 순서(홈에는 앞 15곳) */

function checkCustomerName(name, except) {
  if (!text(name)) throw new DataError("VALIDATION_FAILED", "고객사 이름을 입력해 주세요.");
  if (customers.some(c => c === text(name) && c !== except)) {
    throw new DataError("CONFLICT", `"${text(name)}" 은 이미 있는 고객사입니다.`);
  }
}

/** 고객사 추가. options.at = 넣을 자리(없으면 끝). 이름이 비었거나 겹치면 DataError. 반환: 고객사 목록 */
export async function createCustomer(name, options = {}) {
  checkCustomerName(name);
  const at = Number.isInteger(options.at)
    ? Math.min(Math.max(options.at, 0), customers.length)
    : customers.length;
  customers.splice(at, 0, text(name));
  return [...customers];
}

/** 고객사 이름 바꾸기. 반환: 고객사 목록, 없는 이름이면 null */
export async function updateCustomer(name, newName) {
  const i = customers.indexOf(name);
  if (i === -1) return null;
  checkCustomerName(newName, name);
  customers[i] = text(newName);
  return [...customers];
}

/** 고객사 지우기. 반환: 지웠으면 true, 없으면 false */
export async function deleteCustomer(name) {
  const i = customers.indexOf(name);
  if (i === -1) return false;
  customers.splice(i, 1);
  return true;
}

/* 연혁 — [연도, 내용] 배열이라 순번(index, getHistory() 결과의 순서)으로 찾습니다.
   최신순을 지키도록 연도에 맞는 자리에 넣습니다(같은 해는 새 항목이 위). */

function checkHistory(year, content) {
  if (!/^\d{4}$/.test(text(year))) throw new DataError("VALIDATION_FAILED", "연도는 네 자리 숫자로 입력해 주세요.");
  if (!text(content)) throw new DataError("VALIDATION_FAILED", "연혁 내용을 입력해 주세요.");
}

function insertHistory(entry) {
  const i = history.findIndex(([y]) => y <= entry[0]);
  history.splice(i === -1 ? history.length : i, 0, entry);
}

/** 연혁 추가. { year: "2024", text: "…" }. 반환: 연혁 목록([연도, 내용] 배열) */
export async function createHistory({ year, text: content } = {}) {
  checkHistory(year, content);
  insertHistory([text(year), text(content)]);
  return history.map(h => [...h]);
}

/** 연혁 고치기. patch = { year?, text? }. 연도가 바뀌면 자리도 옮깁니다. 반환: 연혁 목록, 없는 순번이면 null */
export async function updateHistory(index, patch = {}) {
  const old = history[index];
  if (!old) return null;
  const year = patch.year ?? old[0];
  const content = patch.text ?? old[1];
  checkHistory(year, content);
  history.splice(index, 1);
  if (text(year) === old[0]) history.splice(index, 0, [old[0], text(content)]);
  else insertHistory([text(year), text(content)]);
  return history.map(h => [...h]);
}

/** 연혁 지우기. 반환: 지웠으면 true, 없는 순번이면 false */
export async function deleteHistory(index) {
  if (!history[index]) return false;
  history.splice(index, 1);
  return true;
}

/* 회사소개 글 */
const ABOUT_REQUIRED = ["cat", "title"];

/** 회사소개 글 만들기. data = 위 sections 필드 모양. options.at = 넣을 자리(없으면 끝). 반환: 만든 글 */
export async function createAboutSection(data, options = {}) {
  return createItem(sections, data, { required: ABOUT_REQUIRED, at: options.at });
}

/** 회사소개 글 고치기. patch 에 보낸 필드만 바뀝니다. 반환: 고친 글, 없으면 null */
export async function updateAboutSection(id, patch) {
  return updateItem(sections, id, patch, { required: ABOUT_REQUIRED });
}

/** 회사소개 글 지우기. 반환: 지웠으면 true, 없으면 false */
export async function deleteAboutSection(id) {
  return deleteItem(sections, id);
}
