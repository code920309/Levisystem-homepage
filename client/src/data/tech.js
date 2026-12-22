/* 기술 글 데이터 (최신기술)
   원본: kkk/js/pages/technology.js 의 posts 배열 (본문 html → JSX)

   화면은 이 파일의 배열을 직접 읽지 않고 아래 export 함수로만 읽습니다.
   나중에 관리자(CMS)에서 등록·수정하게 되면 함수 안쪽만 API·DB 호출로 바꾸면 됩니다.
   그래서 지금 데이터가 파일 안에 있어도 함수는 모두 async 입니다(부르는 쪽은 await).

   필드
   id(주소 /technology/id) · cat(분류) · date · read(선택, 읽는 시간) · thumb(목록 사진) · title · sum(목록 요약)
   lead(본문 첫 문단) · body(본문 JSX)
   값 규칙
   - 반드시 있어야 하는 항목인데 자료가 없으면 "[확인 필요]" 문자열을 넣습니다. 임의로 만들어 넣지 않습니다.
   - null 은 "이 글에는 해당 없음"입니다(예: 비교표 글의 배지). 화면에 표시하지 않습니다.
   - 본문 안의 "확인 필요", "[ … ]" 표시는 원본에서 아직 자료를 받지 못한 자리입니다. */

import Link from "next/link";

import { fetchContent, fetchContents } from "@/lib/api";
import { filterItems } from "@/lib/filters";
import { createItem, updateItem, deleteItem } from "@/lib/store";

const categories = ["전체", "기초 원리", "플라즈마 방식", "신뢰성", "자료 다운로드"];

/* 화면은 이제 DB(server API)를 읽습니다. 아래 articles 배열은 화면에 나오지 않으며, DB 로 옮길 원본으로만 남겨 둡니다.
   맨 아래 만들기·고치기·지우기 함수도 이 배열만 바꾸므로 화면·DB 에 반영되지 않습니다. */
const articles = [
  {
    id: "what-is-plasma",
    cat: "기초 원리",
    date: "2026.10.14",
    read: "4분",
    thumb: "/images/vac-window.jpg",
    title: "플라즈마 표면처리란? 물방울 하나로 보는 표면의 변화",
    sum: "처리 전 90° 이상이던 접촉각이 5° 이하로",
    lead: "표면에 떨어뜨린 물방울의 모양만 봐도 처리가 잘 되었는지 알 수 있습니다. 플라즈마 표면처리가 무엇을 바꾸는지, 왜 인쇄·도금·접착 공정 앞에 들어가는지 정리했습니다.",
    body: (
      <>
        <p>
          플라즈마는 고체·액체·기체에 이은 물질의 네 번째 상태입니다. 기체에 전기 에너지를 가하면
          전자·이온·라디칼이 섞인 상태가 되고, 이 활성 입자들이 소재 표면의 유기 오염물을 분해하며
          표면 에너지를 높입니다. 약품이나 물 세정 없이 건식으로, 상온에 가까운 온도에서 처리된다는
          점이 장점입니다.
        </p>
        <figure className="lv-fig">
          <div
            className="lv-illus"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(min(240px,100%),1fr))",
              gap: "24px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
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
              <b>처리 전 — 물을 밀어내는 표면</b>
              <span className="lv-cap">
                기름·유기물 막이 남아 있어 물방울이 둥글게 맺힙니다. 잉크·접착제·도금액도 똑같이
                튕겨 나갑니다.
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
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
              <b style={{ color: "var(--accent)" }}>처리 후 — 고르게 젖는 표면</b>
              <span className="lv-cap">
                라디칼이 오염물을 분해하고 친수성 작용기를 만들어 물방울이 얇게 퍼집니다.
              </span>
            </div>
          </div>
          <figcaption>
            그림 1. 처리 전후 물방울 모양. 접촉각(θ)이 작을수록 액체가 표면에 잘 젖습니다.
          </figcaption>
        </figure>
        <h2>결과는 접촉각으로 확인합니다</h2>
        <p>
          표면처리 효과는 눈으로 보이지 않기 때문에, 표면에 물방울을 떨어뜨려 물방울과 표면이 이루는
          각도(접촉각)를 재서 판단합니다. 리바이시스템은 납품 전과 샘플 테스트 때 같은 방식으로
          결과를 측정해 드립니다.
        </p>
        <div className="lv-table-wrap">
          <table className="lv-table">
            <thead>
              <tr>
                <th>처리 대상</th>
                <th>처리 전</th>
                <th>처리 후</th>
                <th>비고</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>LCD Bare Glass</td>
                <td className="lv-mono">확인 중</td>
                <td className="lv-mono" style={{ color: "var(--accent)" }}>
                  5° 이하
                </td>
                <td>Ar 대기압, 60mm/s</td>
              </tr>
              <tr>
                <td>LCD RGB 컬러필터</td>
                <td className="lv-mono">확인 중</td>
                <td className="lv-mono" style={{ color: "var(--accent)" }}>
                  15° 이하
                </td>
                <td>Ar 대기압, 60mm/s</td>
              </tr>
              <tr>
                <td>PSR 인쇄 전 기판</td>
                <td className="lv-mono">90° 이상</td>
                <td className="lv-mono" style={{ color: "var(--accent)" }}>
                  5° 이하
                </td>
                <td>
                  <Link href="/projects/psr-printing">적용사례 보기</Link>
                </td>
              </tr>
              <tr>
                <td>FPCB 본딩·레이업면</td>
                <td className="lv-mono">66°</td>
                <td className="lv-mono" style={{ color: "var(--accent)" }}>
                  5°
                </td>
                <td>
                  <Link href="/projects/fpcb-bonding">적용사례 보기</Link>
                </td>
              </tr>
              <tr>
                <td>Ni/Au 도금 전 Cu면</td>
                <td className="lv-mono">92°</td>
                <td className="lv-mono" style={{ color: "var(--accent)" }}>
                  24°
                </td>
                <td>표면장력 30 → 70 dyn/cm 이상</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h2>처리 후 좋아지는 공정</h2>
        <div className="lv-auto">
          <div className="lv-pane" style={{ gap: "8px" }}>
            <span className="lv-mono" style={{ fontSize: "12px", color: "var(--muted)" }}>
              BONDING
            </span>
            <h3>접착</h3>
            <span className="lv-cap">다이 어태치, 스티프너, 필름 라미네이션 접착력 향상</span>
          </div>
          <div className="lv-pane" style={{ gap: "8px" }}>
            <span className="lv-mono" style={{ fontSize: "12px", color: "var(--muted)" }}>
              COATING
            </span>
            <h3>코팅·도금</h3>
            <span className="lv-cap">PI 코팅, AF 코팅, Ni/Au 도금 전 표면 활성화</span>
          </div>
          <div className="lv-pane" style={{ gap: "8px" }}>
            <span className="lv-mono" style={{ fontSize: "12px", color: "var(--muted)" }}>
              PRINTING
            </span>
            <h3>인쇄·도장</h3>
            <span className="lv-cap">PSR·스크린 인쇄 번짐과 들뜸 감소</span>
          </div>
          <div className="lv-pane" style={{ gap: "8px" }}>
            <span className="lv-mono" style={{ fontSize: "12px", color: "var(--muted)" }}>
              MOLDING
            </span>
            <h3>몰딩·포팅</h3>
            <span className="lv-cap">봉지재와 기판 사이 보이드·박리 감소</span>
          </div>
        </div>
        <p>
          유리, 금속, 알루미늄, PET·PI 필름, 플라스틱, 섬유까지 소재를 가리지 않고 적용할 수
          있습니다.
        </p>
      </>
    ),
  },
  {
    id: "how-it-works",
    cat: "기초 원리",
    date: "2026.10.21",
    read: "5분",
    thumb: "/images/prod-n2-glow.jpg",
    title: "플라즈마는 이렇게 작동합니다 — 3단계로 보는 원리",
    sum: "가스 주입 → 전압 인가 → 표면 반응",
    lead: "가스를 넣고, 전압을 걸고, 표면이 반응하는 세 단계로 플라즈마 표면처리의 원리를 그림과 함께 설명합니다.",
    body: (
      <>
        <div className="lv-steps">
          <div className="lv-pane">
            <svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true">
              <rect
                x="8"
                y="10"
                width="28"
                height="44"
                rx="8"
                fill="#fff"
                stroke="#8A8F88"
                strokeWidth="1.5"
              />
              <path d="M36 32 L104 32" stroke="#1F5E99" strokeWidth="2" strokeDasharray="5 4" />
              <path d="M98 26 L106 32 L98 38" fill="none" stroke="#1F5E99" strokeWidth="2" />
              <rect
                x="50"
                y="24"
                width="20"
                height="16"
                rx="3"
                fill="#E4ECF4"
                stroke="#1F5E99"
                strokeWidth="1.2"
              />
            </svg>
            <span className="lv-mono" style={{ fontSize: "12px", color: "var(--accent)" }}>
              STEP 1
            </span>
            <h3>공정 가스 주입</h3>
            <span className="lv-cap">
              Ar·O₂·N₂·CDA 같은 공정 가스를 MFC(질량 유량 제어기)로 정량 공급합니다.
            </span>
          </div>
          <i aria-hidden="true">›</i>
          <div className="lv-pane">
            <svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true">
              <rect x="10" y="8" width="100" height="10" rx="3" fill="#9AA19A" />
              <rect x="10" y="46" width="100" height="10" rx="3" fill="#9AA19A" />
              <path
                d="M30 20 L26 30 L34 32 L28 44 M60 20 L56 30 L64 32 L58 44 M90 20 L86 30 L94 32 L88 44"
                fill="none"
                stroke="#7B6CF0"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
            <span className="lv-mono" style={{ fontSize: "12px", color: "var(--accent)" }}>
              STEP 2
            </span>
            <h3>전압 인가·방전</h3>
            <span className="lv-cap">
              전극에 RF 13.56MHz 또는 AC 고전압을 걸면 전자가 가스 분자와 부딪혀 이온과 라디칼이
              생깁니다.
            </span>
          </div>
          <i aria-hidden="true">›</i>
          <div className="lv-pane">
            <svg viewBox="0 0 120 64" width="120" height="64" aria-hidden="true">
              <rect x="8" y="44" width="104" height="12" rx="2" fill="#C9BFAE" />
              <g fill="#7B6CF0">
                <circle cx="30" cy="20" r="4" />
                <circle cx="60" cy="14" r="4" />
                <circle cx="90" cy="22" r="4" />
              </g>
              <path
                d="M30 26 L30 40 M60 20 L60 40 M90 28 L90 40"
                stroke="#7B6CF0"
                strokeWidth="1.5"
                strokeDasharray="2 3"
              />
              <text
                x="66"
                y="38"
                fontSize="9"
                fill="#1F5E99"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                CO₂ H₂O ↑
              </text>
            </svg>
            <span className="lv-mono" style={{ fontSize: "12px", color: "var(--accent)" }}>
              STEP 3
            </span>
            <h3>표면 반응</h3>
            <span className="lv-cap">
              라디칼이 유기 오염물을 CO₂와 H₂O로 분해해 날려 보내고, 표면에 친수성 작용기를
              만듭니다.
            </span>
          </div>
        </div>
        <figure className="lv-fig">
          <div className="lv-illus">
            <svg
              viewBox="0 0 640 260"
              role="img"
              aria-label="전극 사이 플라즈마에서 라디칼과 이온이 기판 위 유기 오염물을 이산화탄소와 물로 분해하는 단면도"
            >
              <rect x="40" y="20" width="560" height="26" rx="4" fill="#9AA19A" />
              <text
                x="52"
                y="38"
                fontSize="12"
                fill="#fff"
                style={{ fontFamily: "'Pretendard Variable', Pretendard, sans-serif" }}
              >
                전극 (Electrode)
              </text>
              <rect x="40" y="50" width="560" height="120" rx="10" fill="#EEEBFC" />
              <g fill="#7B6CF0">
                <circle cx="90" cy="80" r="6" />
                <circle cx="200" cy="120" r="6" />
                <circle cx="330" cy="78" r="6" />
                <circle cx="450" cy="128" r="6" />
                <circle cx="560" cy="88" r="6" />
              </g>
              <g fill="#1F5E99">
                <circle cx="140" cy="140" r="5" />
                <circle cx="270" cy="96" r="5" />
                <circle cx="400" cy="90" r="5" />
                <circle cx="520" cy="140" r="5" />
              </g>
              <g fill="#E0892B">
                <circle cx="160" cy="76" r="2.6" />
                <circle cx="300" cy="140" r="2.6" />
                <circle cx="470" cy="70" r="2.6" />
                <circle cx="380" cy="150" r="2.6" />
              </g>
              <g stroke="#7B6CF0" strokeWidth="1.4" strokeDasharray="3 4">
                <path d="M200 128 L200 186" />
                <path d="M450 136 L450 186" />
              </g>
              <rect x="40" y="196" width="560" height="34" rx="3" fill="#D9D3C7" />
              <text
                x="52"
                y="219"
                fontSize="12"
                fill="#454B48"
                style={{ fontFamily: "'Pretendard Variable', Pretendard, sans-serif" }}
              >
                기판 (Target Substrate)
              </text>
              <g fill="#B89F6E">
                <circle cx="120" cy="192" r="4" />
                <circle cx="160" cy="192" r="4" />
                <circle cx="330" cy="192" r="4" />
                <circle cx="530" cy="192" r="4" />
              </g>
              <g fill="none" stroke="#454B48" strokeWidth="1.3">
                <path d="M210 186 C222 176 226 166 230 150" />
                <path d="M226 156 L230 148 L235 157" />
                <path d="M460 186 C472 176 476 166 480 150" />
                <path d="M476 156 L480 148 L485 157" />
              </g>
              <text
                x="236"
                y="150"
                fontSize="12"
                fill="#454B48"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                CO₂
              </text>
              <text
                x="486"
                y="150"
                fontSize="12"
                fill="#454B48"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                H₂O
              </text>
            </svg>
            <div className="lv-legend">
              <span>
                <i style={{ background: "#7B6CF0" }}></i>라디칼
              </span>
              <span>
                <i style={{ background: "#1F5E99" }}></i>이온
              </span>
              <span>
                <i style={{ background: "#E0892B", width: "8px", height: "8px" }}></i>전자
              </span>
              <span>
                <i style={{ background: "#B89F6E", width: "8px", height: "8px" }}></i>유기 오염물
              </span>
            </div>
          </div>
          <figcaption>그림 2. 플라즈마 속 활성 입자가 기판 위 오염물을 분해하는 과정</figcaption>
        </figure>
        <div className="lv-eq">
          <span className="lv-mono" style={{ fontSize: "15px" }}>
            C + nO* → CO₂↑
          </span>
          <span className="lv-mono" style={{ fontSize: "15px" }}>
            O* + mH → H₂O↑
          </span>
          <span className="lv-cap">
            산소 라디칼(O*)이 탄소·수소 오염물과 반응해 기체로 빠져나갑니다.
          </span>
        </div>
        <h2>표면에 일어나는 세 가지 변화</h2>
        <div className="lv-auto">
          <div className="lv-pane">
            <svg viewBox="0 0 160 60" height="60" style={{ width: "100%" }} aria-hidden="true">
              <path
                d="M8 44 L24 40 L40 46 L56 38 L72 45 L88 39 L104 46 L120 40 L136 45 L152 41"
                fill="none"
                stroke="#454B48"
                strokeWidth="1.6"
              />
              <g fill="#1F5E99">
                <circle cx="40" cy="14" r="4" />
                <circle cx="104" cy="12" r="4" />
              </g>
              <path d="M40 20 L40 36 M104 18 L104 36" stroke="#1F5E99" strokeWidth="1.4" />
            </svg>
            <h3>① 미세 표면 조도 변화</h3>
            <span className="lv-cap">
              이온이 표면에 부딪히며 표면을 고르게 다듬고 표면적을 넓힙니다.
            </span>
          </div>
          <div className="lv-pane">
            <svg viewBox="0 0 160 60" height="60" style={{ width: "100%" }} aria-hidden="true">
              <rect x="8" y="42" width="144" height="8" rx="2" fill="#C9BFAE" />
              <g stroke="#1F5E99" strokeWidth="1.6">
                <path d="M30 42 L30 26" />
                <path d="M70 42 L70 26" />
                <path d="M110 42 L110 26" />
              </g>
              <g fill="#fff" stroke="#1F5E99" strokeWidth="1.6">
                <circle cx="30" cy="22" r="5" />
                <circle cx="70" cy="22" r="5" />
                <circle cx="110" cy="22" r="5" />
              </g>
              <text
                x="124"
                y="26"
                fontSize="10"
                fill="#1F5E99"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                -OH
              </text>
            </svg>
            <h3>② 화학 반응</h3>
            <span className="lv-cap">
              활성 입자가 표면과 반응해 친수성 작용기를 만들고, 소수성 표면을 친수성으로 바꿉니다.
            </span>
          </div>
          <div className="lv-pane">
            <svg viewBox="0 0 160 60" height="60" style={{ width: "100%" }} aria-hidden="true">
              <g stroke="#7B6CF0" strokeWidth="1.6" fill="none">
                <path d="M20 8 L32 20 M44 4 L48 20 M76 6 L70 20" />
              </g>
              <g stroke="#454B48" strokeWidth="1.6">
                <path d="M40 44 L62 44" />
                <path d="M90 44 L104 44" />
                <path d="M112 44 L132 44" />
              </g>
              <g fill="#454B48">
                <circle cx="40" cy="44" r="4" />
                <circle cx="62" cy="44" r="4" />
                <circle cx="90" cy="44" r="4" />
                <circle cx="132" cy="44" r="4" />
              </g>
              <path d="M104 36 L112 52" stroke="#E0892B" strokeWidth="1.8" />
            </svg>
            <h3>③ UV 방출</h3>
            <span className="lv-cap">
              방전에서 나온 자외선이 오염물의 탄소 결합을 끊어 분해를 돕습니다.
            </span>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "ccp-vs-dbd",
    cat: "플라즈마 방식",
    date: "2026.10.28",
    read: "5분",
    thumb: "/images/prod-ar-conveyor.jpg",
    title: "CCP와 DBD — 두 가지 대기압 플라즈마 방식",
    sum: "정밀 처리의 CCP, 대면적 인라인의 DBD",
    lead: "같은 대기압 플라즈마라도 방전 방식에 따라 잘하는 일이 다릅니다. 두 방식의 구조와 쓰임새를 나란히 비교했습니다.",
    body: (
      <>
        <p>
          리바이시스템은 대기압에서 두 가지 방식으로 플라즈마를 만듭니다. 정밀한 세정과 활성화가
          필요한 곳에는 RF 전원을 쓰는 CCP 방식을, 넓은 글라스와 필름을 빠르게 처리하는 인라인
          공정에는 DBD 방식을 씁니다.
        </p>
        <div className="lv-auto lv-auto--wide">
          <figure className="lv-pane" style={{ gap: "14px" }}>
            <span className="lv-mono" style={{ fontSize: "12px", color: "var(--accent)" }}>
              CCP · Capacitively Coupled Plasma
            </span>
            <svg
              viewBox="0 0 360 200"
              role="img"
              aria-label="CCP 방식 단면도. RF 전원이 전극에 연결되고 전극 아래 글로우 플라즈마가 이송 중인 기판을 처리"
              style={{ background: "#fff", borderRadius: "12px" }}
            >
              <circle cx="52" cy="62" r="17" fill="#fff" stroke="#454B48" strokeWidth="1.5" />
              <path
                d="M42 62 C46 52 50 52 52 62 C54 72 58 72 62 62"
                fill="none"
                stroke="#454B48"
                strokeWidth="1.5"
              />
              <path d="M69 62 L136 62" stroke="#454B48" strokeWidth="1.5" />
              <rect
                x="112"
                y="30"
                width="136"
                height="70"
                rx="10"
                fill="#ECEAE5"
                stroke="#8A8F88"
                strokeWidth="1.4"
              />
              <rect x="136" y="46" width="88" height="30" rx="6" fill="#9AA19A" />
              <path d="M180 4 L180 24" stroke="#1F5E99" strokeWidth="1.8" />
              <path d="M174 18 L180 26 L186 18" fill="none" stroke="#1F5E99" strokeWidth="1.8" />
              <path d="M114 104 C150 96 210 96 246 104 L254 130 L106 130 Z" fill="#DCD6FA" />
              <g fill="#7B6CF0">
                <circle cx="140" cy="116" r="2.6" />
                <circle cx="170" cy="110" r="2.6" />
                <circle cx="196" cy="120" r="2.6" />
                <circle cx="224" cy="112" r="2.6" />
              </g>
              <rect x="60" y="132" width="250" height="9" fill="#C9BFAE" />
              <rect x="60" y="141" width="250" height="14" rx="2" fill="#8A8F88" />
              <path d="M130 178 L236 178" stroke="#454B48" strokeWidth="1.4" />
              <path d="M230 173 L238 178 L230 183" fill="none" stroke="#454B48" strokeWidth="1.4" />
              <text
                x="24"
                y="98"
                fontSize="11"
                fill="#454B48"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                RF 13.56MHz
              </text>
              <text
                x="190"
                y="16"
                fontSize="11"
                fill="#1F5E99"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                Ar + O₂
              </text>
              <text
                x="262"
                y="122"
                fontSize="11"
                fill="#5A4BD0"
                style={{ fontFamily: "'Pretendard Variable', Pretendard, sans-serif" }}
              >
                글로우 플라즈마
              </text>
              <text
                x="148"
                y="194"
                fontSize="11"
                fill="#454B48"
                style={{ fontFamily: "'Pretendard Variable', Pretendard, sans-serif" }}
              >
                기판 이송
              </text>
            </svg>
            <h3>CCP — 정밀하고 균일한 글로우 방전</h3>
            <figcaption className="lv-cap">
              평행 전극 사이에 RF 전력을 걸어 고밀도·저온의 글로우 플라즈마를 만듭니다. Ar을
              기반으로 O₂·N₂·CF₄ 같은 기능성 가스를 섞어 세정·활성화·식각까지 다룹니다.
            </figcaption>
          </figure>
          <figure className="lv-pane" style={{ gap: "14px" }}>
            <span className="lv-mono" style={{ fontSize: "12px", color: "var(--accent)" }}>
              DBD · Dielectric Barrier Discharge
            </span>
            <svg
              viewBox="0 0 360 200"
              role="img"
              aria-label="DBD 방식 단면도. 유전체로 덮인 두 전극 사이 틈에서 방전이 일어나고 라디칼이 아래 글라스로 분사"
              style={{ background: "#fff", borderRadius: "12px" }}
            >
              <circle cx="44" cy="70" r="17" fill="#fff" stroke="#454B48" strokeWidth="1.5" />
              <path
                d="M34 70 C38 60 42 60 44 70 C46 80 50 80 54 70"
                fill="none"
                stroke="#454B48"
                strokeWidth="1.5"
              />
              <path d="M61 70 L104 70" stroke="#454B48" strokeWidth="1.5" />
              <rect x="104" y="30" width="58" height="80" rx="6" fill="#9AA19A" />
              <rect x="160" y="30" width="9" height="80" fill="#EADFC8" stroke="#C9BFAE" />
              <rect x="193" y="30" width="9" height="80" fill="#EADFC8" stroke="#C9BFAE" />
              <rect x="200" y="30" width="58" height="80" rx="6" fill="#9AA19A" />
              <path d="M258 70 L296 70 L296 86" stroke="#454B48" strokeWidth="1.5" fill="none" />
              <path
                d="M286 86 L306 86 M290 91 L302 91 M294 96 L298 96"
                stroke="#454B48"
                strokeWidth="1.5"
              />
              <path d="M181 2 L181 24" stroke="#1F5E99" strokeWidth="1.8" />
              <path d="M175 18 L181 26 L187 18" fill="none" stroke="#1F5E99" strokeWidth="1.8" />
              <path
                d="M174 40 L186 50 L174 60 L186 70 L174 80 L186 90 L174 100"
                fill="none"
                stroke="#7B6CF0"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M169 112 L193 112 L232 140 L130 140 Z" fill="#DCD6FA" />
              <rect x="60" y="142" width="250" height="8" fill="#CFE0EE" stroke="#9DB7CF" />
              <g fill="#fff" stroke="#8A8F88" strokeWidth="1.4">
                <circle cx="100" cy="164" r="8" />
                <circle cx="160" cy="164" r="8" />
                <circle cx="220" cy="164" r="8" />
                <circle cx="280" cy="164" r="8" />
              </g>
              <text
                x="12"
                y="106"
                fontSize="11"
                fill="#454B48"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                AC ~24kVp-p
              </text>
              <text
                x="192"
                y="14"
                fontSize="11"
                fill="#1F5E99"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                N₂ / CDA
              </text>
              <text
                x="212"
                y="128"
                fontSize="11"
                fill="#454B48"
                style={{ fontFamily: "'Pretendard Variable', Pretendard, sans-serif" }}
              >
                유전체(세라믹)
              </text>
              <text
                x="124"
                y="192"
                fontSize="11"
                fill="#454B48"
                style={{ fontFamily: "'Pretendard Variable', Pretendard, sans-serif" }}
              >
                글라스 기판 · 롤러 이송
              </text>
            </svg>
            <h3>DBD — 넓고 빠른 인라인 처리</h3>
            <figcaption className="lv-cap">
              유전체(세라믹)로 덮인 전극 사이에서 방전시켜 아크 없이 고농도의 산소 라디칼을
              만듭니다. 질소와 압축 공기로 운전해 유지 비용이 낮습니다.
            </figcaption>
          </figure>
        </div>
        <h2>한눈에 비교</h2>
        <div className="lv-table-wrap">
          <table className="lv-table" style={{ minWidth: "620px" }}>
            <thead>
              <tr>
                <th style={{ width: "22%" }}>항목</th>
                <th>CCP (Ar 대기압)</th>
                <th>DBD (N₂ 대기압)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>방전 원리</td>
                <td>평행 전극 사이 RF 용량 결합 글로우 방전</td>
                <td>유전체 장벽을 둔 전극 사이 고전압 방전</td>
              </tr>
              <tr>
                <td>공정 가스</td>
                <td>Ar 기반 + O₂ · N₂ · CF₄ · H₂</td>
                <td>N₂, CDA(압축 공기)</td>
              </tr>
              <tr>
                <td>전원</td>
                <td className="lv-mono">RF 13.56MHz + 자동 매처</td>
                <td className="lv-mono">AC 고전압 ~24kVp-p · 10W–15kW</td>
              </tr>
              <tr>
                <td>처리 폭</td>
                <td className="lv-mono">30 – 3,000mm</td>
                <td className="lv-mono">1 – 4,000mm (10.5세대 글라스)</td>
              </tr>
              <tr>
                <td>잘하는 일</td>
                <td>정밀 세정, 미세 패턴 활성화, 식각·증착 공정 개발</td>
                <td>대면적 글라스·필름 연속 처리, 인라인 설치</td>
              </tr>
              <tr>
                <td>대표 제품</td>
                <td>
                  <Link href="/products/lcd-1500p">LCD-1500P</Link> ·{" "}
                  <Link href="/products/pla-100">PLA-100</Link> ·{" "}
                  <Link href="/products/smt-p300">SMT-P300</Link>
                </td>
                <td>
                  <Link href="/products/n2-dbd">N₂ DBD 인라인 시리즈</Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <h2>대면적·저전력·저온으로 개발하고 있습니다</h2>
        <div className="lv-auto lv-auto--stats">
          <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
            <strong>3,000mm</strong>
            <span className="lv-cap">대면적 소스 최대 길이 (폭 100mm)</span>
          </div>
          <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
            <strong>&lt; 3kW</strong>
            <span className="lv-cap">3,000mm 소스의 플라즈마 전력</span>
          </div>
          <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
            <strong>≤ 70℃</strong>
            <span className="lv-cap">저온 대기압 플라즈마 최대 온도</span>
          </div>
          <div className="lv-pane lv-stat-box" style={{ gap: "4px" }}>
            <strong>7mm+</strong>
            <span className="lv-cap">시료와의 간격 개발 목표 (기존 3mm 미만)</span>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "rf-frequency",
    cat: "플라즈마 방식",
    date: "2026.11.04",
    read: "4분",
    thumb: "/images/hero-linehead.jpg",
    title: "왜 RF 13.56MHz인가 — 전원 주파수와 플라즈마 품질",
    sum: "연속성·저오존·저온을 함께 갖춘 주파수",
    lead: "전원 주파수는 플라즈마의 품질과 열, 오존 발생량을 좌우합니다. 리바이시스템이 RF 13.56MHz를 쓰는 이유를 설명합니다.",
    body: (
      <>
        <p>
          플라즈마는 전원이 사인파를 반복하는 동안 생겼다 사라지기를 반복합니다. 주파수가 낮을수록
          높은 전압을 걸기 쉽지만 방전이 끊기고 오존이 많이 생깁니다. 주파수가 높을수록 전압은
          낮아도 균일한 플라즈마를 유지하기 쉽습니다. 가스 충돌로 생기는 열도 함께 따져야 합니다.
        </p>
        <div className="lv-table-wrap">
          <table className="lv-table" style={{ minWidth: "620px" }}>
            <thead>
              <tr>
                <th>구분</th>
                <th className="lv-mono">LF 60Hz</th>
                <th className="lv-mono">MF 20kHz</th>
                <th className="lv-mono is-hlh">RF 13.56MHz</th>
                <th className="lv-mono">MW 2.45GHz</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>품질</td>
                <td>낮음</td>
                <td>보통</td>
                <td className="is-hl">높음</td>
                <td>높음</td>
              </tr>
              <tr>
                <td>연속성</td>
                <td>없음</td>
                <td>없음</td>
                <td className="is-hl">있음</td>
                <td>있음</td>
              </tr>
              <tr>
                <td>오존 발생</td>
                <td>많음</td>
                <td>많음</td>
                <td className="is-hl">적음</td>
                <td>적음</td>
              </tr>
              <tr>
                <td>가스 온도</td>
                <td>낮음</td>
                <td>낮음</td>
                <td className="is-hl">낮음</td>
                <td>높음</td>
              </tr>
              <tr>
                <td>플라즈마 형태</td>
                <td>코로나</td>
                <td>유사 글로우</td>
                <td className="is-hl">글로우</td>
                <td>열 아크</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          RF 13.56MHz는 품질이 높고 끊김 없이 이어지면서도 가스 온도가 낮은 유일한 구간입니다. 열에
          약한 필름과 미세 패턴을 다루는 반도체·디스플레이 공정에 맞는 이유입니다.
        </p>
        <h2>대기압에서 글로우 방전을 만드는 것이 핵심입니다</h2>
        <figure className="lv-fig">
          <div className="lv-illus">
            <svg
              viewBox="0 0 600 260"
              role="img"
              aria-label="방전 전류-전압 곡선. 코로나, 글로우, 아크 영역 순서이며 B에서 C 사이가 글로우 영역"
            >
              <rect x="210" y="20" width="150" height="200" fill="#EEEBFC" />
              <path d="M60 220 L60 20 M60 220 L570 220" stroke="#8A8F88" strokeWidth="1.4" />
              <path
                d="M70 214 C110 90 150 60 210 70 L360 74 C380 76 400 200 430 206 C470 212 520 210 560 212"
                fill="none"
                stroke="#1F2421"
                strokeWidth="2.2"
              />
              <g fill="#1F2421">
                <circle cx="70" cy="214" r="4" />
                <circle cx="210" cy="70" r="4" />
                <circle cx="360" cy="74" r="4" />
              </g>
              <g fontSize="13" fill="#1F2421" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                <text x="76" y="206">
                  A
                </text>
                <text x="200" y="58">
                  B
                </text>
                <text x="364" y="62">
                  C
                </text>
              </g>
              <g
                fontSize="13"
                style={{ fontFamily: "'Pretendard Variable', Pretendard, sans-serif" }}
              >
                <text x="96" y="160" fill="#6B6F69">
                  코로나
                </text>
                <text x="246" y="110" fill="#5A4BD0">
                  글로우 영역
                </text>
                <text x="452" y="190" fill="#6B6F69">
                  아크
                </text>
                <text x="18" y="30" fill="#6B6F69">
                  전압
                </text>
                <text x="530" y="244" fill="#6B6F69">
                  전류
                </text>
              </g>
            </svg>
          </div>
          <figcaption>
            그림 3. 방전 전류–전압 곡선. 기존 대기압 플라즈마는 글로우 영역(B–C)이 거의 없거나 매우
            좁습니다.
          </figcaption>
        </figure>
        <p>
          반도체·디스플레이 진공 공정에서 쓰는 플라즈마는 글로우 플라즈마입니다. 대기압에서는 이
          영역을 유지하기가 매우 어려운데, 리바이시스템의 고밀도 대기압 플라즈마 소스는 진공이 아닌
          대기압에서 글로우 방전을 만들어 냅니다.
        </p>
      </>
    ),
  },
  {
    id: "reliability",
    cat: "신뢰성",
    date: "2026.11.11",
    read: "4분",
    thumb: "/images/prod-n2-unit.jpg",
    title: "파티클과 열을 관리하는 소스 설계",
    sum: "편차 2° 이내, 세라믹 100℃ 이하 유지",
    lead: "양산 라인에서 오래 쓰려면 처리 품질만큼 오염과 내구성이 중요합니다. 파티클을 줄이고 열을 관리하는 구조를 소개합니다.",
    body: (
      <>
        <h2>파티클이 생기는 곳과 가스가 지나는 길을 나눴습니다</h2>
        <p>
          전극 가장자리의 부분 방전 영역은 미세 파티클이 생기는 원인입니다. 일반적인 구조에서는 공정
          가스가 이 영역을 지나면서 파티클을 처리물 위로 실어 나릅니다. 리바이시스템은 파티클이
          생기는 영역과 가스 경로를 분리해 오염을 줄였습니다.
        </p>
        <figure className="lv-fig">
          <div className="lv-auto lv-auto--wide">
            <div className="lv-pane">
              <b style={{ color: "var(--muted)" }}>일반 구조</b>
              <svg
                viewBox="0 0 300 180"
                role="img"
                aria-label="일반 구조. 가스가 부분 방전 영역을 지나 파티클이 기판에 떨어짐"
                style={{ background: "#fff", borderRadius: "12px" }}
              >
                <rect x="70" y="24" width="160" height="56" rx="8" fill="#9AA19A" />
                <rect
                  x="62"
                  y="80"
                  width="30"
                  height="22"
                  rx="4"
                  fill="#F6DFC6"
                  stroke="#E0892B"
                  strokeDasharray="3 3"
                />
                <g fill="#E0892B">
                  <circle cx="72" cy="90" r="2.6" />
                  <circle cx="82" cy="96" r="2.2" />
                  <circle cx="96" cy="128" r="2.6" />
                  <circle cx="120" cy="140" r="2.6" />
                  <circle cx="150" cy="146" r="2.6" />
                </g>
                <path d="M40 92 L150 92 L150 130" fill="none" stroke="#1F5E99" strokeWidth="1.8" />
                <path
                  d="M144 124 L150 132 L156 124"
                  fill="none"
                  stroke="#1F5E99"
                  strokeWidth="1.8"
                />
                <text
                  x="30"
                  y="76"
                  fontSize="10"
                  fill="#B06A1E"
                  style={{ fontFamily: "'Pretendard Variable', Pretendard, sans-serif" }}
                >
                  부분 방전
                </text>
                <text
                  x="166"
                  y="116"
                  fontSize="10"
                  fill="#1F5E99"
                  style={{ fontFamily: "'Pretendard Variable', Pretendard, sans-serif" }}
                >
                  가스 경로
                </text>
                <rect x="30" y="150" width="240" height="10" fill="#C9BFAE" />
              </svg>
              <span className="lv-cap">
                가스가 부분 방전 영역을 통과하며 파티클이 처리물에 떨어집니다.
              </span>
            </div>
            <div className="lv-pane">
              <b style={{ color: "var(--accent)" }}>리바이시스템 구조</b>
              <svg
                viewBox="0 0 300 180"
                role="img"
                aria-label="리바이시스템 구조. 가스 경로가 부분 방전 영역과 분리되어 기판이 깨끗함"
                style={{ background: "#fff", borderRadius: "12px" }}
              >
                <rect x="70" y="24" width="160" height="56" rx="8" fill="#9AA19A" />
                <rect
                  x="62"
                  y="80"
                  width="30"
                  height="22"
                  rx="4"
                  fill="#F6DFC6"
                  stroke="#E0892B"
                  strokeDasharray="3 3"
                />
                <g fill="#E0892B">
                  <circle cx="72" cy="90" r="2.6" />
                  <circle cx="82" cy="96" r="2.2" />
                </g>
                <rect
                  x="56"
                  y="74"
                  width="42"
                  height="34"
                  rx="6"
                  fill="none"
                  stroke="#454B48"
                  strokeWidth="1.4"
                />
                <path
                  d="M270 50 L250 50 L250 100 L170 100 L170 130"
                  fill="none"
                  stroke="#1F5E99"
                  strokeWidth="1.8"
                />
                <path
                  d="M164 124 L170 132 L176 124"
                  fill="none"
                  stroke="#1F5E99"
                  strokeWidth="1.8"
                />
                <text
                  x="16"
                  y="124"
                  fontSize="10"
                  fill="#454B48"
                  style={{ fontFamily: "'Pretendard Variable', Pretendard, sans-serif" }}
                >
                  격리된 방전 영역
                </text>
                <text
                  x="180"
                  y="122"
                  fontSize="10"
                  fill="#1F5E99"
                  style={{ fontFamily: "'Pretendard Variable', Pretendard, sans-serif" }}
                >
                  분리된 가스 경로
                </text>
                <rect x="30" y="150" width="240" height="10" fill="#C9BFAE" />
              </svg>
              <span className="lv-cap">
                가스는 방전 영역을 거치지 않고 처리물로 바로 내려갑니다.
              </span>
            </div>
          </div>
          <figcaption>그림 4. 공정 가스 경로 비교 (단면 개념도)</figcaption>
        </figure>
        <div className="lv-eq" style={{ gap: "24px" }}>
          <svg
            viewBox="0 0 220 110"
            width="220"
            height="110"
            role="img"
            aria-label="처리 영역별 접촉각 분포. 평균 주변에 좁게 모여 있음"
            style={{ flexShrink: "0" }}
          >
            <g fill="#C9D8E8">
              <rect x="20" y="88" width="18" height="12" />
              <rect x="40" y="70" width="18" height="30" />
              <rect x="60" y="44" width="18" height="56" />
              <rect x="80" y="18" width="18" height="82" />
              <rect x="100" y="10" width="18" height="90" />
              <rect x="120" y="28" width="18" height="72" />
              <rect x="140" y="56" width="18" height="44" />
              <rect x="160" y="80" width="18" height="20" />
              <rect x="180" y="92" width="18" height="8" />
            </g>
            <path
              d="M16 98 C50 96 70 30 108 10 C146 30 166 96 202 98"
              fill="none"
              stroke="#1F5E99"
              strokeWidth="2"
            />
            <path d="M10 100 L210 100" stroke="#8A8F88" />
          </svg>
          <div style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", gap: "6px" }}>
            <span className="lv-mono" style={{ fontSize: "26px", color: "var(--accent)" }}>
              σ ≤ 2°
            </span>
            <b>처리 영역 전체의 접촉각 편차</b>
            <span className="lv-cap">
              공정 능력 분석에서 플라즈마 발생 영역 전체에 고른 세정 효과를 확인했습니다.
            </span>
          </div>
        </div>
        <h2>열을 흩어야 세라믹이 오래 갑니다</h2>
        <p>
          플라즈마 소스의 세라믹 부품은 열에 쉽게 깨집니다. 세라믹 표면 온도를 100℃ 아래로
          유지하도록 냉각과 열 방출 구조를 최적화해 핵심 부품의 기계적 파손을 막았습니다.
        </p>
        <div className="lv-pane lv-bars">
          <div className="lv-bar-row">
            <div>
              <span>소스 외부 온도</span>
              <span className="lv-mono" style={{ color: "var(--ink)" }}>
                50℃
              </span>
            </div>
            <div className="lv-bar">
              <i style={{ width: "50%", background: "#8FB0CF" }}></i>
            </div>
          </div>
          <div className="lv-bar-row">
            <div>
              <span>소스 내부 온도</span>
              <span className="lv-mono" style={{ color: "var(--ink)" }}>
                80℃
              </span>
            </div>
            <div className="lv-bar">
              <i style={{ width: "80%", background: "var(--accent)" }}></i>
            </div>
          </div>
          <div className="lv-bar-row">
            <div>
              <span>세라믹 유지 한계</span>
              <span className="lv-mono" style={{ color: "var(--warn)" }}>
                100℃
              </span>
            </div>
            <div className="lv-bar" style={{ borderRight: "3px solid var(--warn)" }}>
              <i
                style={{
                  width: "100%",
                  background: "repeating-linear-gradient(90deg,#E3DDD1 0 6px,#D7CFC0 6px 12px)",
                }}
              ></i>
            </div>
          </div>
          <span className="lv-cap">냉각 방식 — 처리폭 300mm 이하 공랭, 300mm 초과 수냉</span>
        </div>
      </>
    ),
  },
  {
    id: "downloads",
    read: null,
    cat: "자료 다운로드",
    date: "2026.11.25",
    thumb: "/images/prod-lcd1500p.jpg",
    title: "기술 자료 다운로드",
    sum: "회사소개서 · 카탈로그 · 시험 자료",
    lead: "회사소개서와 제품 카탈로그, 시험 자료를 PDF로 받아보실 수 있습니다. 공개 승인된 자료부터 순서대로 올립니다.",
    body: (
      <>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div
            className="lv-pane"
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: "16px",
              padding: "16px 20px",
            }}
          >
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
              className="lucide lucide-download"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", flex: "1" }}>
              <b style={{ fontSize: "15px" }}>회사소개서 2026</b>
              <span className="lv-cap">PDF · 준비 중</span>
            </div>
          </div>
          <div
            className="lv-pane"
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: "16px",
              padding: "16px 20px",
            }}
          >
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
              className="lucide lucide-download"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", flex: "1" }}>
              <b style={{ fontSize: "15px" }}>대기압 플라즈마 카탈로그 (Ar · N₂ DBD)</b>
              <span className="lv-cap">PDF · 준비 중</span>
            </div>
          </div>
          <div
            className="lv-pane"
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: "16px",
              padding: "16px 20px",
            }}
          >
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
              className="lucide lucide-download"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", flex: "1" }}>
              <b style={{ fontSize: "15px" }}>진공 플라즈마 V-600 사양서</b>
              <span className="lv-cap">PDF · 준비 중</span>
            </div>
          </div>
          <div
            className="lv-pane"
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: "16px",
              padding: "16px 20px",
            }}
          >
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
              className="lucide lucide-download"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", flex: "1" }}>
              <b style={{ fontSize: "15px" }}>접촉각 시험 데이터 시트</b>
              <span className="lv-cap">PDF · 준비 중</span>
            </div>
          </div>
        </div>
        <p className="lv-cap">
          파일을 받는 대로 다운로드 버튼을 연결합니다. 급하신 자료는 상담 신청에 남겨주시면 메일로
          보내드립니다.
        </p>
      </>
    ),
  },
];

/** 기술 글 목록. filter.cat 으로 분류를 거릅니다. 분류 "전체" 또는 빈 값은 거르지 않습니다. */
export async function getTechArticles(filter = {}) {
  return filterItems(await fetchContents("/technology"), { cat: filter.cat });
}

/** 기술 글 하나. 없으면 null */
export async function getTechArticle(id) {
  return fetchContent("/technology", id);
}

/** 분류 칩 목록 */
export async function getTechCategories() {
  return [...categories];
}

/* 만들기·고치기·지우기 (규칙: src/lib/store.js) */
const REQUIRED = ["cat", "title"];

/** 기술 글 만들기. data = 위 "필드" 모양. options.at = 넣을 자리(없으면 목록 끝). 반환: 만든 글
    id 가 규칙에 맞지 않거나 겹치면, 필수 칸이 비면 DataError */
export async function createTechArticle(data, options = {}) {
  return createItem(articles, data, { required: REQUIRED, at: options.at });
}

/** 기술 글 고치기. patch 에 보낸 필드만 바뀝니다. 반환: 고친 글, 없으면 null */
export async function updateTechArticle(id, patch) {
  return updateItem(articles, id, patch, { required: REQUIRED });
}

/** 기술 글 지우기. 반환: 지웠으면 true, 없으면 false */
export async function deleteTechArticle(id) {
  return deleteItem(articles, id);
}
