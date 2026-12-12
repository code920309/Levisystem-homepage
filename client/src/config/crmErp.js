/* CRM + ERP 통합 관리 워크스페이스 설정
   설계 기준 문서: doc/crm-erp-architecture.md
   홈페이지 CMS(/admin)와 분리된 프로젝트(ETO/MTO) 중심 통합 업무 구조입니다. */

export const CRM_ERP_ROLES = [
  "총괄 관리자",
  "영업(CRM) 담당",
  "설계(ENG) 담당",
  "생산/조달(ERP) 담당",
  "품질/CS 담당",
  "경영/정산 담당",
];

/* 표준 17단계 업무 프로세스 (4개 Phase) */
export const PROJECT_STAGES = [
  { code: "01", phase: "CRM", label: "고객 문의 및 상담", moduleId: "inquiries" },
  { code: "02", phase: "CRM", label: "요구사항 파악 및 미팅", moduleId: "inquiries" },
  { code: "03", phase: "CRM", label: "장비 사양/제작성 검토", moduleId: "inquiries" },
  { code: "04", phase: "CRM", label: "견적서 작성 및 제출", moduleId: "contracts" },
  { code: "05", phase: "CRM", label: "계약 체결 또는 PO 접수", moduleId: "contracts" },
  { code: "06", phase: "ENG/조달", label: "프로젝트 등록", moduleId: "projects" },
  { code: "07", phase: "ENG/조달", label: "장비 설계 및 도면 작성", moduleId: "designs" },
  { code: "08", phase: "ENG/조달", label: "BOM 작성/필요 부품 확인", moduleId: "bom" },
  { code: "09", phase: "ENG/조달", label: "부품 구매/외주 가공 요청", moduleId: "purchases" },
  { code: "10", phase: "ENG/조달", label: "부품 입고 및 재고 확인", moduleId: "bom" },
  { code: "11", phase: "제작/검증", label: "장비 제작 및 조립", moduleId: "production-qc" },
  { code: "12", phase: "제작/검증", label: "성능 시험 및 품질검사", moduleId: "production-qc" },
  { code: "13", phase: "제작/검증", label: "고객 검수(FAT)", moduleId: "production-qc" },
  { code: "14", phase: "납품/정산/CS", label: "장비 납품 및 설치", moduleId: "production-qc" },
  { code: "15", phase: "납품/정산/CS", label: "정상 작동 확인(SAT)", moduleId: "production-qc" },
  { code: "16", phase: "납품/정산/CS", label: "대금 수금 및 원가 정산", moduleId: "settlements" },
  { code: "17", phase: "납품/정산/CS", label: "사후관리 및 유지보수", moduleId: "as-tickets" },
];

/* 프로젝트 통합 상세 허브 6개 탭 스키마 */
export const PROJECT_HUB_TABS = [
  {
    id: "spec-contract",
    label: "사양/계약",
    desc: "고객 요구사항, 공정 사양(소재/처리폭/가스), 견적 및 계약(PO), 분할 수금 조건",
    fields: [
      ["프로젝트 코드", "채번 규칙 확정 후 자동 부여 (예: LV-2026-001)"],
      ["생산 방식", "ETO (주문설계생산) / MTO (주문생산)"],
      ["대상 공정/사양", "대기압/진공, 처리 폭, 라인 속도, 전원 사양"],
      ["계약/PO 정보", "계약번호, 계약금액, 납기 예정일, 계약금/중도금/잔금 조건"],
    ],
  },
  {
    id: "design-bom",
    label: "도면/BOM",
    desc: "설계 도면 버전(Rev) 이력 및 장비 구성품(챔버, 펌프, 전원, PLC 등) 소요량 목록",
    columns: ["구분", "도면/품목번호", "품목명 및 규격", "버전(Rev)", "소요량", "승인/재고 상태"],
  },
  {
    id: "purchase-inbound",
    label: "구매/외주/입고",
    desc: "부품 발주, 외주 가공 요청, 발주 대비 입고/부분입고/미입고 현황",
    columns: ["발주번호", "유형(구매/외주)", "공급/가공업체", "발주/입고/미입고", "입고 예정일", "진행 상태"],
  },
  {
    id: "prod-qc-delivery",
    label: "제작/품질/납품",
    desc: "기구/전장 조립 공정, 사내 성능 시험 성적, 고객 검수(FAT), 납품/설치/정상작동(SAT)",
    columns: ["공정 단계", "담당자", "점검/시험 기준", "측정/검수 결과", "완료일", "승인 여부"],
  },
  {
    id: "settlement-cost",
    label: "수금/원가",
    desc: "계약금/중도금/잔금 분할 수금 현황과 예상 원가 대비 실제 발생 원가(부품/외주/경비)",
    columns: ["구분(수금/비용)", "항목", "예정/예산 금액", "실제 금액", "차액/미수금", "상태"],
  },
  {
    id: "after-service",
    label: "A/S",
    desc: "납품 장비 시리얼, 무상보증 기간, 장애/소모품 교체 및 유지보수 이력",
    columns: ["접수번호", "장비 시리얼", "요청/증상", "조치 내역", "담당 엔지니어", "처리 상태"],
  },
];

/* 5개 그룹 13개 메뉴 (통합 대시보드 + 추천 12개 실무 메뉴) */
export const CRM_ERP_GROUPS = [
  {
    key: "overview",
    label: "OVERVIEW",
    items: [
      {
        id: "dashboard",
        label: "경영 대시보드",
        domain: "INTEGRATED",
        phase: "전체",
        desc: "17단계 업무 파이프라인 현황과 수주/미입고/미수금/일정 지연을 한눈에 확인합니다.",
      },
    ],
  },
  {
    key: "crm",
    label: "CRM - 수주 전(영업/계약)",
    items: [
      {
        id: "customers",
        label: "고객/거래처 관리",
        domain: "CRM",
        phase: "1단계",
        desc: "고객사, 연구기관, 외주/공급처 및 담당자 연락처와 거래 이력을 관리합니다.",
        primaryAction: "신규 거래처 등록",
        columns: ["거래처명", "구분(고객/공급/외주)", "산업 분야", "주 담당자", "연락처", "최근 이력일"],
        linksTo: [
          { target: "inquiries", label: "상담/영업 보기" },
          { target: "projects", label: "연결 프로젝트" },
        ],
      },
      {
        id: "inquiries",
        label: "상담/영업 관리",
        domain: "CRM",
        phase: "1단계",
        desc: "홈페이지(/request), 전화, 이메일 문의를 통합 관리하고 요구사항 미팅 및 장비 제작 가능 여부를 검토합니다.",
        primaryAction: "상담/사양검토 등록",
        columns: ["접수번호", "유입경로", "고객사", "대상 공정/요구사항", "제작성 검토", "단계(01-03)"],
        linksTo: [
          { target: "contracts", label: "견적/계약으로 전환" },
          { target: "customers", label: "고객사 정보" },
        ],
      },
      {
        id: "contracts",
        label: "견적/계약 관리",
        domain: "CRM",
        phase: "1단계",
        desc: "장비 사양 기반 견적서 버전 이력과 계약서/고객 발주서(PO), 분할 수금 조건을 관리합니다.",
        primaryAction: "견적/계약 등록",
        columns: ["문서번호", "고객사", "장비명/사양", "견적/계약 금액", "수금 조건", "상태(04-05)"],
        linksTo: [
          { target: "projects", label: "확정 계약 -> 프로젝트 등록" },
          { target: "settlements", label: "수금 일정 연동" },
        ],
      },
    ],
  },
  {
    key: "eng",
    label: "ENG/조달 - 수주 후",
    items: [
      {
        id: "projects",
        label: "프로젝트 관리(허브)",
        domain: "ERP",
        phase: "1단계",
        desc: "수주 장비 건을 프로젝트 단위로 등록하고 17단계 진행률과 사양/도면/BOM/제작/검수/수금을 통합 관리합니다.",
        primaryAction: "신규 프로젝트 등록",
        columns: ["프로젝트 코드", "고객사", "장비명", "생산방식(ETO/MTO)", "현재 단계(01-17)", "납기일"],
        linksTo: [
          { target: "designs", label: "설계/도면" },
          { target: "bom", label: "BOM/재고" },
          { target: "purchases", label: "구매/외주" },
        ],
      },
      {
        id: "designs",
        label: "설계/도면 관리",
        domain: "ERP",
        phase: "1단계",
        desc: "프로젝트별 기구/전장/PLC 도면 파일과 수정 사유, 변경 전후 버전(Rev), 승인 상태를 관리합니다.",
        primaryAction: "도면 등록(Rev)",
        columns: ["도면번호", "연결 프로젝트", "도면명", "버전(Rev)", "설계자/수정사유", "승인 상태"],
        linksTo: [
          { target: "bom", label: "BOM 작성/확인" },
          { target: "purchases", label: "외주가공 도면 전달" },
        ],
      },
      {
        id: "bom",
        label: "BOM/재고 관리",
        domain: "ERP",
        phase: "1-2단계",
        desc: "장비별 BOM 소요량 산출과 일반 보유 재고/프로젝트 할당 재고 구분, 입출고 수량을 관리합니다.",
        primaryAction: "BOM/품목 등록",
        columns: ["품목코드", "품목명/규격", "구분(할당/공용)", "필요/현재고", "안전재고", "부족 여부"],
        linksTo: [
          { target: "purchases", label: "부족 부품 구매/외주 요청" },
          { target: "projects", label: "투입 프로젝트" },
        ],
      },
      {
        id: "purchases",
        label: "구매/외주 관리",
        domain: "ERP",
        phase: "1단계",
        desc: "부품 구매 발주와 외부 업체 가공 의뢰, 발주 대비 입고/부분입고/미입고 및 납기 지연을 관리합니다.",
        primaryAction: "구매/외주 발주",
        columns: ["발주번호", "구분(구매/외주)", "공급/가공업체", "연결 프로젝트", "입고/발주 수량", "입고 상태"],
        linksTo: [
          { target: "bom", label: "입고 수량 재고 반영" },
          { target: "settlements", label: "매입 원가 반영" },
        ],
      },
    ],
  },
  {
    key: "production",
    label: "생산/품질/CS",
    items: [
      {
        id: "production-qc",
        label: "제작/품질/납품",
        domain: "ERP",
        phase: "1단계",
        desc: "장비 조립 공정, 사내 성능시험/불합격 이력, 고객 검수(FAT), 현장 납품/설치 및 정상 작동 확인(SAT)을 관리합니다.",
        primaryAction: "공정/검사 기록",
        columns: ["프로젝트 코드", "장비명", "현재 공정(11-15)", "성능/품질 결과", "고객검수/납품일", "작동 확인"],
        linksTo: [
          { target: "settlements", label: "잔금 청구 연동" },
          { target: "as-tickets", label: "납품 후 A/S 이관" },
        ],
      },
      {
        id: "as-tickets",
        label: "A/S 및 유지보수",
        domain: "CRM",
        phase: "1단계",
        desc: "납품 완료 장비 시리얼 기준의 고장 접수, 수리 조치, 소모품 교체, 무상보증 기간을 관리합니다.",
        primaryAction: "A/S 접수 등록",
        columns: ["접수번호", "고객사", "장비 시리얼", "증상/요청", "담당 엔지니어", "처리 상태"],
        linksTo: [
          { target: "projects", label: "원 수주 프로젝트" },
          { target: "bom", label: "교체 부품 재고 확인" },
        ],
      },
    ],
  },
  {
    key: "finance",
    label: "정산/문서/시스템",
    items: [
      {
        id: "settlements",
        label: "수금/원가/정산",
        domain: "ERP",
        phase: "2단계",
        desc: "계약금/중도금/잔금 분할 수금, 매입/매출 내역, 프로젝트별 예상 대비 실제 원가(부품/외주/경비) 및 손익을 관리합니다.",
        primaryAction: "수금/비용 등록",
        columns: ["정산번호", "연결 프로젝트", "구분(수금/매입/경비)", "예정/예산액", "실제 금액", "정산 상태"],
        linksTo: [
          { target: "projects", label: "프로젝트 손익 상세" },
          { target: "contracts", label: "계약 수금 조건" },
        ],
      },
      {
        id: "documents",
        label: "문서/파일 관리",
        domain: "INTEGRATED",
        phase: "1단계",
        desc: "견적서, 계약서, 발주서, 도면, 시험 성적서, 검수 확인서를 프로젝트별로 통합 보관합니다.",
        primaryAction: "문서 업로드",
        columns: ["문서유형", "파일명", "연결 프로젝트", "버전", "등록자", "등록일"],
        linksTo: [
          { target: "projects", label: "프로젝트 허브" },
        ],
      },
      {
        id: "system",
        label: "권한/외부연동 설정",
        domain: "INTEGRATED",
        phase: "3단계",
        desc: "사용자/부서 권한 정책, 채번 규칙 및 외부 시스템(홈페이지 /request, 홈택스, 은행, CTI) 연동 상태를 관리합니다.",
        columns: ["연동/정책 항목", "구분", "적용 단계", "현재 상태", "비고"],
        linksTo: [
          { target: "inquiries", label: "홈페이지 문의 유입" },
        ],
      },
    ],
  },
];

export const CRM_ERP_MODULES = CRM_ERP_GROUPS.flatMap(group => group.items);

export function getCrmErpModule(id) {
  return CRM_ERP_MODULES.find(item => item.id === id) || CRM_ERP_MODULES[0];
}

export function getVisibleGroupsForRole(role) {
  if (role === "영업(CRM) 담당") {
    return CRM_ERP_GROUPS.filter(g => g.key === "overview" || g.key === "crm");
  }
  if (role === "설계(ENG) 담당") {
    return CRM_ERP_GROUPS.filter(g => g.key === "overview" || g.key === "eng");
  }
  if (role === "생산/조달(ERP) 담당") {
    return CRM_ERP_GROUPS.filter(
      g => g.key === "overview" || g.key === "eng" || g.key === "production"
    );
  }
  if (role === "품질/CS 담당") {
    return CRM_ERP_GROUPS.filter(g => g.key === "overview" || g.key === "production");
  }
  if (role === "경영/정산 담당") {
    return CRM_ERP_GROUPS.filter(
      g => g.key === "overview" || g.key === "crm" || g.key === "finance"
    );
  }
  return CRM_ERP_GROUPS;
}
