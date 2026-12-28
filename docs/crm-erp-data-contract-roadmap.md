# CRM/ERP 데이터 계약 정합성 작업 예정

작성일: 2026-12-23
범위: CRM/ERP 데이터의 DB 컬럼 → API 응답 → 프론트 표시 정합성

## 1. 현재 점검 결과

- DB 컬럼의 `snake_case`는 공통 테이블 API에서 `camelCase`로 변환되며, 기본 키는 `id`로 반환된다.
- CRM/ERP 테이블 리소스 API 32개는 현재 모두 HTTP 200으로 응답한다.
- 화면용 요약 API와 모듈 API도 응답한다. 화면에 사용하는 SQL alias와 프론트 데이터 매핑의 필드명은 대체로 일치한다.
- 실제 조회 데이터는 비어 있어, 실제 업무 값·상태 코드·통화별 표시 검증은 아직 완료하지 못했다.
- CRM/ERP 화면은 초기에는 조회 중심이었으나, 후속 구현에서 16단계 핵심 업무와 필수 하위 리소스에 등록·조회·수정·삭제 Client를 연결했다.
- `integrations.secret_ref`는 응답에서 제외되어 있다. 비밀 참조값을 노출하지 않는 의도된 예외로 유지한다.
- 실행 DB를 읽기 전용으로 확인했다. Flyway V1이 적용되어 있고 견적 금액 및 통화 컬럼의 타입·기본값이 마이그레이션과 일치하며, 현재 통화 관련 테이블에는 데이터가 없다. DB 변경은 수행하지 않았다.

## 2. 우선순위

| 우선순위 | 작업 | 이유 |
|---|---|---|
| P0 | 금액 의미와 원화 전용 규칙 확정 | 공급가액·세액·합계 구분과 원화 전용 입력 규칙으로 금액 오해를 방지한다. |
| P1 | 납기·납품 상태·A/S 우선순위 표시 | 업무 진행과 대응 우선순위에 필요한 정보다. |
| P2 | 문의 상태, 정산 증빙일자, 문서 열기, 연동 상세 보강 | 처리 추적과 운영 확인을 개선한다. |
| P3 | 추가 목록 필드 및 CRUD 입력 화면 | 우선순위가 높은 데이터 표시가 정리된 후 별도 범위로 진행한다. |

## 3. 작업 순서 및 예정

작업은 반드시 **DB → API → Client 화면** 순으로 진행한다. 아래 일정은 개발자 1명 기준 예상치이며, 업무 규칙 결정과 실제 데이터 확인에 따라 달라질 수 있다.

### 단계 1 — DB 스키마 및 업무 규칙 확정 (예상 0.5일, 선행 작업)

**상태: 완료.** 실행 DB의 관련 스키마를 읽기 전용으로 대조했고, 금액 표시와 KRW 전용 규칙을 확정했다. 기존 데이터가 없어 통화 코드 데이터 보정은 필요하지 않다.

현재 마이그레이션에 아래 컬럼이 이미 정의되어 있다. 먼저 실행 DB 스키마와 대조하고, 존재하는 컬럼을 중복 추가하지 않는다.

| 업무 항목 | 기존 DB 컬럼 |
|---|---|
| 구매 입고 예정일 | `erp_purchase_order.expected_at` |
| 납품 진행 상태 | `erp_delivery.status` |
| A/S 우선순위 | `crm_as_ticket.priority` |
| 정산 거래일·세금계산서 번호·통화 | `erp_project_settlement.transaction_date`, `invoice_no`, `currency_code` |
| 견적 공급가액·세액·합계 | `crm_quote.amount_excluding_tax`, `tax_amount`, `total_amount` |
| 연동 제공자·마지막 동기화 | `crm_erp_integration.provider_name`, `last_synced_at` |
| 문의 상태·후속 조치 | `inquiry.status`, `desired_due_date`, `next_action_at` |
| 문서 파일 연결 | `crm_erp_document.asset_id` → `media_asset` |

**결정이 필요한 규칙**

1. 견적 화면은 공급가액·세액·합계를 모두 표시하고, 계약 금액은 별도 항목으로 구분한다.
2. 금액은 원화(`KRW`)만 허용한다. 기존 `currency_code` 컬럼은 유지하고 API에서 다른 통화 코드 입력을 거부하며, 신규 DB 컬럼이나 마이그레이션은 추가하지 않는다.
3. 각 목록에서 필수로 노출할 업무 필드를 확정한다. 아래 API 및 화면 단계의 필드는 기본 권장안이다.
4. 실행 DB에 컬럼이 실제로 없을 때만 Flyway 신규 버전 마이그레이션을 추가한다. 이미 적용된 마이그레이션 파일을 수정하지 않는다.

**완료 기준**

- 실행 DB와 마이그레이션의 관련 컬럼·타입·nullable/default가 대조되어 있다.
- 견적 금액 표시 기준과 원화 전용 규칙이 결정되어 있다.
- 필요한 DB 변경이 있다면 신규 마이그레이션과 데이터 보정 방안이 검토되어 있다.

### 단계 2 — API 조회 계약 보완 (예상 0.5–1일, DB 단계 완료 후)

**상태: 완료.** 목록과 프로젝트 허브 응답에 화면에서 사용할 기존 컬럼을 반영했다. `currency_code` 컬럼이 있는 네 자원의 생성·수정 API는 `KRW` 외 입력을 거부하며, 실제 API 확인에서도 비원화 요청은 `400`을 반환했다.

대상 구현은 [CrmErpViewService.java](../server/src/main/java/com/levisystem/server/crmerp/service/CrmErpViewService.java)이며, 변경된 응답 필드는 [API.md](./API.md)에 반영한다. [ERPController.java](../server/src/main/java/com/levisystem/server/crmerp/controller/ERPController.java)의 공통 CRUD 경로는 현재 32개 리소스 모두 응답하므로, 필요한 경우가 아니면 라우트를 중복 구현하지 않는다.

| 모듈 | API 작업 예정 |
|---|---|
| 문의 | 목록 응답에 `status`를 유지하고, 업무 요구가 확정되면 `desiredDueDate`, `nextActionAt`, 담당자 정보를 포함한다. |
| 견적/계약 | 견적 응답에 `amountExcludingTax`, `taxAmount`, `totalAmount`를 각각 반환하고 계약은 `contractAmount`로 구분한다. 금액은 원화만 허용한다. |
| 프로젝트 | 목록 응답에 `projectName`, `status`를 포함한다. 기존 `stageName`도 계약 필드로 유지한다. |
| 구매/외주 | `expectedAt`을 입고 예정일 표시용 응답 필드로 유지한다. 금액도 노출하기로 결정한 경우 `currencyCode`와 함께 반환한다. |
| 제작/품질/납품 | `deliveryStatus`를 유지하고, 상태 코드 값과 단계 이름을 문서화한다. |
| A/S | `priority`를 유지하고 허용 코드(`LOW`, `NORMAL`, `HIGH`, `URGENT`)를 계약에 명시한다. |
| 정산 | `transactionDate`, `invoiceNo`를 유지하고 `currencyCode`를 목록 및 프로젝트 허브 응답에 추가한다. |
| 문서 | `fileUrl`을 유지하고 브라우저에서 열 수 있는 URL인지 확인한다. |
| 외부연동 | `providerName`, `lastSyncedAt`을 화면 계약에 포함한다. `secret_ref`는 계속 제외한다. |
| 프로젝트 허브 | 수금 조건의 `dueDate`와 통화를 반환하고, BOM 상태 등 화면에서 쓰기로 정한 응답 필드를 명확히 한다. |

**완료 기준**

- 각 모듈 응답의 필드명·타입·nullable 여부가 문서와 일치한다.
- 관련 SQL의 alias와 응답 DTO 필드명이 camelCase로 고정되어 있다.
- 대표 필드가 포함된 테스트 데이터로 API 계약 테스트를 수행한다.
- 비밀 참조값이 API에 노출되지 않는다.

### 단계 3 — Client 표시 및 상호작용 보완 (예상 1–1.5일, API 계약 완료 후)

**상태: 완료.** 권장 업무 필드와 상태 라벨을 목록·프로젝트 허브에 연결했다. 파일은 앱 업로드 경로만 새 창으로 연다. 이 단계 완료 시점에는 CRUD 액션이 비활성 상태였으며, 후속 CRUD 구현은 아래 5절에 기록한다.

대상은 [crmErp.js](../client/src/data/crmErp.js), [config/crmErp.js](../client/src/config/crmErp.js), 프로젝트 상세 화면이다.

| 화면 | Client 작업 예정 |
|---|---|
| 문의 목록 | 상태 표시를 추가하고, 필요 시 희망 납기·다음 조치일·담당자 컬럼을 추가한다. |
| 견적/계약 목록 | 공급가액·세액·견적 합계·계약 금액을 별도 열로 표시한다. 금액은 원화로 포맷한다. |
| 프로젝트 목록/허브 | 프로젝트명·상태·고객 정보 중 확정된 필드를 표시하고, `stageName`과 단계 코드 사용 규칙을 통일한다. |
| 구매/외주 목록 | 입고 예정일을 표시한다. |
| 제작/품질/납품 | 납품 상태를 한국어 라벨로 변환해 표시한다. |
| A/S 목록 | 우선순위 라벨과 표시 컬럼을 추가한다. |
| 정산 목록/허브 | 거래일·세금계산서 번호를 표시하고, `currencyCode`에 맞춰 통화 금액을 렌더링한다. |
| 문서 목록 | 파일명을 실제 `fileUrl` 링크로 연결하고, 안전한 새 창 열기 동작을 적용한다. |
| 외부연동 목록 | 제공자와 마지막 동기화 시각을 표시한다. |
| 상태 라벨 | DB enum과 프론트 라벨 목록의 누락 코드를 대조하고, 미등록 값도 원문 표시 등 안전한 방식으로 처리한다. |

**완료 기준**

- API 필드 하나가 프론트에서 표시되지 않거나, 프론트가 존재하지 않는 필드를 참조하는 불일치가 없다.
- 빈 목록과 null 값에서도 화면 오류가 발생하지 않는다.
- 파일 링크, 날짜, 상태, 금액 표시가 API 응답값과 일치한다.

### 단계 4 — 통합 검증 및 문서 마감 (예상 0.5일)

**상태: 완료 (2026-12-24).** 아래 검증을 수행했다. 다만 기존 DB의 업무 데이터가 비어 있어 실제 파일과 과거 업무값은 확인할 수 없었다.

1. 견적 통합 테스트가 트랜잭션 안에서 대표 값을 저장하고 조회 응답의 공급가액·세액·합계·통화를 확인한다. 테스트 데이터는 롤백되며 실행 DB에 남지 않음을 재확인했다.
2. 실행 API에서 11개 모듈 목록이 모두 `200`과 빈 배열을 반환하는 것을 확인했다.
3. 견적·계약·발주·정산 API에 비원화 입력을 보내 모두 `400`으로 거부되는 것을 확인했다.
4. 서버 테스트 15건, 변경된 Client 파일 ESLint, Next.js 프로덕션 빌드를 통과했다.
5. [API.md](./API.md) 필드 명세를 코드와 동기화했다.

**완료 기준**

- 대표 데이터의 값·통화·상태·일자가 DB, API, 화면에서 동일하게 확인된다.
- API 필드 변경 문서가 최신이다.
- 위 데이터 정합성 작업 시점의 등록·수정 버튼은 별도 Client CRUD 작업으로 이관했다.

## 4. 현재 점검에서 확인된 표시 누락

아래는 컬럼명이 틀린 것보다는 **API 응답 또는 프론트 표시가 빠진 항목**이다. 화면 요구사항을 확정한 뒤 실제로 필요한 필드만 반영한다.

| 항목 | 현재 상태 | 권장 우선순위 |
|---|---|---|
| 문의 `status` | API에는 있으나 목록 표시에서 사용하지 않음 | P1 |
| 구매 `expectedAt` | API에는 있으나 구매 목록 표시에서 사용하지 않음 | P1 |
| 납품 `deliveryStatus` | API에는 있으나 제작/품질/납품 목록 표시에서 사용하지 않음 | P1 |
| A/S `priority` | API에는 있으나 화면에 표시하지 않음 | P1 |
| 정산 `transactionDate`, `invoiceNo` | API에는 있으나 정산 목록 표시에서 사용하지 않음 | P2 |
| 정산·수금 통화 | 정산 조회와 프로젝트 허브에 통화 코드가 빠져 원화로 표시될 수 있음 | P0 |
| 문서 `fileUrl` | API에 있으나 화면에서 링크로 사용하지 않음 | P2 |
| 연동 `providerName`, `lastSyncedAt` | API에 있으나 연동 화면에서 사용하지 않음 | P2 |
| 견적 금액 기준 | 견적은 공급가액, 계약은 계약 금액인데 공통 화면 라벨은 구분하지 않음 | P0 |
| 프로젝트명·상태 | 프로젝트 목록에서 표시하지 않음. API 일부 응답에는 상태·단계 이름이 있음 | P2 |
| 수금 조건 납기일·BOM 상태 | 상세 API 응답에 있으나 상세 화면에서 일부 사용하지 않음 | P2 |

## 5. 16단계 CRUD Client 구현

**상태: 구현 완료.** 등록 폼, 기존 레코드 선택/수정, 확인 후 실제 삭제를 CRM/ERP 화면에 연결했다. 기존 공통 `/crm-erp/{resource}` API와 DB 스키마를 사용하며 신규 테이블·마이그레이션은 추가하지 않았다.

- 업무 단계별 등록 유형은 [crmErpCrud.js](../client/src/config/crmErpCrud.js)에 정의했다. 견적/견적 항목, 계약/수금 조건, 프로젝트, BOM/재고, 발주/입고, 제작/검사/장비/납품, 정산, A/S와 거래처 담당자 등을 포함한다.
- [actions.js](../client/src/app/crm-erp/actions.js)의 Server Actions가 허용된 리소스만 호출하고, 기존 관계 선택값은 페이지 단위로 불러온다. 각 폼 저장은 단일 레코드 단위이며, 관련 레코드는 각각 등록해야 한다.
- 목록의 레코드 관리 버튼과 프로젝트 허브의 업무 탭에서 수정/삭제를 제공한다. 삭제는 되돌릴 수 없으며 확인 후 수행하고, FK/유일성 등 DB 제약 오류를 화면에 표시한다.
- 통화 컬럼은 사용자 입력에 노출하지 않고 `KRW`로 저장한다. 인증되지 않은 공통 CRM/ERP API의 운영 보안 설정은 변경하지 않았다.

**제외 및 주의 사항**

- 이 Client는 다중 테이블 트랜잭션을 제공하지 않는다. 예를 들어 발주와 발주 품목, 입고와 입고 품목은 각각 저장하며, 일부 저장 성공 후 다른 요청이 실패할 수 있다.
- 등록된 입고/수불 기록이 현재고를 자동 계산하거나 변경하지 않는다. 재고 잔액 및 수불 이력은 각각 별도 관리해야 한다.
- 활동/상태 이력, 첨부 파일 업로드, 외부 연동 및 업무 자동화는 이번 CRUD 범위가 아니다.
- DB 연결 관계로 삭제가 거절되면 종속 데이터를 임의로 지우지 말고 오류에 표시된 관계를 먼저 정리해야 한다.
- CRM/ERP API는 현재 `@Profile("!prod")` 설정으로 운영 프로파일에서 사용할 수 없다. 인증/권한을 적용하기 전 이 설정을 완화하지 않는다.

## 6. 범위 밖 / 후속 검토

- 업무 이력과 첨부 업로드는 일반 테이블 CRUD와 성격이 달라 이번 구현에서 제외했다. 이력은 변경 감사 정책, 첨부는 파일 저장·자산 연결 흐름을 별도로 설계한다.
- 역할 선택은 현재 화면 표시용이다. 실제 접근 제어와 인증은 별도 보안 작업으로 진행한다.
- [V1__create_tables.sql](../server/src/main/resources/db/migration/V1__create_tables.sql)의 기존 초안 주석은 API 연결 상태를 반영하도록 정리했다.

## 7. 기준 파일

- DB 스키마: [V1__create_tables.sql](../server/src/main/resources/db/migration/V1__create_tables.sql)
- 공통 DB/API 필드 변환: [TableService.java](../server/src/main/java/com/levisystem/server/common/table/TableService.java)
- CRM/ERP 리소스 경로: [ERPController.java](../server/src/main/java/com/levisystem/server/crmerp/controller/ERPController.java)
- 화면용 API 조회: [CrmErpViewService.java](../server/src/main/java/com/levisystem/server/crmerp/service/CrmErpViewService.java)
- API 계약 문서: [API.md](./API.md)
- 프론트 API→화면 변환: [crmErp.js](../client/src/data/crmErp.js)
- 화면 메뉴·표 컬럼: [config/crmErp.js](../client/src/config/crmErp.js)
