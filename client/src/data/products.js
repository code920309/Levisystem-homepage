/* 제품 데이터
   원본: kkk/js/pages/products.js 의 posts 배열 (본문 html → JSX)

   화면은 이 파일의 배열을 직접 읽지 않고 아래 export 함수로만 읽습니다.
   나중에 관리자(CMS)에서 등록·수정하게 되면 함수 안쪽만 API·DB 호출로 바꾸면 됩니다.
   그래서 지금 데이터가 파일 안에 있어도 함수는 모두 async 입니다(부르는 쪽은 await).

   필드
   id(주소 /products/id) · cat(분류) · title · date · thumb(목록 사진) · sum(목록 요약) · lead(본문 첫 문단)
   badge(선택, 방식 표시) · body(본문 JSX)
   facets(목록 조건 거르기용) { method: 처리 방식, width: 처리 폭 구간, gas: 사용 가스 }
     값은 "전 제품 비교"(compare) 글의 표에서 옮겼습니다. 표에 없는 제품·칸은 "[확인 필요]" 입니다.
     처리 폭 구간: 표의 폭이 300mm 이하면 "300mm 이하", 넘으면 "300mm 초과", 범위가 걸치면 둘 다
       (N₂ DBD 1–4,000mm → 둘 다 · LCD-1500P 최대 2,000mm → 초과 · V-600 전극 519mm → 초과)
   값 규칙
   - 반드시 있어야 하는 항목인데 자료가 없으면 "[확인 필요]" 문자열을 넣습니다. 임의로 만들어 넣지 않습니다.
   - null 은 "이 글에는 해당 없음"입니다(예: 비교표 글의 배지). 화면에 표시하지 않습니다.
   - 본문 안의 "확인 필요", "[ … ]" 표시는 원본에서 아직 자료를 받지 못한 자리입니다. */

import Link from "next/link";

import { fetchContent, fetchContents } from "@/lib/api";
import { filterItems } from "@/lib/filters";
import { createItem, updateItem, deleteItem } from "@/lib/store";

/* 분류 칩 순서 (첫 항목 "전체") */
const categories = ["전체", "플라즈마 시스템", "바이오 시스템", "생산자동화 시스템"];

/* 조건 거르기 묶음 (key = 주소 검색어 이름 · options = facets 에 쓰는 값) */
// const facetGroups = [
//   { key: "method", label: "처리 방식", options: ["Ar 대기압", "N₂ DBD", "Jet", "진공"] },
//   { key: "width", label: "처리 폭", options: ["포인트", "300mm 이하", "300mm 초과"] },
//   { key: "gas", label: "가스", options: ["Ar", "O₂", "N₂", "CF₄", "CDA"] },
// ];

/* 화면은 이제 DB(server API)를 읽습니다. 아래 products 배열은 화면에 나오지 않으며, DB 로 옮길 원본으로만 남겨 둡니다.
   맨 아래 만들기·고치기·지우기 함수도 이 배열만 바꾸므로 화면·DB 에 반영되지 않습니다. */
const products = [
  {
    id: "compare",
    badge: null,
    cat: "전체 비교",
    date: "2026.11.25",
    thumb: "/images/vac-interior.jpg",
    title: "전 제품 한눈에 비교",
    sum: "방식 · 처리 폭 · 가스 · 전원",
    facets: null,
    lead: "대기압 Ar·N₂, 플라즈마 제트, 진공 플라즈마, 바이오·생산자동화 설비까지 한 표로 비교했습니다. 맞는 장비가 없으면 공정에 맞춰 새로 설계합니다.",
    body: (
      <>
        <div className="lv-auto">
          <Link
            style={{ gap: "10px", padding: "16px" }}
            href="/products/lcd-1500p"
            className="lv-pane"
          >
            <img
              src="/images/prod-ar-conveyor.jpg"
              alt=""
              style={{
                width: "100%",
                aspectRatio: "4/3",
                objectFit: "cover",
                borderRadius: "10px",
                background: "#fff",
              }}
            />
            <b>Ar 대기압</b>
            <span className="lv-cap">정밀 세정·활성화</span>
          </Link>
          <Link
            style={{ gap: "10px", padding: "16px" }}
            href="/products/n2-dbd"
            className="lv-pane"
          >
            <img
              src="/images/prod-n2-unit.jpg"
              alt=""
              style={{
                width: "100%",
                aspectRatio: "4/3",
                objectFit: "cover",
                borderRadius: "10px",
                background: "#fff",
              }}
            />
            <b>N₂ DBD 대기압</b>
            <span className="lv-cap">대면적 인라인</span>
          </Link>
          <Link
            style={{ gap: "10px", padding: "16px" }}
            href="/products/plasma-jet"
            className="lv-pane"
          >
            <img
              src="/images/prod-jet.jpg"
              alt=""
              style={{
                width: "100%",
                aspectRatio: "4/3",
                objectFit: "cover",
                borderRadius: "10px",
                background: "#fff",
              }}
            />
            <b>Plasma Jet</b>
            <span className="lv-cap">포인트·입체 형상</span>
          </Link>
          <Link
            style={{ gap: "10px", padding: "16px" }}
            href="/products/vacuum"
            className="lv-pane"
          >
            <img
              src="/images/prod-v900.jpg"
              alt=""
              style={{
                width: "100%",
                aspectRatio: "4/3",
                objectFit: "cover",
                borderRadius: "10px",
                background: "#fff",
              }}
            />
            <b>진공 플라즈마</b>
            <span className="lv-cap">배치 정밀 처리</span>
          </Link>
          <Link
            style={{ gap: "10px", padding: "16px" }}
            href="/products/bio-automation"
            className="lv-pane"
          >
            <img
              src="/images/dev-labchip.jpg"
              alt=""
              style={{
                width: "100%",
                aspectRatio: "4/3",
                objectFit: "cover",
                borderRadius: "10px",
                background: "#fff",
              }}
            />
            <b>바이오 시스템</b>
            <span className="lv-cap">진단시약·실링</span>
          </Link>
          <Link
            style={{ gap: "10px", padding: "16px" }}
            href="/products/fa-custom"
            className="lv-pane"
          >
            <img
              src="/images/fa-cad.jpg"
              alt=""
              style={{
                width: "100%",
                aspectRatio: "4/3",
                objectFit: "cover",
                borderRadius: "10px",
                background: "#fff",
              }}
            />
            <b>생산자동화</b>
            <span className="lv-cap">맞춤 설계·제작</span>
          </Link>
        </div>
        <h2>한눈에 비교</h2>
        <div className="lv-table-wrap">
          <table className="lv-table" style={{ minWidth: "760px" }}>
            <thead>
              <tr>
                <th>제품</th>
                <th>방식</th>
                <th>처리 폭</th>
                <th>가스</th>
                <th>전원</th>
                <th>주요 용도</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <Link href="/products/lcd-1500p">LCD-1500P</Link>
                </td>
                <td>Ar 대기압 · 컨베이어</td>
                <td className="lv-mono">최대 2,000mm</td>
                <td>Ar·O₂·N₂ (3ch)</td>
                <td className="lv-mono">RF 13.56MHz</td>
                <td>대면적 글라스 세정·활성화</td>
              </tr>
              <tr>
                <td>
                  <Link href="/products/ar-stage">Ar 스테이지형</Link>
                </td>
                <td>Ar 대기압 · 스테이지</td>
                <td className="lv-mono">300mm</td>
                <td>Ar·O₂ (2ch)</td>
                <td className="lv-mono">RF 13.56MHz</td>
                <td>소형 기판·셀 단위 처리</td>
              </tr>
              <tr>
                <td>
                  <Link href="/products/pla-100">PLA-100</Link>
                </td>
                <td>Ar 대기압 · 라운드 컨베이어</td>
                <td className="lv-mono">30–300mm</td>
                <td>Ar·O₂·N₂ (3ch)</td>
                <td className="lv-mono">RF 13.56MHz</td>
                <td>와이어 본딩·다이 어태치 전처리</td>
              </tr>
              <tr>
                <td>
                  <Link href="/products/smt-p300">SMT-P300</Link>
                </td>
                <td>Ar 대기압 · 라운드 컨베이어</td>
                <td className="lv-mono">300mm</td>
                <td>Ar·O₂·N₂·CF₄ (4ch)</td>
                <td className="lv-mono">RF 13.56MHz</td>
                <td>스크린 프린터·다이 어태치 전처리</td>
              </tr>
              <tr>
                <td>
                  <Link href="/products/n2-dbd">N₂ DBD 시리즈</Link>
                </td>
                <td>N₂ 대기압 DBD · 인라인</td>
                <td className="lv-mono">1–4,000mm</td>
                <td>N₂·CDA</td>
                <td className="lv-mono">AC HV · 10W–15kW</td>
                <td>대면적 글라스·필름 연속 처리</td>
              </tr>
              <tr>
                <td>
                  <Link href="/products/plasma-jet">Plasma Jet · 3D Jet</Link>
                </td>
                <td>대기압 Jet</td>
                <td>포인트</td>
                <td>확인 필요</td>
                <td>확인 필요</td>
                <td>국부·입체 형상 처리</td>
              </tr>
              <tr>
                <td>
                  <Link href="/products/vacuum">V-600 / V-900</Link>
                </td>
                <td>진공 · 챔버</td>
                <td className="lv-mono">전극 519×320mm (V-600)</td>
                <td>Ar·O₂</td>
                <td className="lv-mono">RF 1,000W</td>
                <td>배치 정밀 처리·연구</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="lv-cap">‘확인 필요’ 항목은 사양서를 받는 대로 채웁니다.</p>
      </>
    ),
  },
  {
    id: "lcd-1500p",
    cat: "플라즈마 시스템",
    badge: "Ar 대기압",
    date: "2026.11.25",
    thumb: "/images/prod-ar-conveyor.jpg",
    title: "LCD-1500P 컨베이어형 대기압 플라즈마",
    sum: "최대 2,000mm · RF 13.56MHz",
    facets: { method: ["Ar 대기압"], width: ["300mm 초과"], gas: ["Ar", "O₂", "N₂"] },
    lead: "넓은 LCD 글라스를 이송하며 연속으로 세정하고 활성화하는 인라인 대기압 플라즈마 장비입니다.",
    body: (
      <>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "stretch" }}>
          <div style={{ flex: "1 1 300px", minWidth: "0" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <figure className="lv-fig">
                <img
                  src="/images/prod-ar-conveyor.jpg"
                  alt="컨베이어형 처리부"
                  loading="lazy"
                  style={{ aspectRatio: "4/3" }}
                />
              </figure>
              <figure className="lv-fig">
                <img
                  src="/images/prod-lcd1500p.jpg"
                  alt="LCD-1500P 장비 외관"
                  loading="lazy"
                  className="is-contain"
                  style={{ aspectRatio: "19/10" }}
                />
              </figure>
            </div>
          </div>
          <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>1,500mm</strong>
              <span className="lv-cap">LCD-1500P 처리 폭 · 시스템 최대 2,000mm</span>
            </div>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>≤ 5°</strong>
              <span className="lv-cap">Bare Glass 접촉각 · 60mm/s</span>
            </div>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>3ch MFC</strong>
              <span className="lv-cap">Ar · O₂ · N₂ 자동 유량 제어</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <Link href="/request" className="lv-btn lv-btn--dark lv-btn--sm ">
                견적 문의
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
              <Link href="/technology/downloads" className="lv-btn lv-btn--line lv-btn--sm ">
                카탈로그
              </Link>
            </div>
          </div>
        </div>
        <h2>이런 공정에 씁니다</h2>
        <div className="lv-tags">
          <span>TFT 글라스 초기 세정</span>
          <span>C/F·OC 글라스 세정</span>
          <span>R·G·B 패터닝 전 세정</span>
          <span>PI 코팅 전 셀 세정</span>
          <span>OLED·박막 태양전지 필름</span>
        </div>
        <h2>특징</h2>
        <div className="lv-auto">
          <div className="lv-pane">
            <h3>인라인 연속 처리</h3>
            <span className="lv-cap">
              넓은 LCD 글라스를 이송하며 세정과 표면 활성화를 연속으로 처리해 생산성이 높습니다.
            </span>
          </div>
          <div className="lv-pane">
            <h3>적은 공간, 낮은 운용비</h3>
            <span className="lv-cap">
              설치 공간과 운용 비용이 적고, 기존 건식 방식보다 세정 효율과 가격 경쟁력이 높습니다.
            </span>
          </div>
          <div className="lv-pane">
            <h3>쉬운 확장과 정비</h3>
            <span className="lv-cap">
              1,000–1,500mm로 폭을 넓히기 쉽고, 전극 최적화 설계로 설치와 유지보수가 간단합니다.
            </span>
          </div>
        </div>
        <h2>사양</h2>
        <div className="lv-table-wrap">
          <table className="lv-table">
            <tbody>
              <tr>
                <th scope="row">플라즈마 전원</th>
                <td>
                  <span className="lv-mono">RF Power &amp; Matcher · 13.56MHz</span>
                </td>
              </tr>
              <tr>
                <th scope="row">플라즈마 크기</th>
                <td>
                  <span className="lv-mono">최대 2,000mm</span>
                </td>
              </tr>
              <tr>
                <th scope="row">시스템 구성</th>
                <td>LCD 글라스 이송 장치</td>
              </tr>
              <tr>
                <th scope="row">제어</th>
                <td>PLC · 컬러 터치스크린 자동 제어</td>
              </tr>
              <tr>
                <th scope="row">공정 가스</th>
                <td>
                  <span className="lv-mono">Ar, O₂, N₂ · 3채널 MFC</span>
                </td>
              </tr>
              <tr>
                <th scope="row">입력 전원</th>
                <td>
                  <span className="lv-mono">AC 220V · 3상 · 50/60Hz</span>
                </td>
              </tr>
              <tr>
                <th scope="row">처리 성능</th>
                <td>
                  <span className="lv-mono">Bare Glass &lt;5° · RGB C/F &lt;15° (60mm/s)</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    id: "ar-stage",
    cat: "플라즈마 시스템",
    badge: "Ar 대기압",
    date: "2026.11.25",
    thumb: "/images/prod-ar-stage.jpg",
    title: "Ar 대기압 플라즈마 스테이지형",
    sum: "300mm · Ar/O₂ 2ch",
    facets: { method: ["Ar 대기압"], width: ["300mm 이하"], gas: ["Ar", "O₂"] },
    lead: "스테이지 위 시료를 플라즈마 헤드 아래로 지나가게 하는 소형·공정 개발용 장비입니다.",
    body: (
      <>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "stretch" }}>
          <div style={{ flex: "1 1 300px", minWidth: "0" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <figure className="lv-fig">
                <img
                  src="/images/prod-ar-stage.jpg"
                  alt="스테이지형 장비 전체"
                  loading="lazy"
                  style={{ aspectRatio: "3/4" }}
                />
              </figure>
              <figure className="lv-fig">
                <img
                  src="/images/prod-ar-stage2.jpg"
                  alt="스테이지형 장비 측면"
                  loading="lazy"
                  style={{ aspectRatio: "3/4" }}
                />
              </figure>
            </div>
          </div>
          <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>300mm</strong>
              <span className="lv-cap">플라즈마 처리 폭</span>
            </div>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>13.56MHz</strong>
              <span className="lv-cap">RF 전원 + 자동 매처</span>
            </div>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>2ch MFC</strong>
              <span className="lv-cap">Ar · O₂</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <Link href="/request" className="lv-btn lv-btn--dark lv-btn--sm ">
                견적 문의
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
            </div>
          </div>
        </div>
        <p>
          시료를 스테이지에 올려 플라즈마 헤드 아래로 지나가게 하는 방식입니다. 셀이나 소형 기판
          단위로 처리하거나, 양산 전 공정 조건을 찾을 때 알맞습니다.
        </p>
        <h2>사양</h2>
        <div className="lv-table-wrap">
          <table className="lv-table">
            <tbody>
              <tr>
                <th scope="row">플라즈마 전원</th>
                <td>
                  <span className="lv-mono">RF Power &amp; Matcher · 13.56MHz</span>
                </td>
              </tr>
              <tr>
                <th scope="row">플라즈마 크기</th>
                <td>
                  <span className="lv-mono">300mm</span>
                </td>
              </tr>
              <tr>
                <th scope="row">제어</th>
                <td>PLC · 컬러 터치스크린 자동 제어</td>
              </tr>
              <tr>
                <th scope="row">공정 가스</th>
                <td>
                  <span className="lv-mono">Ar, O₂ · 2채널 MFC</span>
                </td>
              </tr>
              <tr>
                <th scope="row">입력 전원</th>
                <td>
                  <span className="lv-mono">AC 220V · 3상 · 50/60Hz</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    id: "pla-100",
    cat: "플라즈마 시스템",
    badge: "Ar 대기압 · 패키징",
    date: "2026.11.25",
    thumb: "/images/prod-pla100.jpg",
    title: "PLA-100 다이 어태치·와이어 본딩 전처리",
    sum: "30–300mm · 180–900 strip/h",
    facets: { method: ["Ar 대기압"], width: ["300mm 이하"], gas: ["Ar", "O₂", "N₂"] },
    lead: "다이 어태치와 와이어 본딩 전에 BGA 스트립을 자동으로 처리하는 패키징용 대기압 플라즈마입니다.",
    body: (
      <>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "stretch" }}>
          <div style={{ flex: "1 1 300px", minWidth: "0" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <figure className="lv-fig">
                <img
                  src="/images/prod-pla100.jpg"
                  alt="PLA-100 장비 전면"
                  loading="lazy"
                  style={{ aspectRatio: "3/4" }}
                />
              </figure>
              <figure className="lv-fig">
                <img
                  src="/images/prod-pla100-cad.jpg"
                  alt="PLA-100 매거진 이송 구조 3D 도면"
                  loading="lazy"
                  className="is-contain"
                  style={{ aspectRatio: "3/4" }}
                />
              </figure>
            </div>
          </div>
          <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>30–300mm</strong>
              <span className="lv-cap">플라즈마 처리 폭</span>
            </div>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>180–900</strong>
              <span className="lv-cap">시간당 처리 스트립 수 (시료에 따라 다름)</span>
            </div>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>10–50mm/s</strong>
              <span className="lv-cap">처리 속도</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <Link href="/request" className="lv-btn lv-btn--dark lv-btn--sm ">
                견적 문의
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
              <Link href="/projects/wire-bonding" className="lv-btn lv-btn--line lv-btn--sm ">
                적용 사례
              </Link>
            </div>
          </div>
        </div>
        <h2>이런 공정에 씁니다</h2>
        <div className="lv-tags">
          <span>와이어 본딩</span>
          <span>다이 어태치</span>
          <span>봉지·몰드</span>
          <span>볼 어태치</span>
          <span>에폭시 스크린 인쇄</span>
        </div>
        <h2>특징</h2>
        <div className="lv-auto">
          <div className="lv-pane">
            <h3>매거진 투 매거진</h3>
            <span className="lv-cap">
              자동 로딩·언로딩으로 다양한 종류와 크기의 스트립을 처리합니다.
            </span>
          </div>
          <div className="lv-pane">
            <h3>투 레일 구조</h3>
            <span className="lv-cap">두 줄로 동시에 처리해 양산 능력을 키웠습니다.</span>
          </div>
          <div className="lv-pane">
            <h3>본더와 동기화</h3>
            <span className="lv-cap">본더 컨트롤러와 연동돼 패키징 라인에 바로 연결됩니다.</span>
          </div>
        </div>
        <h2>사양</h2>
        <div className="lv-table-wrap">
          <table className="lv-table">
            <tbody>
              <tr>
                <th scope="row">플라즈마 전원</th>
                <td>
                  <span className="lv-mono">RF Power &amp; Matcher · 13.56MHz</span>
                </td>
              </tr>
              <tr>
                <th scope="row">플라즈마 크기</th>
                <td>
                  <span className="lv-mono">30–300mm</span>
                </td>
              </tr>
              <tr>
                <th scope="row">시스템 구성</th>
                <td>로더·언로더, 라운드 컨베이어</td>
              </tr>
              <tr>
                <th scope="row">공정 가스</th>
                <td>
                  <span className="lv-mono">Ar, O₂, N₂ · 3채널 MFC</span>
                </td>
              </tr>
              <tr>
                <th scope="row">적용 기판</th>
                <td>
                  <span className="lv-mono">BGA</span>
                </td>
              </tr>
              <tr>
                <th scope="row">입력 전원</th>
                <td>
                  <span className="lv-mono">AC 220V · 3상 · 50/60Hz</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    id: "smt-p300",
    cat: "플라즈마 시스템",
    badge: "Ar 대기압 · SMT",
    date: "2026.11.25",
    thumb: "/images/hero-linehead.jpg",
    title: "SMT-P300 스크린 프린터 전처리",
    sum: "300mm · Ar/O₂/N₂/CF₄",
    facets: { method: ["Ar 대기압"], width: ["300mm 이하"], gas: ["Ar", "O₂", "N₂", "CF₄"] },
    lead: "스크린 프린터 앞에서 기판과 다이 사이 접착력을 높이는 인라인 대기압 플라즈마입니다.",
    body: (
      <>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "stretch" }}>
          <div style={{ flex: "1 1 300px", minWidth: "0" }}>
            <div className="lv-placeholder" style={{ aspectRatio: "4/3" }}>
              SMT-P300 제품 사진 자리
              <br />
              (사진 받는 대로 교체)
            </div>
          </div>
          <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>300mm</strong>
              <span className="lv-cap">플라즈마 처리 폭</span>
            </div>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>4ch MFC</strong>
              <span className="lv-cap">Ar · O₂ · N₂ · CF₄</span>
            </div>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>10–50mm/s</strong>
              <span className="lv-cap">처리 속도 (시료에 따라 다름)</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <Link href="/request" className="lv-btn lv-btn--dark lv-btn--sm ">
                견적 문의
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
            </div>
          </div>
        </div>
        <p>
          스크린 프린터 앞에 붙여 기판과 다이 사이의 접착력을 높이는 장비입니다. 진공 플라즈마
          세정을 인라인 공정으로 바꿔 시간당 생산량(UPH)을 늘리고, 표면 손상 없이 처리합니다.
        </p>
        <h2>개선되는 불량</h2>
        <div className="lv-auto">
          <div className="lv-pane">
            <h3>보이드 제거</h3>
            <span className="lv-cap">
              다이 어태치 에폭시와 기판 사이에 생기던 기포(보이드)를 줄입니다.
            </span>
          </div>
          <div className="lv-pane">
            <h3>박리 방지</h3>
            <span className="lv-cap">
              에폭시와 기판 사이 밀착력을 높여 들뜸(디라미네이션)을 막습니다.
            </span>
          </div>
          <div className="lv-pane">
            <h3>금속염 발생 제거</h3>
            <span className="lv-cap">처리 후 금속염이 생기던 문제를 없앴습니다.</span>
          </div>
        </div>
        <h2>사양</h2>
        <div className="lv-table-wrap">
          <table className="lv-table">
            <tbody>
              <tr>
                <th scope="row">플라즈마 전원</th>
                <td>
                  <span className="lv-mono">RF Power &amp; Matcher · 13.56MHz</span>
                </td>
              </tr>
              <tr>
                <th scope="row">플라즈마 크기</th>
                <td>
                  <span className="lv-mono">300mm</span>
                </td>
              </tr>
              <tr>
                <th scope="row">시스템 구성</th>
                <td>매거진 로더·언로더, 라운드 컨베이어</td>
              </tr>
              <tr>
                <th scope="row">공정 가스</th>
                <td>
                  <span className="lv-mono">Ar, O₂, N₂, CF₄ · 4채널 MFC</span>
                </td>
              </tr>
              <tr>
                <th scope="row">적용 기판</th>
                <td>
                  <span className="lv-mono">BOC, WBGA, uBGA</span>
                </td>
              </tr>
              <tr>
                <th scope="row">입력 전원</th>
                <td>
                  <span className="lv-mono">AC 220V · 3상 · 50/60Hz</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    id: "n2-dbd",
    cat: "플라즈마 시스템",
    badge: "N₂ DBD 대기압",
    date: "2026.11.25",
    thumb: "/images/prod-n2-unit.jpg",
    title: "N₂ DBD 인라인 대기압 플라즈마",
    sum: "1–4,000mm · 10W–15kW",
    facets: { method: ["N₂ DBD"], width: ["300mm 이하", "300mm 초과"], gas: ["N₂", "CDA"] },
    lead: "질소와 압축 공기로 운전하는 유전체 장벽 방전 방식. 10.5세대 글라스까지 폭 전체를 한 번에 처리합니다.",
    body: (
      <>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "stretch" }}>
          <div style={{ flex: "1 1 300px", minWidth: "0" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <figure className="lv-fig">
                <img
                  src="/images/prod-n2-unit.jpg"
                  alt="N₂ DBD 플라즈마 유닛"
                  loading="lazy"
                  style={{ aspectRatio: "16/10" }}
                />
              </figure>
              <figure className="lv-fig">
                <img
                  src="/images/prod-n2-glow.jpg"
                  alt="방전 중인 DBD 플라즈마 라인"
                  loading="lazy"
                  style={{ aspectRatio: "3/1" }}
                />
              </figure>
            </div>
          </div>
          <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>1–4,000mm</strong>
              <span className="lv-cap">처리 폭 · 10.5세대 글라스 대응</span>
            </div>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>10W–15kW</strong>
              <span className="lv-cap">전원 라인업 10종</span>
            </div>
            <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
              <strong>N₂ · CDA</strong>
              <span className="lv-cap">질소·압축 공기 운전, 낮은 유지비</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <Link href="/request" className="lv-btn lv-btn--dark lv-btn--sm ">
                견적 문의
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
              <Link href="/technology/ccp-vs-dbd" className="lv-btn lv-btn--line lv-btn--sm ">
                DBD 원리
              </Link>
            </div>
          </div>
        </div>
        <h2>설치 방식</h2>
        <div className="lv-tags">
          <span>롤투롤</span>
          <span>글라스 컨베이어</span>
          <span>로봇 부착</span>
          <span>롤·벨트 컨베이어</span>
          <span>스테이지</span>
          <span>상위 장비 내장</span>
        </div>
        <h2>특징</h2>
        <div className="lv-auto">
          <div className="lv-pane">
            <h3>고농도 산소 라디칼</h3>
            <span className="lv-cap">
              아크 없는 유전체 장벽 방전으로 대부분의 산업 공정에 쓸 수 있습니다.
            </span>
          </div>
          <div className="lv-pane">
            <h3>공정 안정성</h3>
            <span className="lv-cap">처리 영역 전체의 접촉각 편차가 표준편차 2° 이내입니다.</span>
          </div>
          <div className="lv-pane">
            <h3>상위 장비 연동</h3>
            <span className="lv-cap">CC-Link로 상위 PLC와 가스·전압·운전 신호를 주고받습니다.</span>
          </div>
        </div>
        <h2>사양</h2>
        <div className="lv-table-wrap">
          <table className="lv-table">
            <tbody>
              <tr>
                <th scope="row">플라즈마 반응기</th>
                <td>DBD · 1–4,000mm · 10.5G 글라스 대응</td>
              </tr>
              <tr>
                <th scope="row">냉각</th>
                <td>300mm 이하 공랭 · 300mm 초과 수냉</td>
              </tr>
              <tr>
                <th scope="row">전원 장치</th>
                <td>
                  <span className="lv-mono">
                    ~15kW · 10W, 20W, 100W, 300W, 1kW, 2kW, 6kW, 8kW, 12kW, 15kW
                  </span>
                </td>
              </tr>
              <tr>
                <th scope="row">인가 전압</th>
                <td>
                  <span className="lv-mono">AC High Voltage ~24kVp-p</span>
                </td>
              </tr>
              <tr>
                <th scope="row">공정 가스</th>
                <td>N₂, CDA · MFC 또는 MFM · 압력 센서</td>
              </tr>
              <tr>
                <th scope="row">제어기</th>
                <td>주문 제작 · CC-Link (스테이션 1–64, 점유 4)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    id: "plasma-jet",
    cat: "플라즈마 시스템",
    badge: "대기압 Jet",
    date: "2026.11.25",
    thumb: "/images/prod-jet.jpg",
    title: "Plasma Jet · 3D Jet",
    sum: "포인트 · 입체 형상 처리",
    facets: { method: ["Jet"], width: ["포인트"], gas: "[확인 필요]" },
    lead: "필요한 부위만 정확히 처리하는 노즐형 대기압 플라즈마입니다. 로봇에 달아 입체 형상도 처리합니다.",
    body: (
      <>
        <div className="lv-auto">
          <figure className="lv-fig">
            <img
              src="/images/prod-jet.jpg"
              alt="플라즈마 제트 노즐이 소재를 처리하는 모습"
              loading="lazy"
              style={{ aspectRatio: "1/1" }}
            />
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/prod-jet-line.jpg"
              alt="컨베이어 위 플라즈마 제트"
              loading="lazy"
              style={{ aspectRatio: "1/1" }}
            />
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/prod-3djet.jpg"
              alt="3D 제트 노즐"
              loading="lazy"
              style={{ aspectRatio: "1/1" }}
            />
          </figure>
        </div>
        <p>
          노즐 끝에서 플라즈마를 뿜어 필요한 부위만 처리하는 방식입니다. 로봇에 달아 입체 형상의
          테두리나 홈을 따라가며 처리할 수 있고, 3D Jet은 넓은 원뿔형 노즐로 굴곡진 면을 고르게
          처리합니다.
        </p>
        <h2>이런 곳에 씁니다</h2>
        <div className="lv-tags">
          <span>부품 테두리 접착 전처리</span>
          <span>로봇 연동 포인트 처리</span>
          <span>입체 사출물</span>
          <span>연구·파일럿 테스트</span>
        </div>
        <h2>영상으로 보기</h2>
        <div className="lv-video-list">
          <a href="https://www.youtube.com/watch?v=Fsw-dMl_jQ4" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            미니 대기압 플라즈마
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-up-right"
              style={{ marginLeft: "auto", color: "#6B6F69" }}
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </a>
          <a href="https://www.youtube.com/watch?v=PXtuAQKpUik" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            플라즈마 클리닝
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-up-right"
              style={{ marginLeft: "auto", color: "#6B6F69" }}
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </a>
        </div>
        <p className="lv-cap">전원 장치·노즐 사양은 카탈로그 확인 후 표로 추가합니다.</p>
      </>
    ),
  },
  {
    id: "vacuum",
    cat: "플라즈마 시스템",
    badge: "진공",
    date: "2026.11.25",
    thumb: "/images/prod-v600.jpg",
    title: "진공 플라즈마 V-600 · V-900",
    sum: "챔버 160L · RF 1,000W",
    facets: { method: ["진공"], width: ["300mm 초과"], gas: ["Ar", "O₂"] },
    lead: "저온 진공 플라즈마로 정밀하게 처리하는 배치형 장비입니다. 중형 V-600과 대형 V-900이 있습니다.",
    body: (
      <>
        <div className="lv-auto">
          <figure className="lv-fig">
            <img
              src="/images/prod-v600.jpg"
              alt="V-600 중형 진공 플라즈마"
              loading="lazy"
              className="is-contain"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>V-600 중형</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/prod-v900.jpg"
              alt="V-900 대형 진공 플라즈마"
              loading="lazy"
              className="is-contain"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>V-900 대형</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/prod-v900-site.jpg"
              alt="클린룸에 설치한 V-900과 다단 랙"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>V-900 설치 현장 · 다단 랙</figcaption>
          </figure>
        </div>
        <p>
          챔버 압력을 낮춰 저온 플라즈마를 만드는 배치 방식 장비입니다. 전극 배치(Power–Ground)를
          바꿀 수 있어 세정·활성화·식각 공정을 한 장비에서 다룰 수 있고, 다단 랙으로 여러 장을 한
          번에 처리합니다.
        </p>
        <h2>V-600 사양</h2>
        <div className="lv-table-wrap">
          <table className="lv-table">
            <tbody>
              <tr>
                <th scope="row">외형 (W×D×H)</th>
                <td>
                  <span className="lv-mono">1,190 × 1,098 × 1,832mm · 800kg</span>
                </td>
              </tr>
              <tr>
                <th scope="row">챔버 내부</th>
                <td>
                  <span className="lv-mono">610 × 445 × 600mm · 160L</span>
                </td>
              </tr>
              <tr>
                <th scope="row">전극</th>
                <td>
                  <span className="lv-mono">
                    Power–Ground 가변 · 간격 40mm · 작업면 519 × 320mm
                  </span>
                </td>
              </tr>
              <tr>
                <th scope="row">RF 전원</th>
                <td>
                  <span className="lv-mono">1,000W · 13.56MHz</span>
                </td>
              </tr>
              <tr>
                <th scope="row">가스</th>
                <td>
                  <span className="lv-mono">Ar, O₂ · 최대 100sccm</span>
                </td>
              </tr>
              <tr>
                <th scope="row">제어</th>
                <td>PLC 소프트웨어</td>
              </tr>
              <tr>
                <th scope="row">진공 펌프</th>
                <td>습식 펌프 600L</td>
              </tr>
              <tr>
                <th scope="row">유틸리티</th>
                <td>
                  <span className="lv-mono">220V 20A 단상 · 1/4″ Swagelok · NW25 배기</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="lv-cap">V-900 상세 사양은 확인 후 같은 형식으로 추가합니다.</p>
      </>
    ),
  },
  {
    id: "bio-automation",
    cat: "바이오 시스템",
    badge: "바이오 자동화",
    date: "2026.11.25",
    thumb: "/images/dev-labchip.jpg",
    title: "바이오 자동화 설비",
    sum: "진단시약 자동화 · 레이저 실링 · 디스펜서",
    facets: { method: "[확인 필요]", width: "[확인 필요]", gas: "[확인 필요]" },
    lead: "진단시약 생산 공정의 분주·실링·적재를 자동화하고, 바이오칩과 임플란트의 표면을 플라즈마로 개질합니다.",
    body: (
      <>
        <div className="lv-auto">
          <figure className="lv-fig">
            <img
              src="/images/dev-labchip.jpg"
              alt="Lab on a Chip 표면 개질"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>Lab on a Chip — 칩 접합 표면 개질</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-implant.jpg"
              alt="임플란트 표면 처리"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>임플란트 — 생체적합성 개선</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/dev-lowtemp.jpg"
              alt="저온 플라즈마 처리"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>저온 플라즈마 — 민감 소재 처리</figcaption>
          </figure>
        </div>
        <h2>제작해 온 바이오 설비</h2>
        <div className="lv-video-list">
          <a href="https://www.youtube.com/watch?v=V6ioGr0JA04" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            진단시약 자동화 설비
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-up-right"
              style={{ marginLeft: "auto", color: "#6B6F69" }}
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </a>
          <a href="https://www.youtube.com/watch?v=7A1bdpgm1uU" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            바이오 레이저 실링기
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-up-right"
              style={{ marginLeft: "auto", color: "#6B6F69" }}
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </a>
          <a href="https://www.youtube.com/watch?v=7wr4VS667OQ" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            바이오 트레이 스태커
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-up-right"
              style={{ marginLeft: "auto", color: "#6B6F69" }}
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </a>
          <a href="https://www.youtube.com/watch?v=fSw14v9hJYU" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            동결건조 비드 디스펜서
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-up-right"
              style={{ marginLeft: "auto", color: "#6B6F69" }}
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </a>
          <a href="https://www.youtube.com/watch?v=SmnXltAzuUQ" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            바이오 디스펜서
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-up-right"
              style={{ marginLeft: "auto", color: "#6B6F69" }}
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </a>
          <a href="https://www.youtube.com/watch?v=_blMt_cYI8k" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            플라즈마 공간 멸균소독기 PlaMist
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-up-right"
              style={{ marginLeft: "auto", color: "#6B6F69" }}
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </a>
        </div>
        <p>설비 사진과 사양은 공개 가능한 범위를 확인한 뒤 제품별 글로 나눠 올립니다.</p>
      </>
    ),
  },
  {
    id: "fa-custom",
    cat: "생산자동화 시스템",
    badge: "맞춤 제작",
    date: "2026.11.25",
    thumb: "/images/fa-cad.jpg",
    title: "생산자동화 맞춤 설비",
    sum: "3D CAD · PLC · HMI",
    facets: { method: "[확인 필요]", width: "[확인 필요]", gas: "[확인 필요]" },
    lead: "이송, 로봇, 디스펜서까지 공정 자동화 설비를 요구사항에 맞춰 설계하고 제작합니다.",
    body: (
      <>
        <div className="lv-auto">
          <figure className="lv-fig">
            <img
              src="/images/fa-cad.jpg"
              alt="플라즈마와 스프레이를 결합한 라인 3D 설계도"
              loading="lazy"
              className="is-contain"
              style={{ aspectRatio: "1/1" }}
            />
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/fa-robot.jpg"
              alt="로봇 팔에 장착한 플라즈마 헤드"
              loading="lazy"
              style={{ aspectRatio: "1/1" }}
            />
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/fa-roller.jpg"
              alt="롤러 컨베이어 이송 유닛"
              loading="lazy"
              style={{ aspectRatio: "1/1" }}
            />
          </figure>
        </div>
        <p>
          플라즈마 장비를 넣으려면 대부분 이송과 제어가 함께 필요합니다. 리바이시스템은 3D CAD
          기구설계와 PLC·HMI 제어설계를 직접 하기 때문에, 플라즈마가 없는 공정 자동화 설비도 주문
          제작합니다.
        </p>
        <h2>영상으로 보기</h2>
        <div className="lv-video-list">
          <a href="https://www.youtube.com/watch?v=ET0eApAYNIg" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            UR 협동로봇 시스템
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-up-right"
              style={{ marginLeft: "auto", color: "#6B6F69" }}
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </a>
          <a href="https://www.youtube.com/watch?v=baB6kTk03Ic" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            턴테이블 자동화 장비
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-up-right"
              style={{ marginLeft: "auto", color: "#6B6F69" }}
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </a>
          <a href="https://www.youtube.com/watch?v=tPaS_UDYDAA" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            다관절 로봇
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-up-right"
              style={{ marginLeft: "auto", color: "#6B6F69" }}
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </a>
          <a href="https://www.youtube.com/watch?v=2y05WRTzs7A" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            오토 디스펜서 시스템
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-arrow-up-right"
              style={{ marginLeft: "auto", color: "#6B6F69" }}
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </a>
        </div>
        <h2>진행 방식</h2>
        <div className="lv-steps">
          <div className="lv-pane" style={{ padding: "16px", gap: "4px", flex: "1 1 110px" }}>
            <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
              1
            </span>
            <b style={{ fontSize: "15px" }}>요구사항 확인</b>
          </div>
          <i aria-hidden="true">›</i>
          <div className="lv-pane" style={{ padding: "16px", gap: "4px", flex: "1 1 110px" }}>
            <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
              2
            </span>
            <b style={{ fontSize: "15px" }}>3D 설계</b>
          </div>
          <i aria-hidden="true">›</i>
          <div className="lv-pane" style={{ padding: "16px", gap: "4px", flex: "1 1 110px" }}>
            <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
              3
            </span>
            <b style={{ fontSize: "15px" }}>제작·제어</b>
          </div>
          <i aria-hidden="true">›</i>
          <div className="lv-pane" style={{ padding: "16px", gap: "4px", flex: "1 1 110px" }}>
            <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
              4
            </span>
            <b style={{ fontSize: "15px" }}>납품·설치</b>
          </div>
          <i aria-hidden="true">›</i>
          <div className="lv-pane" style={{ padding: "16px", gap: "4px", flex: "1 1 110px" }}>
            <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
              5
            </span>
            <b style={{ fontSize: "15px" }}>기술 지원</b>
          </div>
        </div>
      </>
    ),
  },
];

/** 제품 목록. filter = { cat, method, width, gas } (빈 값·"전체"는 거르지 않음). 배열 순서 = 목록·이전/다음 순서 */
export async function getProducts(filter = {}) {
  return filterItems(await fetchContents("/products"), filter);
}

/** 제품 하나. 없으면 null */
export async function getProduct(id) {
  return fetchContent("/products", id);
}

/** 분류 칩 목록 */
export async function getProductCategories() {
  return [...categories];
}

/** 처리 방식·처리 폭·가스 조건 묶음 */
// export async function getProductFacets() {
//   return structuredClone(facetGroups);
// }

/* 만들기·고치기·지우기 (규칙: src/lib/store.js) */
const REQUIRED = ["cat", "title"];

/** 제품 만들기. data = 위 "필드" 모양. options.at = 넣을 자리(없으면 목록 끝). 반환: 만든 제품
    id 가 규칙에 맞지 않거나 겹치면, 필수 칸이 비면 DataError */
export async function createProduct(data, options = {}) {
  return createItem(products, data, { required: REQUIRED, at: options.at });
}

/** 제품 고치기. patch 에 보낸 필드만 바뀝니다. 반환: 고친 제품, 없으면 null */
export async function updateProduct(id, patch) {
  return updateItem(products, id, patch, { required: REQUIRED });
}

/** 제품 지우기. 반환: 지웠으면 true, 없으면 false */
export async function deleteProduct(id) {
  return deleteItem(products, id);
}
