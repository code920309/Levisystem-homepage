/* 뉴스·자료 글 데이터
   원본: kkk/js/pages/news.js 의 posts 배열 (본문 html → JSX)

   화면은 이 파일의 배열을 직접 읽지 않고 아래 export 함수로만 읽습니다.
   나중에 관리자(CMS)에서 등록·수정하게 되면 함수 안쪽만 API·DB 호출로 바꾸면 됩니다.
   그래서 지금 데이터가 파일 안에 있어도 함수는 모두 async 입니다(부르는 쪽은 await).

   필드
   id(주소 /news/id) · cat(태그: 블로그 / 언론보도 / 영상) · date · read(선택, 읽는 시간) · thumb(목록 사진) · title
   sum(목록 요약) · lead(본문 첫 문단) · body(본문 JSX)
   값 규칙
   - 반드시 있어야 하는 항목인데 자료가 없으면 "[확인 필요]" 문자열을 넣습니다. 임의로 만들어 넣지 않습니다.
   - null 은 "이 글에는 해당 없음"입니다(예: 비교표 글의 배지). 화면에 표시하지 않습니다.
   - 본문 안의 "확인 필요", "[ … ]" 표시는 원본에서 아직 자료를 받지 못한 자리입니다. */

import Link from "next/link";

import { fetchContent, fetchContents } from "@/lib/api";
import { filterItems } from "@/lib/filters";
import { createItem, updateItem, deleteItem } from "@/lib/store";

const tags = ["전체", "블로그", "언론보도", "영상"];

/* 화면은 이제 DB(server API)를 읽습니다. 아래 posts 배열은 화면에 나오지 않으며, DB 로 옮길 원본으로만 남겨 둡니다.
   맨 아래 만들기·고치기·지우기 함수도 이 배열만 바꾸므로 화면·DB 에 반영되지 않습니다. */
const posts = [
  {
    id: "sample-test",
    cat: "블로그",
    date: "2026.11.20",
    read: "3분",
    thumb: "/images/case-fpcb-after.jpg",
    title: "샘플 테스트는 이렇게 진행됩니다 — 접수부터 접촉각 리포트까지",
    sum: "신청 → 발송 → 처리 → 측정 → 리포트",
    lead: "장비를 들이기 전에 우리 소재에 효과가 있는지 먼저 확인하실 수 있습니다. 샘플 테스트 절차를 안내합니다.",
    body: (
      <>
        <div className="lv-steps">
          <span style={{ display: "contents" }}>
            <div className="lv-pane" style={{ flex: "1 1 150px" }}>
              <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
                STEP 1
              </span>
              <h3>신청</h3>
              <span className="lv-cap">
                상담 신청에서 ‘샘플 테스트’를 고르고 소재와 목적을 적어 주세요.
              </span>
            </div>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <div className="lv-pane" style={{ flex: "1 1 150px" }}>
              <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
                STEP 2
              </span>
              <h3>샘플 발송</h3>
              <span className="lv-cap">처리할 샘플을 본사로 보내 주세요.</span>
            </div>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <div className="lv-pane" style={{ flex: "1 1 150px" }}>
              <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
                STEP 3
              </span>
              <h3>플라즈마 처리</h3>
              <span className="lv-cap">소재에 맞는 방식과 가스, 속도로 처리합니다.</span>
            </div>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <div className="lv-pane" style={{ flex: "1 1 150px" }}>
              <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
                STEP 4
              </span>
              <h3>접촉각 측정</h3>
              <span className="lv-cap">처리 전후 접촉각을 같은 조건으로 잽니다.</span>
            </div>
            <i aria-hidden="true">›</i>
          </span>
          <span style={{ display: "contents" }}>
            <div className="lv-pane" style={{ flex: "1 1 150px" }}>
              <span className="lv-mono" style={{ fontSize: "11px", color: "var(--accent)" }}>
                STEP 5
              </span>
              <h3>결과 리포트</h3>
              <span className="lv-cap">측정값과 사진, 추천 장비를 정리해 보내드립니다.</span>
            </div>
          </span>
        </div>
        <h2>보내실 곳</h2>
        <div className="lv-pane">
          <b>(주)리바이시스템</b>
          <span className="lv-cap">
            경기도 수원시 권선구 오목천로152번길 40, 608호 · 031-375-2784
          </span>
        </div>
        <h2>이런 결과를 받아보실 수 있습니다</h2>
        <div className="lv-auto">
          <figure className="lv-fig">
            <img
              src="/images/case-fpcb-before.jpg"
              alt="처리 전 접촉각 66도"
              loading="lazy"
              style={{ aspectRatio: "6/5" }}
            />
            <figcaption>처리 전 — 66°</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/case-fpcb-after.jpg"
              alt="처리 후 접촉각 5도"
              loading="lazy"
              style={{ aspectRatio: "6/5" }}
            />
            <figcaption>처리 후 — 5°</figcaption>
          </figure>
        </div>
        <p>
          소요 기간과 비용은 샘플 종류와 수량에 따라 달라집니다.{" "}
          <Link href="/request">상담 신청</Link>에 남겨 주시면 담당자가 안내드립니다.
        </p>
      </>
    ),
  },
  {
    id: "jump-startup",
    read: null,
    cat: "언론보도",
    date: "2024.08.02",
    thumb: "/images/press-cover.jpg",
    title: "척척박사 ‘플라즈마’로 세계시장 넘본다",
    sum: "점프! 청년창업사관학교 소개 기사",
    lead: "청년창업사관학교 출신 기업을 소개하는 ‘점프!’ 기획 기사에 리바이시스템과 박종헌 대표가 소개되었습니다.",
    body: (
      <>
        <div className="lv-auto lv-auto--wide">
          <figure className="lv-fig">
            <img
              src="/images/press-cover.jpg"
              alt="잡지 표지"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>게재 잡지 표지</figcaption>
          </figure>
          <figure className="lv-fig">
            <img
              src="/images/press-magazine.jpg"
              alt="잡지 기사 지면"
              loading="lazy"
              style={{ aspectRatio: "3/4" }}
            />
            <figcaption>기사 지면</figcaption>
          </figure>
        </div>
        <p className="lv-cap">기사 원문 링크와 게재 매체·호수는 확인 후 추가합니다.</p>
      </>
    ),
  },
  {
    id: "asiae-skin",
    read: null,
    cat: "언론보도",
    date: "2013.01.21",
    thumb: "/images/press-asiae.jpg",
    title: "플라즈마 피부재생기, 美 독점 깬 사나이",
    sum: "아시아경제 대표 인터뷰",
    lead: "아시아경제 인터뷰에서 박종헌 대표가 국내 최초, 세계 두 번째로 개발한 플라즈마 피부재생기의 기술 경쟁력과 해외 진출 계획을 밝혔습니다.",
    body: (
      <>
        <figure className="lv-fig">
          <img
            src="/images/press-asiae.jpg"
            alt="아시아경제 기사 지면"
            loading="lazy"
            className="is-contain"
            style={{ aspectRatio: "4/3" }}
          />
          <figcaption>아시아경제 지면</figcaption>
        </figure>
      </>
    ),
  },
  {
    id: "asiae-global",
    read: null,
    cat: "언론보도",
    date: "2024.07.11",
    thumb: "/images/dev-skin.jpg",
    title: "‘플라즈마’로 세계 시장 빛 낸다",
    sum: "아시아경제",
    lead: "플라즈마 응용 분야의 성장과 리바이시스템의 사업 계획을 다룬 아시아경제 기사입니다.",
    body: (
      <>
        <p className="lv-cap">기사 본문 요약과 원문 링크는 확인 후 추가합니다.</p>
      </>
    ),
  },
  {
    id: "videos",
    read: null,
    cat: "영상",
    date: "2026.11.25",
    thumb: "/images/prod-jet-line.jpg",
    title: "유튜브 영상 모음",
    sum: "플라즈마 · 바이오 · 생산자동화",
    lead: "장비가 실제로 돌아가는 모습을 영상으로 확인하세요. 공식 채널에서 전체 영상을 보실 수 있습니다.",
    body: (
      <>
        <h2>플라즈마</h2>
        <div className="lv-video-list">
          <a href="https://www.youtube.com/watch?v=_M0D0iGCezQ" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            대기압 플라즈마 _ (주)리바이시스템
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
          <a href="https://www.youtube.com/watch?v=NMKUa39MLkA" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            대기압 플라즈마 세정 시스템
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
          <a href="https://www.youtube.com/watch?v=gIqCCDPbuhw" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            아르곤 플라즈마 클리너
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
          <a href="https://www.youtube.com/watch?v=i9SQ175IImk" target="_blank" rel="noreferrer">
            <svg width="20" height="14" viewBox="0 0 22 16" aria-hidden="true">
              <rect x=".5" y=".5" width="21" height="15" rx="4" fill="none" stroke="currentColor" />
              <path d="M9 5 L14 8 L9 11 Z" fill="currentColor" />
            </svg>
            대기압 플라즈마 800mm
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
        <h2>바이오</h2>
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
        <h2>생산자동화</h2>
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
        <a
          className="lv-btn lv-btn--line lv-btn--sm lv-self-start"
          href="https://www.youtube.com/@levisystem"
          target="_blank"
          rel="noreferrer"
        >
          유튜브 채널 바로가기
        </a>
      </>
    ),
  },
];

/** 글 목록(최신순 = 배열 순서). tag 로 거릅니다. 태그 "전체" 또는 빈 값은 거르지 않습니다. */
export async function getPosts(tag) {
  return filterItems(await fetchContents("/news"), { cat: tag });
}

/** 글 하나. 없으면 null */
export async function getPost(id) {
  return fetchContent("/news", id);
}

/** 태그 칩 목록 */
export async function getPostTags() {
  return [...tags];
}

/* 만들기·고치기·지우기 (규칙: src/lib/store.js) */
const REQUIRED = ["cat", "title"];

/** 글 만들기. data = 위 "필드" 모양. 목록이 최신순이라 기본으로 맨 앞에 넣습니다
    (options.at 으로 자리 지정 가능). 반환: 만든 글. id 가 맞지 않거나 겹치면, 필수 칸이 비면 DataError */
export async function createPost(data, options = {}) {
  return createItem(posts, data, { required: REQUIRED, at: options.at ?? 0 });
}

/** 글 고치기. patch 에 보낸 필드만 바뀝니다. 반환: 고친 글, 없으면 null */
export async function updatePost(id, patch) {
  return updateItem(posts, id, patch, { required: REQUIRED });
}

/** 글 지우기. 반환: 지웠으면 true, 없으면 false */
export async function deletePost(id) {
  return deleteItem(posts, id);
}
