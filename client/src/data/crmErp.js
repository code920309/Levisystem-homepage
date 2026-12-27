/* CRM + ERP 데이터 계층: 서버 API(/crm-erp)의 값을 화면 표의 열 이름(src/config/crmErp.js)에 맞춥니다.
   서버 컴포넌트와 서버 액션에서만 부릅니다. */
import { PROJECT_STAGES } from "@/config/crmErp";
import { ApiError, apiRequest } from "@/lib/api";

/* 메뉴 권한이 없어 거절된(403) 조회는 빈 값으로 바꿉니다. 화면은 메뉴 여러 개를 한 번에 읽는데,
   권한 없는 메뉴 하나 때문에 화면 전체가 오류가 되지 않게 하려는 것입니다(데이터는 Spring 이 이미 막았음). */
async function orIfForbidden(request, fallback) {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return fallback;
    throw error;
  }
}

/* DB 코드 → 화면 글자. 목록에 없는 코드는 그대로 보여 줍니다. */
const LABELS = {
  customerType: { CUSTOMER: "고객", SUPPLIER: "공급", OUTSOURCE: "외주", RESEARCH: "연구기관" },
  sourceChannel: { WEBSITE: "홈페이지", PHONE: "전화", EMAIL: "이메일", MANUAL: "직접 등록" },
  inquiryStatus: {
    NEW: "신규",
    ASSIGNED: "담당 배정",
    IN_PROGRESS: "진행 중",
    QUALIFIED: "영업 기회",
    CONVERTED: "전환 완료",
    LOST: "실패",
    CLOSED: "종료",
  },
  feasibility: { PENDING: "검토 대기", POSSIBLE: "가능", REVIEW: "추가 검토", IMPOSSIBLE: "불가" },
  documentStatus: {
    DRAFT: "작성 중",
    SENT: "제출",
    ACCEPTED: "승인",
    REJECTED: "거절",
    EXPIRED: "만료",
    ACTIVE: "진행 중",
    COMPLETED: "완료",
    CANCELLED: "취소",
  },
  contractKind: { QUOTE: "견적", CONTRACT: "계약", PO: "PO" },
  projectStatus: {
    PLANNED: "계획",
    ACTIVE: "진행 중",
    ON_HOLD: "보류",
    COMPLETED: "완료",
    CANCELLED: "취소",
  },
  bomStatus: { DRAFT: "작성 중", REVIEW: "검토 중", APPROVED: "승인", OBSOLETE: "폐기" },
  orderType: { PURCHASE: "구매", OUTSOURCE: "외주" },
  orderStatus: {
    DRAFT: "작성 중",
    ORDERED: "미입고",
    PARTIAL: "부분입고",
    RECEIVED: "입고 완료",
    CANCELLED: "취소",
  },
  inspectionType: { INTERNAL: "사내 시험", FAT: "FAT", SAT: "SAT" },
  inspectionResult: { PASS: "합격", FAIL: "불합격", HOLD: "보류" },
  deliveryStatus: { PLANNED: "납품 예정", DELIVERED: "납품 완료", INSTALLED: "설치 완료", SAT_DONE: "SAT 완료" },
  productionStatus: { READY: "대기", IN_PROGRESS: "진행 중", BLOCKED: "중단", COMPLETED: "완료" },
  ticketPriority: { LOW: "낮음", NORMAL: "보통", HIGH: "높음", URGENT: "긴급" },
  ticketStatus: {
    NEW: "접수",
    ASSIGNED: "배정",
    IN_PROGRESS: "처리 중",
    WAITING: "대기",
    DONE: "처리 완료",
    CLOSED: "종료",
  },
  settlementType: {
    RECEIPT: "수금",
    MATERIAL: "매입(자재)",
    OUTSOURCE: "매입(외주)",
    LABOR: "인건비",
    EXPENSE: "경비",
  },
  settlementStatus: {
    PLANNED: "예정",
    OPEN: "미정산",
    PARTIAL: "일부 정산",
    SETTLED: "정산 완료",
    CANCELLED: "취소",
  },
  paymentStatus: { PLANNED: "예정", PARTIAL: "일부 수금", PAID: "수금 완료", OVERDUE: "연체" },
  documentType: {
    QUOTE: "견적서",
    CONTRACT: "계약서",
    PO: "발주서",
    TEST_REPORT: "시험 성적서",
    FAT: "FAT 확인서",
    SAT: "SAT 확인서",
    OTHER: "기타",
  },
  integrationStatus: {
    PLANNED: "검토 예정",
    READY: "연동 대기",
    ACTIVE: "연동 중",
    ERROR: "오류",
    DISABLED: "사용 안 함",
  },
};

const INTEGRATIONS = {
  WEBSITE_REQUEST: {
    name: "홈페이지 견적/상담 (/request)",
    kind: "내부 연동",
    note: "문의 접수 시 CRM 상담/영업 목록 자동 등록 예정",
  },
  BANK: { name: "은행 입출금", kind: "외부 API", note: "외부 API 정책 및 기존 회계 병행 여부 확정 후 연동" },
  HOMETAX: { name: "홈택스 세금계산서", kind: "외부 API", note: "1-2단계는 엑셀 내보내기 대체" },
  CTI: {
    name: "사무실 전화(CTI) 및 AI 상담 요약",
    kind: "외부 API",
    note: "개인정보 및 통화 녹취 동의 검토",
  },
};

const label = (group, code) => LABELS[group][code] ?? code;
const date = value => value?.slice(0, 10).replaceAll("-", ".");
const dateTime = value => (value ? `${date(value)}${value.length > 10 ? ` ${value.slice(11, 16)}` : ""}` : null);
const number = value => (value == null ? null : Number(value).toLocaleString("ko-KR"));
const money = (value, currency = "KRW") => {
  if (value == null) return null;
  const code = typeof currency === "string" ? currency.trim() : "";
  return code === "KRW" ? `${number(value)}원` : `통화 확인 필요 (${code || "미지정"})`;
};
const join = (...values) => values.filter(Boolean).join(" / ") || null;
const stage = code => {
  const found = PROJECT_STAGES.find(s => s.code === code);
  return found ? `${code}. ${found.label}` : code;
};

/* 메뉴별: API 한 행 → 화면 한 행 */
const TO_ROW = {
  customers: r => ({
    _crudActionId: "customer",
    _crudId: r.id,
    거래처명: r.companyName,
    "구분(고객/공급/외주)": label("customerType", r.customerType),
    "산업 분야": r.industry,
    "주 담당자": r.contactName,
    연락처: r.phone,
    "최근 이력일": date(r.lastActivityAt),
  }),
  inquiries: r => ({
    _crudActionId: "inquiry",
    _crudId: r.id,
    접수번호: r.inquiryNo,
    유입경로: label("sourceChannel", r.sourceChannel),
    고객사: r.companyName,
    "대상 공정/요구사항": r.subject,
    상태: label("inquiryStatus", r.status),
    "제작성 검토": label("feasibility", r.feasibilityStatus),
    "단계(01-03)": stage(r.stageCode),
    "희망 납기": date(r.desiredDueDate),
    "다음 조치": dateTime(r.nextActionAt),
    담당자: r.assigneeName,
  }),
  contracts: r => {
    const [kind, rawId] = String(r.id).split("-");
    return {
      _crudActionId: kind === "quote" ? "quote" : "contract",
      _crudId: Number(rawId),
      문서번호: r.documentNo,
      고객사: r.companyName,
      "장비명/사양": r.itemName,
      공급가액: money(r.amountExcludingTax, r.currencyCode),
      세액: money(r.taxAmount, r.currencyCode),
      "견적 합계": money(r.totalAmount, r.currencyCode),
      "계약 금액": money(r.contractAmount, r.currencyCode),
      "수금 조건": r.paymentTerms,
      "상태(04-05)": `${label("contractKind", r.kind)} ${label("documentStatus", r.status)}`,
    };
  },
  projects: r => ({
    _crudActionId: "project",
    _crudId: r.id,
    stageCode: r.stageCode,
    "프로젝트 코드": r.projectCode,
    프로젝트명: r.projectName,
    고객사: r.companyName,
    장비명: r.equipmentName,
    "생산방식(ETO/MTO)": r.productionMethod,
    "현재 단계(01-16)": stage(r.stageCode),
    납기일: date(r.dueDate),
    상태: label("projectStatus", r.status),
  }),
  bom: r => ({
    _crudActionId: "inventory-item",
    _crudId: r.id,
    품목코드: r.itemCode,
    "품목명/규격": join(r.itemName, r.specification),
    "구분(할당/공용)": r.reservedQty > 0 ? `할당 ${number(r.reservedQty)}` : "공용",
    "필요/현재고": `${number(r.requiredQty)} / ${number(r.onHandQty)} ${r.unit}`,
    안전재고: number(r.minimumStockQty),
    "부족 여부": r.shortage ? "부족" : "정상",
  }),
  purchases: r => ({
    _crudActionId: "purchase-order",
    _crudId: r.id,
    발주번호: r.poNo,
    "구분(구매/외주)": label("orderType", r.orderType),
    "공급/가공업체": r.supplierName,
    "연결 프로젝트": r.projectCode,
    "입고/발주 수량": `${number(r.receivedQty)} / ${number(r.orderedQty)}`,
    "입고 예정일": date(r.expectedAt),
    "입고 상태": label("orderStatus", r.status),
  }),
  "production-qc": r => ({
    "프로젝트 코드": r.projectCode,
    장비명: r.equipmentName,
    "현재 공정(11-15)": stage(r.stageCode),
    "성능/품질 결과": r.inspectionResult
      ? `${label("inspectionType", r.inspectionType)} ${label("inspectionResult", r.inspectionResult)}`
      : null,
    "납품 상태": label("deliveryStatus", r.deliveryStatus),
    "고객검수/납품일": `${date(r.fatAt) ?? "-"} / ${date(r.deliveryDate) ?? "-"}`,
    "작동 확인": r.satAt ? `완료 (${date(r.satAt)})` : "미완료",
  }),
  "as-tickets": r => ({
    _crudActionId: "as-ticket",
    _crudId: r.id,
    접수번호: r.ticketNo,
    고객사: r.companyName,
    "장비 시리얼": r.serialNo,
    "증상/요청": r.symptom,
    우선순위: label("ticketPriority", r.priority),
    "담당 엔지니어": r.assigneeName,
    "처리 상태": label("ticketStatus", r.status),
  }),
  settlements: r => ({
    _crudActionId: "settlement",
    _crudId: r.id,
    정산번호: r.id,
    "연결 프로젝트": r.projectCode,
    "구분(수금/매입/경비)": join(label("settlementType", r.settlementType), r.category),
    "예정/예산액": money(r.plannedAmount, r.currencyCode),
    "실제 금액": money(r.actualAmount, r.currencyCode),
    거래일: date(r.transactionDate),
    "세금계산서 번호": r.invoiceNo,
    "정산 상태": label("settlementStatus", r.status),
  }),
  documents: r => ({
    문서유형: label("documentType", r.documentType),
    파일명: r.fileName,
    fileUrl: r.fileUrl,
    "연결 프로젝트": r.projectCode,
    버전: r.versionNo,
    등록자: r.uploaderName,
    등록일: date(r.uploadedAt),
  }),
  system: r => ({
    "연동/정책 항목": INTEGRATIONS[r.integrationKey]?.name ?? r.integrationKey,
    구분: INTEGRATIONS[r.integrationKey]?.kind,
    제공자: r.providerName,
    "적용 단계": r.rolloutPhase,
    "현재 상태": label("integrationStatus", r.status),
    "마지막 동기화": dateTime(r.lastSyncedAt),
    비고: INTEGRATIONS[r.integrationKey]?.note,
  }),
};

export async function getCrmErpSummary() {
  const [counts, integrations] = await Promise.all([
    orIfForbidden(apiRequest("/crm-erp/summary"), null),
    orIfForbidden(apiRequest("/crm-erp/modules/system"), []),
  ]);
  return {
    crm: counts ?? {},
    erp: counts ?? {},
    integrations: [
      ...integrations.map(r => ({
        name: INTEGRATIONS[r.integrationKey]?.name ?? r.integrationKey,
        phase: r.rolloutPhase,
        status: label("integrationStatus", r.status),
        note: INTEGRATIONS[r.integrationKey]?.note,
      })),
      {
        name: "홈페이지 콘텐츠 CMS (/admin)",
        phase: "독립 운영",
        status: "분리 유지",
        note: "제품/사례/기술/뉴스 관리는 /admin에서 독립 운영",
      },
    ],
  };
}

export async function getModuleRecords(moduleId) {
  const rows = await orIfForbidden(apiRequest(`/crm-erp/modules/${moduleId}`), []);
  const records = rows.map(r => ({ id: r.id, ...TO_ROW[moduleId](r) }));
  if (moduleId === "system") {
    /* 테이블이 없는 정책 항목 */
    records.push({
      id: "numbering-policy",
      "연동/정책 항목": "프로젝트/장비 시리얼 채번 규칙",
      구분: "기준 정보",
      "적용 단계": "1단계",
      "현재 상태": "사장님 확인 대기",
      비고: "docs/crm-erp-architecture.md 참고",
    });
  }
  return records;
}

/** 프로젝트 통합 상세 허브. fields = 사양/계약 탭, tabs = 나머지 탭의 표(탭 id → 행 목록) */
export async function getProjectHub(id) {
  const hub = await apiRequest(`/crm-erp/projects/${id}/hub`);
  const p = hub.project;
  return {
    projectId: p.id,
    contractId: p.contractId,
    title: `${p.projectCode} ${p.projectName}`,
    stageCode: p.stageCode,
    fields: [
      ["프로젝트 코드", p.projectCode],
      ["생산 방식", p.productionMethod],
      ["대상 공정/사양", p.specification ?? p.equipmentName ?? "-"],
      [
        "계약/PO 정보",
        join(
          p.contractNo,
          p.customerPoNo,
          money(p.contractAmount, p.currencyCode),
          p.dueDate && `납기 ${date(p.dueDate)}`,
          hub.paymentTerms.map(t =>
            `${t.milestone}${t.dueDate ? ` (${date(t.dueDate)})` : ""} ${money(t.plannedAmount, t.currencyCode)}`
          ).join(", ")
        ) ?? "-",
      ],
    ],
    tabs: {
      bom: hub.bomItems.map(r => ({
        id: r.id,
        _crudActionId: "bom-item",
        _crudId: r.id,
        품목번호: r.itemCode,
        "품목명 및 규격": join(r.itemName, r.specification),
        소요량: number(r.requiredQty),
        "재고/조달 상태": `할당 ${number(r.allocatedQty)} / 사용 ${number(r.usedQty)} (${r.revisionNo}, ${label("bomStatus", r.bomStatus)})`,
      })),
      "purchase-inbound": hub.purchases.map(r => ({
        id: r.id,
        _crudActionId: "purchase-order",
        _crudId: r.id,
        발주번호: r.poNo,
        "유형(구매/외주)": label("orderType", r.orderType),
        "공급/가공업체": r.supplierName,
        "발주/입고/미입고": [r.orderedQty, r.receivedQty, Math.max(r.orderedQty - r.receivedQty, 0)]
          .map(number)
          .join(" / "),
        "입고 예정일": date(r.expectedAt),
        "진행 상태": label("orderStatus", r.status),
      })),
      "prod-qc-delivery": [
        ...hub.productionRecords.map(r => ({
          id: `production-${r.id}`,
          _crudActionId: "production-record",
          _crudId: r.id,
          "공정 단계": `${r.stageCode}. ${r.taskName}`,
          담당자: r.assigneeName,
          "측정/검수 결과": r.resultNote,
          완료일: date(r.completedAt),
          "승인 여부": label("productionStatus", r.status),
        })),
        ...hub.inspections.map(r => ({
          id: `inspection-${r.id}`,
          _crudActionId: "inspection",
          _crudId: r.id,
          "공정 단계": label("inspectionType", r.inspectionType),
          담당자: r.inspectorName,
          "점검/시험 기준": r.criteria,
          "측정/검수 결과": r.measuredResult,
          완료일: date(r.inspectedAt),
          "승인 여부": label("inspectionResult", r.result),
        })),
        ...hub.equipments.map(r => ({
          id: `equipment-${r.id}`,
          _crudActionId: "equipment",
          _crudId: r.id,
          "공정 단계": `납품 장비 · ${r.equipmentName}`,
          담당자: r.serialNo,
          "점검/시험 기준": r.modelName,
          "측정/검수 결과": r.status,
          완료일: date(r.installedAt),
          "승인 여부": date(r.warrantyEnd) ? `보증 ${date(r.warrantyEnd)}까지` : r.status,
        })),
        ...hub.deliveries.map(r => ({
          id: `delivery-${r.id}`,
          _crudActionId: "delivery",
          _crudId: r.id,
          "공정 단계": "납품/설치/SAT",
          담당자: r.confirmedBy,
          "점검/시험 기준": r.deliveryAddress,
          "측정/검수 결과": r.note,
          완료일: date(r.deliveryDate),
          "승인 여부": label("deliveryStatus", r.status),
        })),
      ],
      "settlement-cost": [
        ...hub.paymentTerms.map(r => ({
          id: `term-${r.id}`,
          _crudActionId: "payment-term",
          _crudId: r.id,
          "구분(수금/비용)": "수금",
          항목: r.milestone,
          "예정/예산 금액": money(r.plannedAmount, r.currencyCode),
          "실제 금액": money(r.paidAmount, r.currencyCode),
          "차액/미수금": money(
            r.plannedAmount == null || r.paidAmount == null ? null : r.plannedAmount - r.paidAmount,
            r.currencyCode
          ),
          상태: label("paymentStatus", r.status),
        })),
        /* 수금은 위의 수금 조건과 같은 건이라 비용만 덧붙입니다. */
        ...hub.settlements
          .filter(r => r.settlementType !== "RECEIPT")
          .map(r => ({
            id: `settlement-${r.id}`,
            _crudActionId: "settlement",
            _crudId: r.id,
            "구분(수금/비용)": label("settlementType", r.settlementType),
            항목: r.category,
            "예정/예산 금액": money(r.plannedAmount, r.currencyCode),
            "실제 금액": money(r.actualAmount, r.currencyCode),
            "차액/미수금": money(
              r.plannedAmount == null || r.actualAmount == null ? null : r.plannedAmount - r.actualAmount,
              r.currencyCode
            ),
            상태: label("settlementStatus", r.status),
          })),
      ],
      "after-service": hub.asTickets.map(r => ({
        id: r.id,
        _crudActionId: "as-ticket",
        _crudId: r.id,
        접수번호: r.ticketNo,
        "장비 시리얼": r.serialNo,
        "요청/증상": r.symptom,
        우선순위: label("ticketPriority", r.priority),
        "조치 내역": r.lastMemo,
        "담당 엔지니어": r.assigneeName,
        "처리 상태": label("ticketStatus", r.status),
      })),
    },
  };
}
