/* CRM + ERP 데이터 계층 스켈레톤
   현재는 구조 설계 단계로 빈 목록/기본 골격을 반환합니다.
   추후 DB/API(및 홈페이지 /request, 홈택스/은행/CTI 외부 연동) 연결 시 이 파일만 구현하면 됩니다. */

export async function getCrmErpSummary() {
  return {
    crm: {
      activeInquiries: 0,
      specReviewPending: 0,
      activeContracts: 0,
    },
    erp: {
      activeProjects: 0,
      pendingInbounds: 0,
      qcOrDeliveryPending: 0,
      unpaidReceivables: 0,
    },
    integrations: [
      {
        name: "홈페이지 견적/상담 (/request)",
        phase: "1단계",
        status: "연동 대기",
        note: "문의 접수 시 CRM 상담/영업 목록 자동 등록 예정",
      },
      {
        name: "홈페이지 콘텐츠 CMS (/admin)",
        phase: "독립 운영",
        status: "분리 유지",
        note: "제품/사례/기술/뉴스 관리는 /admin에서 독립 운영",
      },
      {
        name: "자금/은행 및 홈택스 세금계산서",
        phase: "3단계",
        status: "검토 예정",
        note: "외부 API 정책 및 기존 회계 병행 여부 확정 후 연동",
      },
      {
        name: "사무실 전화(CTI) 및 AI 상담 요약",
        phase: "3단계",
        status: "검토 예정",
        note: "통화 녹취/부재중 공유 및 AI 요약 후속 검토",
      },
    ],
  };
}

export async function getModuleRecords(moduleId) {
  const emptyByModule = {
    customers: [],
    inquiries: [],
    contracts: [],
    projects: [],
    designs: [],
    bom: [],
    purchases: [],
    "production-qc": [],
    "as-tickets": [],
    settlements: [],
    documents: [],
    system: [
      {
        "연동/정책 항목": "홈페이지 문의 연동 (/request -> CRM)",
        구분: "내부 연동",
        "적용 단계": "1단계",
        "현재 상태": "구조 준비 완료",
        비고: "DB 연결 시 자동 유입",
      },
      {
        "연동/정책 항목": "프로젝트/도면/시리얼 채번 규칙",
        구분: "기준 정보",
        "적용 단계": "1단계",
        "현재 상태": "사장님 확인 대기",
        비고: "doc/crm-erp-architecture.md 참고",
      },
      {
        "연동/정책 항목": "은행 입출금 및 홈택스 세금계산서",
        구분: "외부 API",
        "적용 단계": "3단계",
        "현재 상태": "기술/비용 검토",
        비고: "1-2단계는 엑셀 내보내기 대체",
      },
      {
        "연동/정책 항목": "사무실 전화(CTI) 및 AI 상담 요약",
        구분: "외부 API",
        "적용 단계": "3단계",
        "현재 상태": "기술/보안 검토",
        비고: "개인정보 및 통화 녹취 동의 검토",
      },
    ],
  };
  return emptyByModule[moduleId] ?? [];
}
