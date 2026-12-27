# API 명세

기준: `server` 코드와 `V1__create_tables.sql`(테이블 44개). API를 추가·변경하면 이 문서도 함께 고칩니다.

- 주소: `http://localhost:8080` (client 는 환경변수 `API_BASE_URL` 로 변경, `/home` 는 빼고 적음)
- 형식: JSON

| 구분 | 앞 주소 | 용도 | 로그인 | 운영(`prod`) |
|---|---|---|---|---|
| 공개 | `/home` | 홈페이지 조회 | 필요 없음 | 열림 |
| 인증 | `/auth` | 로그인·내 정보·로그아웃 | `/me` 만 필요 | **닫힘** |
| 관리자 | `/admin` | 콘텐츠·계정·권한·설정 | 필요 + 메뉴 권한 | **닫힘** |
| CRM/ERP | `/crm-erp` | 사내 업무 데이터 | 필요 + 메뉴 권한 | **닫힘** |

> **운영(`prod`)에서는 아직 닫혀 있습니다.** 로그인·권한은 붙었지만, 운영 환경에서 인증·권한 테스트를 마칠 때까지
> `/auth` · `/admin` · `/crm-erp` 는 `prod` 프로필에서 등록되지 않습니다(404). 테스트를 마친 뒤 세 컨트롤러
> (`AuthController`, `AdminController`, `ERPController`)의 `@Profile("!prod")` 를 함께 지웁니다.

## 1. 공개 API (`/home`)

`status = 'PUBLISHED'` 인 글만 나옵니다. 값이 없는 칸은 응답에서 빠집니다. 아래 주소는 `/home` 를 빼고 적었습니다.

| 메서드 · 주소 | 테이블 | 정렬 |
|---|---|---|
| `GET /products` · `/products/{slug}` | `product` | `sort_order` |
| `GET /projects` · `/projects/{slug}` | `project_case` | `sort_order` (`?featured=true` 는 대표 사례만) |
| `GET /technology` · `/technology/{slug}` | `technology_post` | `published_at` 오래된 순 |
| `GET /news` · `/news/{slug}` | `news_post` | `published_at` 최신순 |
| `GET /company` | `site_setting` (`setting_key = 'company'`) | |
| `GET /uploads/{name}` | Supabase Storage (기존 파일은 서버 폴더) | 관리자가 올린 이미지 파일 |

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

## 2. 인증 (`/auth`)

### 구조

```
브라우저 ──(HttpOnly 쿠키)──▶ Next.js 서버(서버 액션·서버 컴포넌트) ──(Authorization: Bearer 토큰)──▶ Spring 서버
```

- `/auth/login` 은 **Next.js 서버가** 부릅니다. 브라우저는 Spring 서버를 직접 부르지 않습니다.
- Next.js 는 받은 토큰을 `HttpOnly` · `SameSite=Lax` · (운영) `Secure` 쿠키에 담습니다. 쿠키 이름: 개발 `levi_admin_session`, 운영 `__Host-levi_admin_session`.
  브라우저 스크립트는 토큰을 읽을 수 없고, `localStorage` 에는 아무것도 저장하지 않습니다.
- Next.js 는 `/admin` · `/crm-erp` 요청마다 쿠키의 토큰을 `Authorization: Bearer {token}` 헤더로 옮겨 보냅니다.
- DB(`admin_session.session_id`)에는 **토큰의 SHA-256 해시만** 저장합니다. 원본 토큰은 로그인 응답에서 한 번만 나옵니다.

### 요청

| 요청 | 설명 | 성공 |
|---|---|---|
| `POST /auth/login` | 로그인. 응답에 원본 토큰(`Cache-Control: no-store`) | `200` |
| `GET /auth/me` | 지금 로그인한 관리자와 메뉴 권한. `Authorization` 필요 | `200` |
| `POST /auth/password` | 내 비밀번호 변경. `Authorization` 필요. 다른 세션은 모두 로그아웃 | `204` |
| `POST /auth/logout` | 로그아웃(`logged_out_at` 기록). 세션이 없거나 이미 로그아웃이어도 성공 | `204` |

`POST /auth/login` 본문:

```json
{ "email": "admin@example.com", "password": "********", "workspace": "CMS", "remember": false }
```

- `email` 은 대소문자를 구분하지 않습니다. `workspace` 는 `CMS`(기본) 또는 `CRM_ERP`.
- `remember` 가 `true` 면 세션 7일, 아니면 8시간입니다(`app.auth.remember-ttl` · `app.auth.session-ttl`). 만료 시각은 로그인할 때 정해지고 늘어나지 않습니다.
- 성공하면 `admin_session` 행 추가, `admin_user.last_login_at` 갱신, `activity_log` 에 `LOGIN` 을 남깁니다.

응답(`/auth/me` 는 `user` 부분과 같은 모양):

```json
{
  "token": "43자 문자열", "expiresAt": "2026-12-24T00:12:11", "maxAgeSeconds": 28800,
  "user": {
    "id": 9101, "email": "admin@example.com", "displayName": "총괄 관리자",
    "workspace": "CMS", "expiresAt": "2026-12-24T00:12:11",
    "roles": [{ "id": 1, "roleName": "총괄 관리자", "roleScope": "BOTH" }],
    "workspaces": ["CMS", "CRM_ERP"],
    "permissions": { "CMS": { "products": { "view": true, "create": true, "edit": true, "delete": false, "export": false } } }
  }
}
```

로그인 실패

| 상태 | 경우 | `detail` |
|---|---|---|
| `400` | 이메일·비밀번호 없음, 알 수 없는 `workspace` | 입력 안내 |
| `401` | 없는 이메일 또는 틀린 비밀번호 (어느 쪽인지 알려 주지 않음) | `이메일 또는 비밀번호가 올바르지 않습니다.` |
| `401` | 비밀번호는 맞지만 계정이 `ACTIVE` 가 아님 | `사용할 수 없는 계정입니다. …` |
| `403` | 그 워크스페이스에 적용되는 역할이 없음 (세션을 만들지 않음) | `이 워크스페이스에 접근할 권한이 없습니다.` |
| `429` | 시도 횟수 초과. `Retry-After`(초) 헤더 | `로그인 시도가 너무 많습니다. N분 뒤 …` |

**무차별 대입 막기**: 한 이메일이 5번, 한 IP 가 20번 실패하면 마지막 실패부터 15분 동안 맞는 비밀번호로도 로그인할 수 없습니다(`429`).
서버 메모리에 세므로 서버를 다시 켜면 초기화되고, 서버를 여러 대로 늘리면 공유 저장소(Redis 등)로 옮겨야 합니다.
사용자 IP 는 `X-Forwarded-For` 를 쓰되, 접속 주소가 `app.auth.trusted-proxies`(기본: 같은 컴퓨터)일 때만 믿습니다.

### 비밀번호 변경 (`POST /auth/password`)

```json
{ "currentPassword": "********", "newPassword": "********" }
```

- 본인 확인으로 지금 비밀번호를 다시 받습니다. 틀린 횟수는 로그인 실패와 함께 셉니다(5번이면 15분 동안 `429`).
- 새 비밀번호 규칙: 8자 이상 72바이트 이하, 앞뒤 공백 없음, 이메일과 다름, 지금 비밀번호와 다름.
- 성공하면 해시를 바꾸고, 같은 계정의 다른 세션을 모두 로그아웃시키며(지금 세션은 유지), `activity_log` 에 `UPDATE`(`비밀번호 변경`)를 남깁니다.
- 화면: `/admin-password` (CMS·CRM/ERP 사이드바의 "비밀번호 변경").

| 상태 | 경우 |
|---|---|
| `400` | 입력 없음, 규칙 위반, 지금 비밀번호 틀림(`지금 비밀번호가 올바르지 않습니다.`) |
| `401` | 로그인 안 됨·만료 |
| `429` | 시도 횟수 초과. `Retry-After` 헤더 |

### 세션 정리

`admin_session` 행은 로그아웃·만료 뒤에도 접속 기록으로 남기고, 만료·로그아웃한 지 30일(`app.auth.session-retention`)이 지나면
매일 03:30(`app.auth.session-cleanup-cron`)에 지웁니다(`SessionCleanupJob`).

### 세션 확인 (모든 `/admin` · `/crm-erp` 요청)

다음이면 `401` 입니다. 메뉴 권한을 따지기 전에 확인합니다.

- `Authorization` 헤더가 없거나 토큰 형식이 틀림, 없는 세션, 로그아웃한 세션 → `로그인이 필요합니다.`
- 만료된 세션 → `로그인 시간이 만료되었습니다. 다시 로그인해 주세요.`
- 계정이 `ACTIVE` 가 아님 (관리자가 계정을 막으면 이미 로그인한 세션도 바로 막힘)

역할·권한은 요청마다 DB 에서 다시 읽으므로, 역할을 바꾸면 다음 요청부터 반영됩니다. `last_seen_at` 은 1분보다 오래됐을 때만 고칩니다.

### 메뉴 권한 (`403`)

역할(`admin_role.role_scope`)이 `CMS` 면 CMS 메뉴에만, `CRM_ERP` 면 CRM/ERP 메뉴에만, `BOTH` 면 둘 다에 적용됩니다.
같은 메뉴 키(예: `projects`)라도 워크스페이스가 다르면 다른 메뉴입니다. 한 사람이 역할을 여러 개 가지면 권한을 합칩니다(하나라도 허용이면 허용).

| 요청 | 필요한 권한 |
|---|---|
| `GET` | `can_view` |
| `POST` | `can_create` |
| `PATCH` · `PUT` | `can_edit` |
| `DELETE` | `can_delete` |

`menu_key`(`admin_role_permission`) 값:

| 워크스페이스 | 메뉴 키 | 해당 API |
|---|---|---|
| CMS | `products` `projects` `technology` `news` `settings` `media` `users` `roles` | 같은 이름의 `/admin/{자원}` |
| CMS | `users` | `/admin/users/{id}/roles` · `/sessions` (조회 = view, 변경 = edit) |
| CMS | `roles` | `/admin/roles/{id}/permissions` (조회 = view, 변경 = edit) |
| CMS | `activity-logs` | `GET /admin/activity-logs` |
| CMS | 콘텐츠 4종 또는 `media` 중 하나의 create·edit | `POST /admin/uploads` |
| CRM/ERP | `dashboard` | `GET /crm-erp/summary` |
| CRM/ERP | 화면 메뉴 id (`customers` `inquiries` `contracts` `projects` `bom` `purchases` `production-qc` `as-tickets` `settlements` `documents` `system`) | `GET /crm-erp/modules/{메뉴}` 와 아래 자원 |
| 공통 | `*` | 역할 범위 안의 모든 메뉴(총괄 관리자용) |

CRM/ERP 자원이 따르는 메뉴

| 메뉴 | 자원 |
|---|---|
| `customers` | `customers` `contacts` |
| `inquiries` | `inquiries` `inquiry-extras` `inquiry-attachments` `inquiry-histories` `meetings` |
| `contracts` | `quotes` `quote-items` `contracts` `payment-terms` |
| `projects` | `projects` `project-stages` `project-stage-histories`, `GET /projects/{id}/hub` |
| `bom` | `boms` `bom-items` `inventory-items` `inventory-stocks` `stock-transactions` |
| `purchases` | `purchase-orders` `purchase-order-items` `goods-receipts` `goods-receipt-items` |
| `production-qc` | `production-records` `quality-inspections` `equipments` `deliveries` |
| `settlements` | `settlements` |
| `as-tickets` | `as-tickets` `as-ticket-histories` |
| `documents` | `documents` |
| `system` | `integrations` |

- `can_export` 는 아직 내보내기 API 가 없어 쓰지 않습니다(`/auth/me` 에는 나옵니다).
- 없는 자원 이름은 권한과 관계없이 `404` 입니다(로그인은 먼저 확인).
- 컨트롤러 메서드에 `@RequirePermission` 이 없으면 `403` 입니다(새 API 에 권한을 빠뜨려도 열리지 않게).

### 화면(Next.js)의 확인 순서

1. `src/proxy.js`: 쿠키가 없으면 `/admin-login?next=원래주소` 로 보냅니다(쿠키가 진짜인지는 보지 않음).
2. `/admin` 레이아웃 · `/crm-erp` 페이지: `/auth/me` 로 세션을 확인합니다. 없거나 만료되면 로그인 화면, 그 워크스페이스 역할이 없으면 권한 안내.
   조회 권한이 없는 메뉴는 사이드바·대시보드에서 숨기고, CMS 메뉴 주소를 직접 열면 메뉴 폴더의 `layout.js`(`MenuGuard`)가 "권한 없음" 안내를 보여 줍니다.
3. 서버 액션(저장·삭제·이미지 올리기·프로젝트 허브): 액션 안에서 메뉴 권한을 다시 확인합니다.
4. Spring 서버: 요청마다 세션과 메뉴 권한을 확인합니다(최종 판단).

CSRF: Spring API 는 쿠키가 아닌 `Authorization` 헤더만 받으므로 브라우저가 자동으로 인증 정보를 붙일 수 없습니다.
Next.js 서버 액션은 `Origin` 과 `Host` 가 다르면 거절하고, 쿠키는 `SameSite=Lax` 입니다.

### 계정

- 첫 관리자: `server/db/seed_admin_initial.sql` → `levi@levisystem.com`, 역할 "최고 관리자"(`BOTH`, `*`).
  임시 비밀번호가 파일에 적혀 있으므로 로그인한 뒤 바로 `/admin-password` 에서 바꿉니다. 여러 번 실행해도 비밀번호를 덮어쓰지 않습니다.
- 개발용: `server/db/seed_auth_dev.sql` (로컬 DB 전용, 비밀번호가 파일에 있음). 운영 DB 에 넣지 마세요.

## 3. 공통 규칙 (`/admin`, `/crm-erp`)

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

## 4. 관리자 API (`/admin`)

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

새로 올린 이미지는 공개 설정된 Supabase Storage 버킷의 `site/uploads/` 경로에 저장하며 DB 에는 `/uploads/{name}` 주소만 남습니다. `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET`은 서버 환경에 설정해야 합니다. 서버는 기존 `UPLOAD_DIR`(기본 `server/uploads`)의 이미지를 계속 제공하며, 새 이미지는 `/uploads/{name}` 주소에서 Supabase 공개 URL로 연결됩니다. 콘텐츠 삭제·이미지 교체·제거 시 다른 콘텐츠나 미디어 레코드에서 참조하지 않는 업로드 이미지는 버킷에서도 삭제합니다. 업로드 후 콘텐츠에 저장하지 않고 취소한 파일은 자동 정리 대상이 아닙니다.

`PUT /roles/{id}/permissions` 본문:

```json
[{ "menuKey": "products", "canView": true, "canCreate": true, "canEdit": true, "canDelete": false, "canExport": false }]
```

## 5. CRM/ERP API (`/crm-erp`)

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

## 6. 오류

```json
{ "status": 404, "title": "Not Found", "detail": "데이터를 찾을 수 없습니다." }
```

| 상태 | 경우 |
|---|---|
| `400` | 필수 값 없음, 허용되지 않는 값, 형식·길이 오류, 알 수 없는 필드나 조건 |
| `401` | 로그인하지 않음, 세션 없음·만료·로그아웃, 계정이 `ACTIVE` 아님, 로그인 실패 |
| `403` | 로그인했지만 그 메뉴·동작 권한이 없음 |
| `404` | 없는 주소·자원·데이터 |
| `409` | 이미 있는 값(중복), 없는 데이터를 연결, 다른 데이터가 쓰고 있어 삭제할 수 없음 |
| `429` | 로그인 시도 횟수 초과 (`Retry-After` 헤더) |

## 7. 화면 연결 현황

| 화면 | 상태 |
|---|---|
| 공개 페이지 | 조회 연결 |
| `/admin` 콘텐츠 4종 | 목록·등록·수정·삭제·이미지 올리기 연결 |
| `/admin/activity` | 조회 연결 |
| `/crm-erp` 대시보드·메뉴 11개·프로젝트 허브 | 조회 및 핵심 업무 CRUD 연결 |
| `/request` 견적·상담 신청 | 연결 안 됨 |
| `/admin-login` | 로그인·로그아웃 연결 (2단계 인증은 화면 시안) |
| `/admin-password` | 비밀번호 변경 (`POST /auth/password`) |

테이블 44개는 모두 API 가 있습니다. 더미데이터는 `server/db/seed_crm_erp_dummy.sql`, `seed_admin_dummy.sql` 순서로 넣습니다(개발용).

## 테이블이 없어 코드에 남은 것

회사소개 글, 고객사 목록, 연혁(`src/data/company.js`), 분류 칩(`src/data/*.js` 의 `categories`)
