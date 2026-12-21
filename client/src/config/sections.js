/* 블로그형 페이지(주요제품·적용사례·최신기술·회사소개·뉴스)의 화면 문구
   원본: kkk/js/pages/*.js 의 LV.blog({ ... }) 설정 중 글 배열과 분류를 뺀 부분
   글·분류 같은 데이터는 src/data/ 에 있고, 여기는 화면 제목·설명·버튼 문구만 둡니다.
   base: 주소 첫 경로 · pageSize: 목록 처음 개수 · nextWord: "이전/다음 ○○" 의 낱말
   emptyText: 조건에 맞는 글이 0건일 때 문구 (없으면 "조건에 맞는 글이 없습니다")
   sideCta·cta: 왼쪽 아래·본문 아래 상담 안내 (href 없으면 /request)
   card: 목록 페이지(/products 등) 오른쪽 카드에 넣을 필드 이름 (components/BlogLayout)
     summary 한 줄 요약 · key 핵심 수치·결과 (사진 thumb · 분류 cat · 제목 title 은 공통) */

const sections = {
  products: {
    base: "products",
    eyebrow: "Products · Systems",
    title: "주요제품",
    crumbs: "주요제품",
    nextWord: "제품",
    emptyText: "조건에 맞는 제품이 없습니다",
    card: { summary: "lead", key: "sum" },
    desc: "처리 방식과 처리 폭, 가스로 장비를 고르세요. 맞는 장비가 없으면 공정에 맞춰 새로 설계합니다.",
    sideCta: {
      title: "맞는 설비가 없으신가요?",
      text: "3D CAD 기구설계와 PLC·HMI 제어설계로 공정에 맞는 장비를 새로 만듭니다.",
      label: "맞춤 설비 상담",
    },
    cta: {
      title: "사양 상담과 견적",
      text: "처리 폭, 라인 속도, 설치 공간을 알려주시면 사양을 맞춰 견적을 드립니다.",
      label: "견적 문의하기",
    },
  },
  projects: {
    base: "projects",
    eyebrow: "Applications · Reference",
    title: "적용사례",
    crumbs: "적용사례",
    nextWord: "사례",
    emptyText: "조건에 맞는 사례가 없습니다",
    card: { summary: "lead", key: "result" },
    pageSize: 6,
    desc: "공개가 가능한 제작·납품 사례입니다. 문제, 해결 방법, 결과 수치 순서로 정리했습니다.",
    sideCta: {
      title: "비슷한 공정을 운영하고 계신가요?",
      text: "현재 공정과 문제점을 알려주시면 가까운 사례와 함께 설비를 제안드립니다.",
      label: "비슷한 공정 상담하기",
    },
    cta: {
      title: "이 사례와 비슷한 공정이신가요?",
      text: "사례 제목을 함께 남겨주시면 담당 엔지니어가 이어서 상담드립니다.",
      label: "유사 공정 상담하기",
    },
  },
  technology: {
    base: "technology",
    eyebrow: "Technology · Data",
    title: "최신기술",
    crumbs: "최신기술",
    card: { summary: "lead", key: "sum" },
    desc: "플라즈마가 표면을 어떻게 바꾸는지, 그림과 데이터로 차분하게 정리했습니다.",
    sideCta: {
      title: "적용 설비나 공정 조건이 궁금하신가요?",
      text: "소재와 처리 폭, 공정 환경을 알려주시면 적용 가능한 설비 구성을 안내해 드립니다.",
      label: "설비·공정 문의하기",
    },
    cta: {
      title: "우리 공정에는 어떤 방식이 맞을까요?",
      text: "소재와 처리 폭, 라인 속도를 알려주시면 맞는 방식과 장비를 제안드립니다.",
      label: "공정 상담하기",
    },
  },
  news: {
    base: "news",
    eyebrow: "News · Press",
    title: "뉴스·자료",
    crumbs: "뉴스·자료",
    desc: "회사 소식, 언론보도, 기술 블로그와 영상을 한 곳에서 봅니다.",
    sideCta: {
      title: "기술 자료가 필요하신가요?",
      text: "카탈로그와 시험 자료는 자료 다운로드에서 받으실 수 있습니다.",
      label: "자료 다운로드",
      href: "/technology/downloads",
    },
  },
  about: {
    base: "about",
    eyebrow: "About Levi system",
    title: "회사소개",
    crumbs: "회사소개",
    nextWord: "페이지",
    desc: "플라즈마 표면처리와 공장 자동화 설비를 직접 설계·제작하는 B2B 장비 회사입니다.",
    sideCta: {
      title: "공정 상담이 필요하신가요?",
      text: "담당 엔지니어가 소재와 공정 조건을 확인하고 연락드립니다.",
      label: "견적·상담 신청",
    },
  },
};

export default sections;
