# API 명세

기준: `server` 코드와 `V1__create_tables.sql`(테이블 44개). API를 추가·변경하면 이 문서도 함께 고칩니다.

- 주소: `http://localhost:8080` (client 는 환경변수 `API_BASE_URL` 로 변경, `/home` 는 빼고 적음)
- 형식: JSON

| 구분 | 앞 주소 | 용도 | 운영(`prod`) |
|---|---|---|---|
| 공개 | `/home` | 홈페이지 조회 | 열림 |
| 관리자 | `/admin` | 콘텐츠·계정·권한·설정 | **닫힘** |
| CRM/ERP | `/crm-erp` | 사내 업무 데이터 | **닫힘** |

> **아직 로그인이 없습니다.** `/admin` 과 `/crm-erp` 는 주소만 알면 누구나 읽고 고칠 수 있어 `prod` 프로필에서는 등록되지 않습니다(404).
> 개발 서버도 외부에 공개하지 마세요. 인증을 붙인 뒤 두 컨트롤러의 `@Profile("!prod")` 를 지웁니다.

## 1. 공개 API (`/home`)

`status = 'PUBLISHED'` 인 글만 나옵니다. 값이 없는 칸은 응답에서 빠집니다. 아래 주소는 `/home` 를 빼고 적었습니다.

| 메서드 · 주소 | 테이블 | 정렬 |
|---|---|---|
| `GET /products` · `/products/{slug}` | `product` | `sort_order` |
| `GET /projects` · `/projects/{slug}` | `project_case` | `sort_order` (`?featured=true` 는 대표 사례만) |
| `GET /technology` · `/technology/{slug}` | `technology_post` | `published_at` 오래된 순 |
| `GET /news` · `/news/{slug}` | `news_post` | `published_at` 최신순 |
| `GET /company` | `site_setting` (`setting_key = 'company'`) | |
| `GET /uploads/{name}` | 없음(서버 폴더) | 관리자가 올린 이미지 파일 |

목록은 배열이며 없으면 `[]`, 상세가 없으면 `404` 입니다.

### 콘텐츠 응답

| 필드 | 컬럼 | 있는 곳 |
|---|---|---|
| `slug`, `title`, `lead` | 같은 이름 | 공통 |
| `category` | `category` (뉴스는 `tag`) | 공통 |
| `thumbnailUrl` | `thumbnail_url` | 공통 |
| `body` | `body` (HTML) | 공통, **상세에만** |
| `summary` | `summary` | 제품 · 기술 · 뉴스 |
| `publishedAt` | `published_at` (`YYYY-MM-DD`) | 제품 · 기술 · 뉴스 |
| `badge` | `badge` | 제품 · 사례 |
| `facets` | `facets_json` | 제품 |
| `result` | `result` | 사례 |
| `readTime` | `read_time` | 기술 · 뉴스 |

`category` 는 화면의 분류 칩과 글자가 같아야 걸러집니다.

- 제품: `플라즈마 시스템` · `바이오 시스템` · `생산자동화 시스템`
- 사례: `반도체·패키징` · `디스플레이` · `PCB·FPCB` · `전자부품`
- 기술: `기초 원리` · `플라즈마 방식` · `신뢰성` · `자료 다운로드`
- 뉴스: `블로그` · `언론보도` · `영상`

`facets_json` 예: `{"method":["Ar 대기압"],"width":["300mm 초과"],"gas":["Ar","O₂"]}`

### 회사 정보

`setting_value` 에 JSON 으로 저장하고 같은 모양으로 응답합니다. 등록 전이면 `{}` 입니다.
필드: `name` `nameEn` `ceo` `bizNo` `tel` `fax` `sms` `email` `address` `youtube` `blog` `founded`

## 2. 공통 규칙 (`/admin`, `/crm-erp`)

아래 "자원" 표의 이름은 모두 같은 다섯 가지 요청을 지원합니다.

| 요청 | 설명 | 성공 |
|---|---|---|
| `GET /{자원}` | 목록 | `200` |
| `GET /{자원}/{id}` | 하나 | `200` |
| `POST /{자원}` | 등록. 등록된 값을 돌려줍니다 | `201` |
| `PATCH /{자원}/{id}` | 보낸 필드만 수정. 수정된 값을 돌려줍니다 | `200` |
| `DELETE /{자원}/{id}` | 완전히 삭제(되돌릴 수 없음) | `204` |

**필드 이름**은 컬럼 이름을 camelCase 로 바꾼 것입니다(`company_name` → `companyName`). 기본 키만 항상 `id` 이고, 다른 테이블을 가리키는 키는 `customerId` 처럼 그대로 씁니다. 필수 여부와 허용 값은 `V1__create_tables.sql` 을 따릅니다.

- 값이 없는 칸도 `null` 로 나옵니다.
- 날짜는 `2026-12-22`, 일시는 `2026-12-22T09:00:00` (시간대 없음)
- `id`, `createdAt`, `updatedAt` 은 보낼 수 없습니다(`400`).

**목록 조건**: `page`(0부터) · `size`(기본 50, 1~200) · 그 밖에는 `필드=값` 이 같은 행만. `id` 순서입니다.

```http
GET /crm-erp/projects?customerId=9001&status=ACTIVE&size=20
```
```json
{ "items": [{ "id": 9004, "projectCode": "DUMMY-PJ-004" }], "page": 0, "size": 20, "total": 1 }
```

값은 저장만 합니다. 합계 금액, 재고 수량, 상태 이력, 활동 기록은 **자동으로 계산되거나 쌓이지 않으므로** 필요한 자원에 따로 저장해야 합니다.

## 3. 관리자 API (`/admin`)

| 자원 | 테이블 | 비고 |
|---|---|---|
| `products` | `product` | |
| `projects` | `project_case` | |
| `technology` | `technology_post` | |
| `news` | `news_post` | 분류 필드는 `tag` |
| `settings` | `site_setting` | `settingKey = "company"` 는 공개 회사 정보라 JSON 형식을 검사 |
| `media` | `media_asset` | 파일 정보만. 이미지 올리기는 아래 `/uploads` |
| `users` | `admin_user` | 아래 참고 |
| `roles` | `admin_role` | |

- 글은 모든 상태(`DRAFT` · `PUBLISHED` · `ARCHIVED`)가 나옵니다. `PUBLISHED` 로 저장하면 공개 사이트에 바로 보입니다.
- 글의 `body` 는 저장할 때 허용되지 않은 태그·속성(`script`, `iframe`, `onclick` 등)을 지웁니다.
- `users` 는 등록할 때 `password`(8자 이상, 72바이트 이하)가 필요하고, 수정할 때는 바꿀 때만 보냅니다. 비밀번호는 해시로 저장하며 응답에 나오지 않습니다.

| 요청 | 설명 |
|---|---|
| `POST /uploads` | 이미지 올리기. `multipart/form-data` 의 `file` 칸, JPG·PNG·GIF·WEBP, 10MB 이하. 응답: `{ "url": "/uploads/….jpg" }` |
| `GET /activity-logs` | 활동 기록(`activity_log`). 조회만 가능 |
| `GET /users/{id}/roles` | 사용자의 역할 목록 |
| `PUT /users/{id}/roles` | 역할을 모두 바꿈. 본문: `[1, 2]` (역할 id) |
| `GET /users/{id}/sessions` | 접속 기록. 세션 ID 는 나오지 않음 |
| `DELETE /users/{id}/sessions` | 모든 세션 로그아웃 처리 |
| `GET /roles/{id}/permissions` | 메뉴 권한 목록 |
| `PUT /roles/{id}/permissions` | 메뉴 권한을 모두 바꿈 |

올린 이미지는 서버 컴퓨터의 `UPLOAD_DIR`(기본 `server/uploads`) 폴더에 저장하며 DB 에는 주소만 남습니다. 서버를 옮기거나 여러 대로 돌리면 이 폴더도 함께 옮기거나 공유해야 합니다. 글을 지우거나 이미지를 바꿔도 파일은 남습니다. 사이트에서는 `/uploads/{name}` 주소로 보입니다.

`PUT /roles/{id}/permissions` 본문:

```json
[{ "menuKey": "products", "canView": true, "canCreate": true, "canEdit": true, "canDelete": false, "canExport": false }]
```

## 4. CRM/ERP API (`/crm-erp`)

### 화면용 조회

여러 테이블을 합친 값입니다. 조회만 가능합니다.

| 요청 | 설명 |
|---|---|
| `GET /summary` | 대시보드 숫자 |
| `GET /modules/{메뉴}` | 메뉴별 목록(배열) |
| `GET /projects/{id}/hub` | 프로젝트 통합 상세 |

`/summary` 필드

| 필드 | 기준 |
|---|---|
| `activeInquiries` | 전환·실패·종료가 아닌 문의 |
| `specReviewPending` | 그중 제작성 검토가 `PENDING` · `REVIEW` |
| `activeContracts` | `ACTIVE` 계약 |
| `activeProjects` | `ACTIVE` 프로젝트 |
| `pendingInbounds` | `ORDERED` · `PARTIAL` 발주 |
| `qcOrDeliveryPending` | 11~14단계인 `ACTIVE` 프로젝트 |
| `unpaidReceivables` | `PAID` 가 아닌 수금 조건 |

`/modules/{메뉴}` 필드 (모두 `id` 포함)

| 메뉴 | 필드 |
|---|---|
| `customers` | `companyName` `customerType` `industry` `contactName` `phone` `lastActivityAt` |
| `inquiries` | `inquiryNo` `sourceChannel` `companyName` `subject` `feasibilityStatus` `stageCode` `status` `desiredDueDate` `nextActionAt` `assigneeName` |
| `contracts` | `documentNo` `kind` `companyName` `itemName` `contractAmount` `amountExcludingTax` `taxAmount` `totalAmount` `currencyCode` `paymentTerms` `status` (계약 + 아직 계약되지 않은 견적) |
| `projects` | `projectCode` `projectName` `companyName` `equipmentName` `productionMethod` `stageCode` `stageName` `dueDate` `status` |
| `bom` | `itemCode` `itemName` `specification` `unit` `reservedQty` `requiredQty` `onHandQty` `minimumStockQty` `shortage` |
| `purchases` | `poNo` `orderType` `supplierName` `projectCode` `orderedQty` `receivedQty` `expectedAt` `status` |
| `production-qc` | `projectCode` `equipmentName` `stageCode` `stageName` `inspectionType` `inspectionResult` `fatAt` `deliveryDate` `deliveryStatus` `satAt` (10단계 이상) |
| `as-tickets` | `ticketNo` `companyName` `serialNo` `symptom` `priority` `assigneeName` `status` |
| `settlements` | `projectCode` `settlementType` `category` `plannedAmount` `actualAmount` `currencyCode` `transactionDate` `invoiceNo` `status` |
| `documents` | `documentType` `fileName` `fileUrl` `projectCode` `versionNo` `uploaderName` `uploadedAt` |
| `system` | `integrationKey` `providerName` `rolloutPhase` `status` `lastSyncedAt` |

- `contracts` 의 견적 행은 `amountExcludingTax`, `taxAmount`, `totalAmount` 를 반환하고 `contractAmount` 는 `null` 입니다. 계약 행은 반대로 `contractAmount` 를 반환하며 견적 금액 세 필드는 `null` 입니다. 모든 금액은 원화 기준입니다.
- 프로젝트 허브의 `paymentTerms` 와 `settlements` 항목에도 해당 금액의 `currencyCode` 가 포함됩니다.
- 상태 코드는 DB 원문을 기준으로 화면에서 한국어로 표시합니다. 주요 허용 값은 문의 상태 `NEW`, `ASSIGNED`, `IN_PROGRESS`, `QUALIFIED`, `CONVERTED`, `LOST`, `CLOSED`; 프로젝트 상태 `PLANNED`, `ACTIVE`, `ON_HOLD`, `COMPLETED`, `CANCELLED`; 납품 상태 `PLANNED`, `DELIVERED`, `INSTALLED`, `SAT_DONE`; A/S 우선순위 `LOW`, `NORMAL`, `HIGH`, `URGENT` 입니다. 화면에 등록되지 않은 코드는 원문 그대로 표시합니다.
- 문서 화면은 업로드 경로 형식(`/uploads/{UUID}.{jpg|png|gif|webp}`)의 `fileUrl`만 새 창 링크로 엽니다. 그 외 경로는 링크로 취급하지 않습니다.
- `bom.requiredQty` 는 승인된 BOM 에서 아직 쓰지 않은 수량이고, 현재고가 `requiredQty` 나 안전재고보다 적으면 `shortage` 가 `true` 입니다.
- `purchases.receivedQty` 는 합격 수량(`accepted_qty`)의 합입니다.

`/projects/{id}/hub` 는 `project`(객체)와 `paymentTerms` `bomItems` `purchases` `productionRecords` `inspections` `equipments` `deliveries` `settlements` `asTickets`(배열)를 돌려줍니다. `project`에는 프로젝트/계약 ID가 포함되며, 연결된 계약이 있으면 `project.currencyCode`도 포함됩니다. 금액은 원화 기준입니다.

### 자원

| 자원 | 테이블 |
|---|---|
| `customers` | `crm_customer` |
| `contacts` | `crm_contact` |
| `inquiries` | `inquiry` |
| `inquiry-extras` | `inquiry_extra` |
| `inquiry-attachments` | `inquiry_attachment` |
| `inquiry-histories` | `inquiry_history` |
| `meetings` | `crm_meeting` |
| `quotes` | `crm_quote` |
| `quote-items` | `crm_quote_item` |
| `contracts` | `crm_contract` |
| `payment-terms` | `crm_contract_payment_term` |
| `as-tickets` | `crm_as_ticket` |
| `as-ticket-histories` | `crm_as_ticket_history` |
| `projects` | `erp_project` |
| `project-stages` | `erp_project_stage` |
| `project-stage-histories` | `erp_project_stage_history` |
| `boms` | `erp_project_bom` |
| `bom-items` | `erp_project_bom_item` |
| `inventory-items` | `erp_inventory_item` |
| `inventory-stocks` | `erp_inventory_stock` |
| `stock-transactions` | `erp_stock_transaction` |
| `purchase-orders` | `erp_purchase_order` |
| `purchase-order-items` | `erp_purchase_order_item` |
| `goods-receipts` | `erp_goods_receipt` |
| `goods-receipt-items` | `erp_goods_receipt_item` |
| `production-records` | `erp_production_record` |
| `quality-inspections` | `erp_quality_inspection` |
| `equipments` | `erp_equipment` |
| `deliveries` | `erp_delivery` |
| `settlements` | `erp_project_settlement` |
| `documents` | `crm_erp_document` |
| `integrations` | `crm_erp_integration` |

- `project-stages` 는 `id`(단계 코드 `01`~`16`)를 직접 보내 등록합니다.
- `integrations` 의 `secret_ref` 는 주고받지 않습니다.
- 견적·계약·발주·정산 자원의 `currencyCode` 는 `KRW` 만 허용합니다. 생략 시 DB 기본값 `KRW` 를 사용하며 다른 통화 코드를 보내면 `400` 입니다.

### 화면 CRUD

| 요청 | 설명 |
|---|---|
| `GET /{resource}?page={0부터}&size={1~200}` | 페이지 단위 목록 |
| `GET /{resource}/{id}` | 레코드 조회 |
| `POST /{resource}` | 레코드 등록 |
| `PATCH /{resource}/{id}` | 보낸 필드 수정 |
| `DELETE /{resource}/{id}` | 실제 삭제(되돌릴 수 없음) |

- CRM/ERP Client는 16단계 핵심 업무와 필수 하위 리소스에 CRUD 폼을 제공한다. 등록·수정은 한 레코드 단위로 각각 저장하며 여러 테이블을 원자적으로 저장하지 않는다.
- 연결된 레코드가 있는 삭제는 DB 외래 키 제약으로 거절될 수 있다. Client는 삭제 전 확인을 받고 서버 오류를 표시한다.
- 재고 수불/입고 데이터는 현재고를 자동 계산하거나 변경하지 않는다. 재고 잔액과 수불 이력은 각각 입력해야 한다.
- CRUD API는 인증을 추가하기 전까지 운영 프로파일에서 비활성화되어 있다.

## 5. 오류

```json
{ "status": 404, "title": "Not Found", "detail": "데이터를 찾을 수 없습니다." }
```

| 상태 | 경우 |
|---|---|
| `400` | 필수 값 없음, 허용되지 않는 값, 형식·길이 오류, 알 수 없는 필드나 조건 |
| `404` | 없는 주소·자원·데이터 |
| `409` | 이미 있는 값(중복), 없는 데이터를 연결, 다른 데이터가 쓰고 있어 삭제할 수 없음 |

## 6. 화면 연결 현황

| 화면 | 상태 |
|---|---|
| 공개 페이지 | 조회 연결 |
| `/admin` 콘텐츠 4종 | 목록·등록·수정·삭제·이미지 올리기 연결 |
| `/admin/activity` | 조회 연결 |
| `/crm-erp` 대시보드·메뉴 11개·프로젝트 허브 | 조회 및 핵심 업무 CRUD 연결 |
| `/request` 견적·상담 신청 | 연결 안 됨 |
| `/admin-login` | 로그인 API 없음 |

테이블 44개는 모두 API 가 있습니다. 더미데이터는 `server/db/seed_crm_erp_dummy.sql`, `seed_admin_dummy.sql` 순서로 넣습니다(개발용).

## 테이블이 없어 코드에 남은 것

회사소개 글, 고객사 목록, 연혁(`src/data/company.js`), 분류 칩(`src/data/*.js` 의 `categories`)
