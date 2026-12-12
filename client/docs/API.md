# 리바이시스템 웹사이트 API 명세

공개 사이트(Next.js)와 관리자 화면이 함께 쓰는 API입니다.
**DB 리스트업의 테이블 14개를 기준으로 작성했습니다.** 테이블 하나가 API 어디에 대응하는지는 [2절](#2-테이블--api-대응표)에 정리했습니다.

지금 사이트는 `src/data/*.js` 안의 배열을 읽습니다. 이 API가 준비되면 **그 파일의 export 함수 안쪽만** 바꿉니다. 화면 코드는 건드리지 않습니다.

---

## 0. 전제

DB 리스트업의 "먼저 정해야 할 것" 네 가지는 아직 미정입니다. 명세를 쓸 수 없으므로 아래와 같이 **가정하고 썼습니다.** 다르게 정해지면 표시한 절을 고칩니다.

| # | 가정 | 다르게 정해지면 |
|---|---|---|
| 1 | 본문은 **HTML 문자열**로 저장한다 | 블록(JSON) 구조면 `bodyHtml` → `blocks` 로 바뀌고 [5절](#5-자료-모양) 전체에 영향 |
| 2 | 영문은 **같은 레코드의 `…En` 필드**에 둔다 | 번역 테이블로 나눠도 **API는 그대로**입니다. 서버 내부 구조만 바뀝니다 |
| 3 | 게시글은 **한 테이블 + `type`** 으로 담는다 | 종류별 테이블이어도 API는 그대로입니다 |
| 4 | 관리자 인증은 **세션 쿠키**를 쓴다 | 외부 인증 서비스를 쓰면 [4.1](#41-로그인)이 바뀌고 `sessions` 테이블이 빠집니다 |

가정 2·3은 API에 영향이 없습니다. 가정 1만 영향이 크므로 이것부터 정하는 것을 권합니다.

---

## 목차

1. [공통 규칙](#1-공통-규칙)
2. [테이블 ↔ API 대응표](#2-테이블--api-대응표)
3. [공개 API](#3-공개-api)
4. [관리자 API](#4-관리자-api)
5. [자료 모양](#5-자료-모양)
6. [오류](#6-오류)
7. [정해야 할 것](#7-정해야-할-것)

---

## 1. 공통 규칙

### 1.1 기본

| 항목 | 규칙 |
|---|---|
| 기본 주소 | `/api/v1` |
| 형식 | JSON, UTF-8. **예외**: 파일 올리기·상담신청은 `multipart/form-data`, 내보내기는 `text/csv` |
| 날짜 | `YYYY-MM-DD`. 시각이 있으면 ISO 8601 (`2026-12-11T10:42:00+09:00`) |
| 인증 | 공개 API는 없음. 관리자 API는 세션 쿠키 |

### 1.2 주소는 사이트 주소와 같게

**API 주소 = 사이트 주소**입니다. 외울 게 하나뿐이고 어디를 고쳐야 하는지 바로 보입니다.

| 사이트 | API | DB `type` |
|---|---|---|
| `/products/lcd-1500p` | `/api/v1/products/lcd-1500p` | `product` |
| `/projects/large-glass` | `/api/v1/projects/large-glass` | `project` |
| `/technology/ccp-dbd` | `/api/v1/technology/ccp-dbd` | `technology` |
| `/news/expo-2026` | `/api/v1/news/expo-2026` | `news` |
| `/about/greeting` | `/api/v1/about/greeting` | `about` |

### 1.3 `id` 는 DB의 `slug`

DB에는 `id`(기본키)와 `slug`(주소에 쓰는 문자열)가 따로 있습니다. **API에서 `id` 라고 쓰면 DB의 `slug` 를 뜻합니다.** 기본키는 외부로 내보내지 않습니다.

규칙: 영문 소문자·숫자·하이픈만(`^[a-z0-9-]+$`), `type` 안에서 겹치지 않게.

아래 단어는 `id` 로 쓸 수 없습니다(`409`). 주소가 겹치기 때문입니다.

```
new  edit  admin  api  categories  category  order  export  search  all  null  undefined
```

### 1.4 분류 세 가지를 구분합니다

| 이름 | 뜻 | 값 | 쓰는 곳 |
|---|---|---|---|
| `area` | 사업 분야 | `플라즈마 시스템` · `바이오 시스템` · `생산자동화 시스템` | 상담신청, 관리자 권한 범위 |
| `cat` | 콘텐츠 분류 | `type` 마다 다름 | 목록 칩, 필터, `?cat=` |
| ~~`industry`~~ | 관리자 시안의 "적용 산업" | — | **`cat` 으로 통일.** 별도 개념을 두지 않습니다 |

DB의 `posts.industry` 칸은 `category` 와 합칩니다.
`[확인 필요]` 관리자 시안의 선택지(LCD · 반도체 패키징 · PCB/FPCB)와 공개 사이트 분류(반도체·패키징 · 디스플레이 · PCB·FPCB · 전자부품)가 다릅니다. 공개 사이트 쪽으로 맞추는 것을 권합니다.

### 1.5 목록과 쪽 나누기

모든 목록 응답은 같은 모양입니다.

```json
{ "items": [ … ], "page": 1, "limit": 20, "total": 9 }
```

| 검색어 | 기본값 | 설명 |
|---|---|---|
| `page` | `1` | 쪽 번호 |
| `limit` | `20` | 한 쪽에 몇 개. 최대 `100` |

전체가 필요한 화면(제품 6건 등)은 `?limit=100` 을 보냅니다.

**목록 응답에는 본문(`bodyHtml`)을 넣지 않습니다.** 글이 늘면 응답이 무거워지고, 목록은 제목·요약만 씁니다.
다만 목록 화면이 왼쪽 목록과 오른쪽 본문을 함께 그리므로, 첫 글의 본문만 `?expand=firstBody` 로 함께 받습니다. 다른 글을 누르면 상세를 따로 부릅니다.

**이전·다음 글**은 쪽이 나뉘면 목록만으로 알 수 없습니다. 그래서 **상세 응답에 `prev` · `next` 를 넣습니다.**

```json
"prev": { "id": "ar-stage", "title": "Ar 스테이지형" },
"next": null
```

목록 배열의 순서 = 화면 순서 = 이전·다음 순서입니다. 프론트는 다시 정렬하지 않습니다.

### 1.6 거르기

`src/lib/filters.js` 의 `matches()` 와 **똑같이** 동작해야 합니다. 서버가 거른 결과와 브라우저가 거른 결과가 다르면 안 됩니다.

| 검색어 | 통과 조건 |
|---|---|
| `cat` | 글의 `cat` 과 같음. 비었거나 `"전체"` 면 거르지 않음 |
| `method`, `width`, `gas` | 글의 `facets[키]` 배열에 그 값이 들어 있음. `facets[키]` 가 배열이 아니면 그 조건을 건 순간 결과에서 빠짐 |

여러 검색어는 모두 만족해야 통과(AND)입니다.
분류·조건 값은 **한글 문자열 그대로** 씁니다. 주소(`?cat=플라즈마 시스템`)에 들어가므로 바꾸면 기존 링크가 깨집니다.

### 1.7 빈 값 두 가지

| 값 | 뜻 |
|---|---|
| `"[확인 필요]"` | 있어야 하는데 자료를 못 받은 값. **문자열 그대로** 내려 주세요. 빈 문자열이나 임의 값으로 바꾸지 않습니다 |
| `null` | 이 글에는 해당 없음. 화면에 표시하지 않습니다 |

뜻이 다르므로 섞지 마세요.

### 1.8 공개 범위

공개 API는 `status = "published"` 인 것만 돌려줍니다. 임시저장은 관리자 API로만 보입니다.

---

## 2. 테이블 ↔ API 대응표

### DB 테이블

| # | 테이블 | 공개 API | 관리자 API |
|---|---|---|---|
| ① | `posts` | `GET /{type}`, `GET /{type}/{id}` | `/admin/contents` ([4.3](#43-콘텐츠)) |
| ② | `product_facets` | `facets` 필드로 포함 | 콘텐츠에 포함 |
| ③ | `categories` | `GET /categories?type=` | `GET·PUT /admin/categories` ([4.4](#44-분류)) |
| ④ | `media` | — | `/admin/media` ([4.5](#45-사진과-파일)) |
| ⑤ | `post_media` | `images` 필드로 포함 | 콘텐츠의 `imageIds` 로 지정 |
| ⑥ | `customers` | `GET /company/customers` | `/admin/customers` ([4.7](#47-고객사와-연혁)) |
| ⑦ | `history` | `GET /company/history` | `/admin/history` ([4.7](#47-고객사와-연혁)) |
| ⑧ | `inquiries` | `POST /inquiries` | `/admin/inquiries` ([4.6](#46-상담신청)) |
| ⑨ | `inquiry_files` | 첨부로 올림 | `GET /admin/inquiries/{id}/files/{fileId}` |
| ⑩ | `admin_users` | — | `/admin/users` ([4.8](#48-계정과-권한)) |
| ⑪ | `user_areas` | — | 계정의 `areas` 필드 |
| ⑫ | `sessions` | — | `/admin/auth/*` ([4.1](#41-로그인)) |
| ⑬ | `activity_logs` | — | `GET /admin/activity` ([4.9](#49-활동-기록)) |
| ⑭ | `site_settings` | `GET /company`, `GET /privacy` | `/admin/site-settings` ([4.10](#410-사이트-설정)) |

DB에 넣지 않는 것(`navigation.js`, `sections.js`, 상담 폼 선택지)은 API도 없습니다. 코드에 그대로 둡니다.

### 프론트 함수

`src/data/*.js` 의 export 함수 전체입니다. 아직 HTTP API는 없고, 함수가 파일 안의 배열을 읽고 바꿉니다.
"쓰는 곳"이 "아직 없음"인 함수는 관리자 화면이 시안이라 연결 전입니다.

#### 제품 — `products.js`

| 구분 | 함수 | 쓰는 곳 | API |
|---|---|---|---|
| R | `getProducts(filter)` | 제품 목록·상세 | `GET /products?cat=&method=&width=&gas=` |
| R | `getProduct(id)` | 제품 상세 | `GET /products/{id}` |
| R | `getProductCategories()` | 제품 목록·상세 | `GET /categories?type=product` |
| C | `createProduct(data, {at})` | 아직 없음 | `POST /admin/contents` (`type: product`) |
| U | `updateProduct(id, patch)` | 아직 없음 | `PATCH /admin/contents/{id}?type=product` |
| D | `deleteProduct(id)` | 아직 없음 | `DELETE /admin/contents/{id}?type=product` |

#### 시공사례 — `cases.js`

| 구분 | 함수 | 쓰는 곳 | API |
|---|---|---|---|
| R | `getCases({ cat, featured })` | 사례 목록·상세, 홈(`featured`) | `GET /projects?cat=&featured=true` |
| R | `getCase(id)` | 사례 상세 | `GET /projects/{id}` |
| R | `getCaseCategories()` | 사례 목록·상세 | `GET /categories?type=project` |
| C | `createCase(data, {at})` | 아직 없음 | `POST /admin/contents` (`type: project`) |
| U | `updateCase(id, patch)` | 아직 없음 | `PATCH /admin/contents/{id}?type=project` |
| D | `deleteCase(id)` | 아직 없음 | `DELETE /admin/contents/{id}?type=project` |

#### 최신기술 — `tech.js`

| 구분 | 함수 | 쓰는 곳 | API |
|---|---|---|---|
| R | `getTechArticles({ cat })` | 기술 목록·상세 | `GET /technology?cat=` |
| R | `getTechArticle(id)` | 기술 상세 | `GET /technology/{id}` |
| R | `getTechCategories()` | 기술 목록·상세 | `GET /categories?type=technology` |
| C | `createTechArticle(data, {at})` | 아직 없음 | `POST /admin/contents` (`type: technology`) |
| U | `updateTechArticle(id, patch)` | 아직 없음 | `PATCH /admin/contents/{id}?type=technology` |
| D | `deleteTechArticle(id)` | 아직 없음 | `DELETE /admin/contents/{id}?type=technology` |

#### 뉴스·자료 — `posts.js`

| 구분 | 함수 | 쓰는 곳 | API |
|---|---|---|---|
| R | `getPosts(tag)` | 뉴스 목록·상세, 홈 | `GET /news?cat=` |
| R | `getPost(id)` | 뉴스 상세 | `GET /news/{id}` |
| R | `getPostTags()` | 뉴스 목록·상세 | `GET /categories?type=news` |
| C | `createPost(data, {at})` | 아직 없음 | `POST /admin/contents` (`type: news`) |
| U | `updatePost(id, patch)` | 아직 없음 | `PATCH /admin/contents/{id}?type=news` |
| D | `deletePost(id)` | 아직 없음 | `DELETE /admin/contents/{id}?type=news` |

#### 회사 — `company.js`

| 구분 | 함수 | 쓰는 곳 | API |
|---|---|---|---|
| R | `getCompany()` | 헤더·푸터·홈·상담 페이지 | `GET /company` |
| U | `updateCompany(patch)` | 아직 없음 | `PATCH /admin/site-settings` (`company`) |
| R | `getCustomers()` | 홈 | `GET /company/customers` |
| C | `createCustomer(name, {at})` | 아직 없음 | `POST /admin/customers` |
| U | `updateCustomer(name, newName)` | 아직 없음 | `PATCH /admin/customers/{id}` |
| D | `deleteCustomer(name)` | 아직 없음 | `DELETE /admin/customers/{id}` |
| R | `getHistory()` | 호출처 없음 | `GET /company/history` |
| C | `createHistory({year, text})` | 아직 없음 | `POST /admin/history` |
| U | `updateHistory(index, patch)` | 아직 없음 | `PATCH /admin/history/{id}` |
| D | `deleteHistory(index)` | 아직 없음 | `DELETE /admin/history/{id}` |
| R | `getAboutSections()` | 회사소개 목록·상세 | `GET /about` |
| R | `getAboutSection(id)` | 회사소개 상세 | `GET /about/{id}` |
| C | `createAboutSection(data, {at})` | 아직 없음 | `POST /admin/contents` (`type: about`) |
| U | `updateAboutSection(id, patch)` | 아직 없음 | `PATCH /admin/contents/{id}?type=about` |
| D | `deleteAboutSection(id)` | 아직 없음 | `DELETE /admin/contents/{id}?type=about` |

#### 그 밖

| 파일 | 함수 | 쓰는 곳 | API |
|---|---|---|---|
| `navigation.js` | `getNavigation()` | 헤더·메뉴 (SiteFrame) | 없음 (DB에 넣지 않음) |
| `RequestForm.js` | (지금은 안 보냄) | 상담 폼 | `POST /inquiries` |

#### 만들기·고치기·지우기 규칙 — `src/lib/store.js`

데이터 파일의 C·U·D 함수가 안에서 부르는 공통 함수입니다. 화면은 직접 부르지 않습니다.

| 함수 / 값 | 하는 일 |
|---|---|
| `createItem(list, data, {required, at})` | id·필수 칸 검사 후 배열에 넣기. `at` 이 없으면 끝(사례·뉴스는 함수에서 맨 앞으로 지정) |
| `updateItem(list, id, patch, {required})` | 보낸 필드만 고치기. id 를 바꾸면 중복 검사 |
| `deleteItem(list, id)` | 배열에서 빼기 |
| `DataError` | 거절할 때 던지는 오류. `code` 는 [6절](#6-오류)과 같은 `VALIDATION_FAILED` · `CONFLICT` |
| `RESERVED_IDS` | id 로 쓸 수 없는 낱말 ([1.3](#13-id-는-db의-slug)) |

- 필수 칸은 `cat`, `title` 입니다. 비어 있으면 `VALIDATION_FAILED`.
- 없는 항목을 고치면 `null`, 지우면 `false` 를 돌려줍니다. API에서는 둘 다 `404` 입니다.
- 고객사는 **이름**, 연혁은 **순번(`index`)** 으로 찾습니다. 지금 데이터에 id가 없기 때문입니다. DB로 옮길 때 id를 붙이고 API처럼 `{id}` 로 찾게 바꿉니다.
- 연혁은 최신순을 지키도록 연도에 맞는 자리에 넣습니다(같은 해는 새 항목이 위).

> **지금은 서버 메모리만 바뀝니다.** 서버를 다시 켜거나 배포하면 처음 값으로 돌아가고, 서버가 여러 대면 서로 다른 값을 봅니다.
> 글 상세 페이지는 빌드 때 미리 만들어 두므로, 함수로 고쳐도 다시 만들기(재검증) 전까지는 화면에 반영되지 않습니다.
> 회사소개의 "연혁"·"고객사" 글은 본문·요약을 파일을 읽을 때 한 번만 만듭니다. 연혁·고객사 함수로 바꿔도 그 두 글은 그대로입니다(홈 화면에는 반영).

파일 이름은 그대로 둡니다. `posts.js` 안에서 `/news` 를 부르게 됩니다. 파일명까지 바꾸면 import 하는 곳을 전부 고쳐야 하고 얻는 게 없습니다.

함수가 `null` 을 돌려주던 자리는 API에서 `404` 입니다. 함수가 `404` 를 받으면 `null` 을 돌려주면 지금 화면(`notFound()`)이 그대로 동작합니다.

---

## 3. 공개 API

인증 없이 부릅니다. 사이트는 빌드 때 이 API로 모든 글 페이지를 미리 만듭니다(`generateStaticParams`).

> **빌드 의존성**: 빌드 시점에 API 서버가 떠 있어야 합니다. 배포 순서는 API 먼저, 사이트 나중입니다.
> `[확인 필요]` API가 죽어 있을 때 빌드를 실패시킬지, 직전 데이터로 넘어갈지.

### 3.1 콘텐츠 목록 — `GET /{type}`

`{type}` 은 `products` · `projects` · `technology` · `news` · `about`.

**공통 검색어**

| 검색어 | 설명 |
|---|---|
| `cat` | 분류 |
| `expand` | `firstBody` 면 첫 글의 본문을 함께 |
| `page`, `limit` | [1.5](#15-목록과-쪽-나누기) |

**종류별 추가 검색어**

| 종류 | 검색어 | 값 |
|---|---|---|
| `products` | `method` | `Ar 대기압` · `N₂ DBD` · `Jet` · `진공` |
| | `width` | `포인트` · `300mm 이하` · `300mm 초과` |
| | `gas` | `Ar` · `O₂` · `N₂` · `CF₄` · `CDA` |
| `projects` | `featured` | `true` 면 홈 "현장에서 검증된 시공사례"에 나올 글만 |

응답 `200`

```json
{
  "items": [
    {
      "id": "lcd-1500p",
      "cat": "플라즈마 시스템",
      "badge": "Ar 대기압",
      "date": "2026-11-25",
      "thumb": "/uploads/2026/11/lcd-01.jpg",
      "title": "LCD-1500P 광폭 인라인 플라즈마",
      "sum": "처리폭 최대 2,000mm · 접촉각 5° 이하",
      "lead": "광폭 LCD 글라스를 연속으로 세정·활성화하는 인라인 장비입니다.",
      "facets": {
        "method": ["Ar 대기압"],
        "width": ["300mm 초과"],
        "gas": ["Ar", "O₂", "N₂"]
      }
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 6
}
```

종류마다 있는 필드가 조금씩 다릅니다([5절](#5-자료-모양)).

### 3.2 콘텐츠 상세 — `GET /{type}/{id}`

응답 `200`: 목록 항목 + `bodyHtml` + `images` + `prev` + `next`.
없거나 공개 전이면 `404`.

```json
{
  "id": "lcd-1500p",
  "…": "목록과 같은 필드",
  "bodyHtml": "<div class=\"lv-pane\">…</div>",
  "images": [
    { "url": "/uploads/2026/11/lcd-01.jpg", "caption": "설치 현장" }
  ],
  "prev": { "id": "ar-stage", "title": "Ar 스테이지형" },
  "next": { "id": "n2-dbd", "title": "N₂ DBD 플라즈마" }
}
```

**본문 HTML 규칙**

- 본문 안의 클래스(`lv-pane`, `lv-auto`, `lv-steps`, `lv-cap`, `lv-mono` …)와 `style` 은 그대로 둡니다. CSS가 이 클래스에 걸려 있습니다.
- 사이트 안 링크는 `/` 로 시작하는 주소로 씁니다(`<a href="/products/lcd-1500p">`). 프론트가 `next/link` 로 바꿔 그립니다.
- 서버는 저장할 때 허용 목록 방식으로 정리(sanitize)합니다. `<script>`, `on*` 속성, `javascript:` 주소는 지웁니다.
- 지금 본문은 JSX라 그대로 넣을 수 없습니다. 처음 옮길 때 `renderToStaticMarkup` 으로 HTML을 만들어 넣습니다. 기존 글 36건이 대상입니다.

### 3.3 분류 — `GET /categories?type={type}`

`type` 은 `product` · `project` · `technology` · `news` · `about` (DB `categories.type` 값).
첫 항목은 항상 `"전체"`, 배열 순서 = 분류 칩 순서.

```json
{ "items": ["전체", "플라즈마 시스템", "바이오 시스템", "생산자동화 시스템"] }
```

### 3.4 회사 — `GET /company`

`site_settings` 의 회사 기본 정보입니다.

> 아래는 **모양을 보이기 위한 가짜 값**입니다. 실제 값은 관리자 설정에 들어갑니다.

```json
{
  "name": "(주)○○시스템",
  "nameEn": "○○ SYSTEM Co., Ltd.",
  "ceo": "홍길동",
  "bizNo": "000-00-00000",
  "tel": "000-000-0000",
  "fax": "0000-000-0000",
  "sms": "000-0000-0000",
  "email": "info@example.com",
  "address": "경기도 ○○시 ○○로 00, 000호",
  "youtube": "https://www.youtube.com/@example",
  "blog": "https://blog.naver.com/example",
  "founded": "2012"
}
```

#### `GET /company/customers`

배열 순서대로 홈에는 앞 15곳, 회사소개에는 전체가 나옵니다.

```json
{ "items": [{ "name": "○○전자", "logo": "/uploads/logos/a.png" }] }
```

`logo` 가 없으면 `null`. 화면은 이름만 보여줍니다.

#### `GET /company/history`

최신순. 같은 해가 여러 줄일 수 있습니다.

```json
{ "items": [{ "year": "2020", "text": "해외 플라즈마 15대 납품" }] }
```

지금 함수는 `[연도, 내용]` 배열을 돌려줍니다. 함수 안에서 `items.map(h => [h.year, h.text])` 로 바꾸면 화면은 그대로입니다.

### 3.5 개인정보 문구 — `GET /privacy`

상담 폼이 그릴 때 부릅니다. 인증 없음.

```json
{ "version": "2026-11-01", "text": "상담 신청 접수 및 답변을 위해 …" }
```

받은 `version` 을 상담신청에 그대로 돌려보냅니다([3.6](#36-상담신청--post-inquiries)).

### 3.6 상담신청 — `POST /inquiries`

`multipart/form-data`.

| 필드 | 필수 | 설명 |
|---|---|---|
| `area` | ✓ | 사업 분야. `플라즈마 시스템` · `바이오 시스템` · `생산자동화 시스템` |
| `kind` | ✓ | 문의 유형. `견적·사양 상담` · `샘플 테스트` · `맞춤 설비 제작` · `A/S·부품` |
| `company` | ✓ | 회사명 |
| `person` | ✓ | 담당자명 |
| `email` | ✓ | 이메일. `^[^\s@]+@[^\s@]+\.[^\s@]+$` |
| `tel` | ✓ | 연락처 |
| `message` | ✓ | 문의 내용 |
| `consent` | ✓ | `"true"` 가 아니면 거절 |
| `consentVersion` | ✓ | `GET /privacy` 에서 받은 `version` 을 그대로 |
| `source` | | 어느 글에서 왔는지. 예: `projects/large-glass`. 사례 CTA에서 넘어왔을 때 프론트가 채웁니다 |
| `extra` | | 분야별 추가 질문 답. JSON 문자열 |
| `files` | | 첨부. PDF·DWG·DOCX·XLSX·JPG. `[확인 필요]` 개수·크기 한도 |

**분야별 추가 질문** (모두 선택 입력, `extra` 에 `{ 항목명: 값 }` 으로)

| 분야 | 항목 |
|---|---|
| 플라즈마 시스템 | 처리 대상 소재 · 처리 폭 · 라인 속도 · 공정 환경 · 현재 문제점 |
| 바이오 시스템 | 대상 공정 · 처리 소재 · 시료 크기 · 청정도 요구 |
| 생산자동화 시스템 | 대상 공정 · 목표 생산량 · 연동할 기존 설비 · 희망 일정 |

**`consentVersion` 이 필요한 이유**: 개인정보 문구는 바뀝니다. 바뀐 뒤 "이 사람은 어느 문구에 동의했나"를 답할 수 있어야 합니다. 서버가 접수 시점 설정을 읽어도 되지만, 설정을 막 바꾼 직후면 사용자가 보던 문구와 저장되는 문구가 어긋납니다. 폼이 받은 값을 돌려주는 쪽이 정확합니다. 동의 **시각**은 서버가 기록합니다.

**중복 제출 방지**: 요청 헤더에 `Idempotency-Key` 를 넣습니다. 폼을 열 때 프론트가 임의 문자열을 하나 만들어 두고 제출할 때 보냅니다. 같은 키로 다시 오면 서버는 새로 만들지 않고 처음 응답을 그대로 돌려줍니다. 버튼을 두 번 눌러도 1건만 접수됩니다.

```
Idempotency-Key: 8f3c1a2e-...
```

응답 `201`

```json
{ "receiptNo": "[확인 필요: 접수번호 형식]", "createdAt": "2026-12-11T10:42:00+09:00" }
```

오류 `422` — 폼 화면의 안내 문구와 같게 맞춥니다.

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "입력값을 확인해 주세요.",
    "fields": {
      "company": "회사명을 입력해 주세요.",
      "email": "이메일 형식을 확인해 주세요. (예: name@company.com)",
      "consent": "개인정보 수집·이용에 동의해 주세요."
    }
  }
}
```

접수되면 서버가 설정의 **상담 알림 수신자**에게 메일을 보냅니다.
`[확인 필요]` 스팸 방지 방식(요청 횟수 제한 또는 봇 확인).

---

## 4. 관리자 API

주소는 모두 `/api/v1/admin/…`. 세션이 없으면 `401`, 권한이 없으면 `403`.

### 4.0 역할과 권한

`admin_users.role` 네 가지입니다.

| 기능 | `super` | `admin` | `writer` | `inquiry` |
|---|:-:|:-:|:-:|:-:|
| 대시보드 | ✓ | ✓ | ✓ | ✓ |
| 시공사례 | ✓ | ✓ | ✓ (배정 분야) | |
| 상담신청 | ✓ | ✓ | | ✓ (배정 분야) |
| 제품·뉴스·기술·회사소개 | ✓ | ✓ | | |
| 고객사·연혁 | ✓ | ✓ | | |
| 계정·권한 | ✓ | | | |
| 사이트 설정 | ✓ | | | |
| 활동 기록 | ✓ | | | |

**"배정된 업무 영역"은 `area`(사업 분야)입니다.** `user_areas` 테이블에 사람별로 담깁니다. `writer` 와 `inquiry` 는 그 분야의 항목만 보고 고칩니다. 다른 분야는 목록에서 빠지고, 주소로 직접 들어가면 `403` 입니다.

### 4.1 로그인

#### `POST /admin/auth/login`

```json
{ "email": "admin@example.com", "password": "…", "remember": true }
```

응답 `200`: 세션 쿠키(`HttpOnly`, `Secure`, `SameSite=Lax`)를 심고 [계정](#56-계정-user)을 돌려줍니다.
틀리면 `401` 하나로만 답합니다. 이메일이 없는지 비밀번호가 틀렸는지 구분해 알려 주지 않습니다. 연속 실패는 막습니다.
`[확인 필요]` `remember` 일 때 세션 유지 기간.

#### `POST /admin/auth/logout` → `204`

#### `GET /admin/auth/me` → `200` 지금 로그인한 계정

### 4.2 대시보드

#### `GET /admin/dashboard`

```json
{
  "stats": {
    "newInquiries": { "count": 3, "diff": 1 },
    "draftCases": { "count": 2, "lastUpdatedAt": "2026-12-11T09:15:00+09:00" },
    "publishedContents": { "count": 35, "projects": 9 },
    "siteStatus": { "ok": true, "text": "모든 페이지 공개" }
  },
  "recentInquiries": [],
  "draftCases": [],
  "recentActivity": []
}
```

관리자 시안(`views.js` "대시보드")의 카드 네 칸입니다.
`[확인 필요]` 새 상담신청 "증감"의 기준(어제 대비, 지난주 대비), "사이트 상태"를 무엇으로 판단할지.

### 4.3 콘텐츠

**다섯 종류를 하나의 주소로 다룹니다.** DB가 한 테이블(`posts` + `type`)이고 관리자 화면도 종류마다 같은 모양이기 때문입니다. 공개 API는 사이트 주소와 맞추기 위해 다섯 갈래였지만, 관리자는 그럴 이유가 없습니다.

| 메서드 | 주소 | 설명 |
|---|---|---|
| `GET` | `/admin/contents?type=` | 목록. 임시저장 포함 |
| `POST` | `/admin/contents` | 새로 만들기. 처음 상태는 `draft` |
| `GET` | `/admin/contents/{id}` | 하나 |
| `PATCH` | `/admin/contents/{id}` | 고치기. 보낸 필드만 바뀜 |
| `DELETE` | `/admin/contents/{id}` | 지우기 |
| `POST` | `/admin/contents/{id}/publish` | 공개 (`draft` → `published`) |
| `POST` | `/admin/contents/{id}/unpublish` | 내리기 (`published` → `draft`) |
| `PUT` | `/admin/contents/order` | 순서 바꾸기 |

`{id}` 는 `type` 안에서만 겹치지 않으므로, 관리자 주소에서는 `type` 을 함께 받습니다: `GET /admin/contents/{id}?type=product`.

**목록 검색어**

| 검색어 | 설명 |
|---|---|
| `type` | `product` · `project` · `technology` · `news` · `about` (필수) |
| `q` | 제목 검색 |
| `cat` | 분류 |
| `area` | 사업 분야 (시공사례만) |
| `status` | `draft` · `published` |
| `page`, `limit` | 쪽 나누기 |

**순서 바꾸기** — `PUT /admin/contents/order`

```json
{ "type": "project", "ids": ["large-glass", "pcb-psr", "…"] }
```

보낸 순서가 새 `sort_order` 가 됩니다. 목록에 없는 `id` 가 섞이면 `422`. 응답 `204`.

**만들기 예시** — `POST /admin/contents`

```json
{
  "type": "project",
  "id": "large-glass-inline",
  "title": "대면적 디스플레이 패널 표면처리 라인 구축",
  "titleEn": "In-line plasma system for large-area display",
  "area": "플라즈마 시스템",
  "cat": "디스플레이",
  "badge": "Ar 대기압",
  "date": "2026-12-11",
  "thumb": "/uploads/2026/12/glass-01.jpg",
  "imageIds": ["m_1021", "m_1022"],
  "result": "접촉각 85° → 20°",
  "lead": "고객 과제와 적용한 솔루션 요약",
  "bodyHtml": "<p>…</p>",
  "featured": false
}
```

`imageIds` 는 `media` 의 id 배열이고, 보낸 순서가 `post_media.sort_order` 가 됩니다. 첫 장이 대표입니다.
응답 `201`: 만든 콘텐츠 (`status: "draft"`)

**공개 시 필수 검사**: `publish` 할 때 `title`, `cat`, `thumb`, `lead`, `bodyHtml` 이 비어 있으면 `422`. 임시저장은 비어 있어도 저장됩니다. 자료가 없으면 빈 칸 대신 `"[확인 필요]"` 를 넣습니다.

**`id` 수정**: 공개한 뒤 바꾸면 기존 링크가 깨집니다. **공개 글은 `id` 수정을 막습니다**(`409`). 꼭 바꿔야 하면 내리고(`unpublish`) 바꾼 뒤 다시 공개합니다.
`[확인 필요]` 옛 주소를 새 주소로 넘겨 주는 기록(redirect)까지 둘지.

**고객사 정보**: 시공사례 시안의 안내대로 고객사명 등 공개가 어려운 정보는 넣지 않습니다. 서버에서 막지는 않습니다.

**사이트 반영**: 공개·고치기·지우기·순서 바꾸기가 끝나면 서버가 공개 사이트에 알려 캐시를 새로 만들게 해야 합니다.
`[확인 필요]` 방식(사이트의 재검증 주소 호출 등)은 프론트와 함께 정합니다.

### 4.4 분류

| 메서드 | 주소 | 설명 |
|---|---|---|
| `GET` | `/admin/categories?type=` | 목록 (첫 항목 `"전체"` 제외) |
| `PUT` | `/admin/categories?type=` | 통째로 바꾸기. 본문 `{ "items": ["…", …] }` |

보낸 순서가 분류 칩 순서가 됩니다.
쓰고 있는 글이 있는 분류를 지우려 하면 `409`. 이름을 바꾸면 기존 `?cat=` 링크가 깨집니다.

### 4.5 사진과 파일

#### `POST /admin/media`

`multipart/form-data`, 필드 `file`. JPG·PNG, 장당 10MB (시공사례 시안 기준).

응답 `201`

```json
{
  "id": "m_1021",
  "url": "/uploads/2026/12/glass-01.jpg",
  "name": "glass-01.jpg",
  "mime": "image/jpeg",
  "width": 1600,
  "height": 1200,
  "size": 482113
}
```

받은 `id` 를 콘텐츠의 `imageIds` 에, `url` 을 `thumb` 과 `bodyHtml` 안 `<img src>` 에 씁니다.

#### `GET /admin/media?q=&page=&limit=` — 올린 파일 목록
#### `DELETE /admin/media/{id}` — 지우기. 쓰고 있는 글이 있으면 `409`

`[확인 필요]` 기술 자료 다운로드용 PDF 등 문서 파일도 여기로 받을지. 받는다면 허용 형식과 크기 한도.

### 4.6 상담신청

| 메서드 | 주소 | 설명 |
|---|---|---|
| `GET` | `/admin/inquiries` | 목록. 검색어 `q`(회사명·담당자·내용) · `status` · `area` · `assignee` · `page` · `limit` |
| `GET` | `/admin/inquiries/{id}` | 하나 |
| `PATCH` | `/admin/inquiries/{id}` | 상태·담당자·내부 메모 바꾸기 |
| `GET` | `/admin/inquiries/{id}/files/{fileId}` | 첨부 내려받기 |
| `GET` | `/admin/inquiries-export` | 내보내기. **응답은 `text/csv`** |

상태: `new`(신규) · `checking`(확인 중) · `answered`(답변 완료) · `hold`(보류)

```json
{ "status": "checking", "assigneeId": "u_02", "memo": "1,100mm 폭 인라인. 견적서 작성 중" }
```

내부 메모는 고객에게 보내지 않습니다. 고객 답변은 메일로 따로 합니다.
**상담신청은 지우지 않습니다.** 보관 기간이 지나면 서버가 개인정보를 지웁니다(상담 완료 후 1년).
`[확인 필요]` 레코드를 지울지, 개인정보 칸만 비우고 통계용으로 남길지.

### 4.7 고객사와 연혁

둘 다 같은 모양입니다. `{res}` 는 `customers` · `history`.

| 메서드 | 주소 | 설명 |
|---|---|---|
| `GET` | `/admin/{res}` | 목록 |
| `POST` | `/admin/{res}` | 추가 |
| `PATCH` | `/admin/{res}/{id}` | 고치기 |
| `DELETE` | `/admin/{res}/{id}` | 지우기 |
| `PUT` | `/admin/{res}/order` | 순서 바꾸기. `{ "ids": [...] }` |

고객사: `{ name, logo }` — `logo` 는 `POST /admin/media` 로 받은 `url`
연혁: `{ year, text }`

### 4.8 계정과 권한 (`super` 만)

| 메서드 | 주소 | 설명 |
|---|---|---|
| `GET` | `/admin/users?q=` | 목록 |
| `POST` | `/admin/users` | 만들기. `{ name, email, role, areas? }`. 처음 비밀번호는 메일로 설정 링크를 보냅니다 |
| `PATCH` | `/admin/users/{id}` | 이름·역할·분야·상태 바꾸기 |
| `DELETE` | `/admin/users/{id}` | 지우기. 자기 자신과 마지막 `super` 는 지울 수 없음(`409`) |

계정 상태: `active` · `suspended`
`areas` 는 `writer` 와 `inquiry` 에만 씁니다. `super` 와 `admin` 은 전 분야입니다.

### 4.9 활동 기록 (`super` 만)

**서버가 자동으로 남깁니다.** 프론트가 따로 보내지 않습니다. 아래가 성공하면 한 줄씩 기록합니다.

콘텐츠 만들기·고치기·공개·내리기·지우기·순서변경 / 상담 상태 변경·담당자 지정 / 계정 만들기·역할 변경·지우기 / 설정 변경 / 로그인

#### `GET /admin/activity`

검색어 `q`(사용자·내용) · `action` · `from` · `to` · `page` · `limit`

```json
{
  "items": [
    {
      "id": "log_812",
      "at": "2026-12-11T10:42:00+09:00",
      "user": { "id": "u_01", "name": "[담당자명]" },
      "action": "inquiry.status",
      "targetType": "inquiry",
      "targetId": "inq_1920",
      "targetName": "상담 [접수번호]",
      "detail": "신규 → 확인 중"
    }
  ],
  "page": 1, "limit": 20, "total": 128
}
```

`action`: `content.create` · `content.update` · `content.publish` · `content.unpublish` · `content.delete` · `content.reorder` · `inquiry.status` · `inquiry.assign` · `user.create` · `user.role` · `user.delete` · `settings.update` · `auth.login`

시안의 "모든 작업 / 콘텐츠 수정 / 권한 변경" 거르기는 `action` 앞부분(`content.` / `user.`)으로 거릅니다.

#### `GET /admin/activity-export` — **응답은 `text/csv`**

### 4.10 사이트 설정 (`super` 만)

#### `GET /admin/site-settings` · `PATCH /admin/site-settings`

```json
{
  "inquiryNotifyEmails": ["sales@example.com", "tech@example.com"],
  "englishSiteEnabled": true,
  "privacy": { "version": "2026-11-01", "text": "상담 신청 접수 및 답변을 위해 …" },
  "defaultLang": "KR",
  "company": { "…": "GET /company 와 같은 모양" },
  "updatedAt": "2026-12-11T09:15:00+09:00",
  "updatedBy": { "id": "u_01", "name": "[담당자명]" }
}
```

`privacy.text` 를 고치면 `version` 도 함께 바뀝니다. 과거 접수 건은 그때의 버전을 그대로 가지고 있습니다.
`defaultLang`: `KR` · `EN`. 지금 사이트는 처음 방문 때 항상 KR로 그리고, 브라우저에 저장된 값이 EN이면 바꿉니다(`src/lib/lang.js`).

---

## 5. 자료 모양

`?` 는 선택(없으면 `null`).
공개 응답에는 `status`, `sortOrder`, `createdAt`, `updatedAt`, `updatedBy` 를 넣지 않습니다.
`bodyHtml`, `images`, `prev`, `next` 는 **상세 응답에만** 들어갑니다.

### 5.1 공통 필드 (다섯 종류 모두)

| 필드 | 형 | DB | 설명 |
|---|---|---|---|
| `id` | string | `slug` | 주소에 쓰는 값 |
| `cat` | string | `category` | 분류 |
| `title` | string | `title` | 제목 |
| `sum` | string | `summary` | 목록 요약 |
| `lead` | string | `lead` | 본문 첫 문단 |
| `thumb` | string | `thumbnail` | 목록 사진 |
| `bodyHtml` | string | `body` | 본문 HTML |
| `images` | `{ url, caption? }[]` | `post_media` | 사진. 첫 장이 대표, 최대 10장 |
| `prev`, `next` | `{ id, title }?` | — | 목록 순서의 앞뒤 |
| `titleEn`, `sumEn`, `leadEn`, `bodyHtmlEn` | string? | `*_en` | 영문 |

### 5.2 종류별 추가 필드

| 종류 | 필드 | 형 | 설명 |
|---|---|---|---|
| `products` | `badge` | string? | 방식 표시 |
| | `date` | string | `YYYY-MM-DD` |
| | `facets` | object? | 거르기 조건. `null` 이면 대상 아님(비교표 글) |
| | `facets.method` | string[] \| `"[확인 필요]"` | 처리 방식 |
| | `facets.width` | string[] \| `"[확인 필요]"` | 폭 구간. 300mm 이하면 `300mm 이하`, 넘으면 `300mm 초과`, 범위가 걸치면 둘 다 |
| | `facets.gas` | string[] \| `"[확인 필요]"` | 가스 |
| `projects` | `area` | string? | 사업 분야. 관리자 거르기·권한용 |
| | `badge` | string? | 방식 (예: `Ar 대기압`) |
| | `date` | string | |
| | `result` | string | 결과 요약 (예: `접촉각 92° → 24°`) |
| | `featured` | boolean | `true` 면 홈에 노출 |
| `technology` | `date` | string | |
| | `read` | string? | 읽는 시간 (예: `4분`) |
| `news` | `date`, `read` | | 기술과 같음. `cat` 은 `블로그` · `언론보도` · `영상` |
| `about` | — | | `date` 가 없습니다 |

### 5.3 거르기 조건 `facets`

DB의 `product_facets` 입니다. 제품에만 있습니다.
한 제품이 두 폭 구간에 걸칠 수 있으므로 배열입니다.

### 5.4 상담신청 `Inquiry` (관리자 전용)

| 필드 | 형 | 설명 |
|---|---|---|
| `id` | string | |
| `receiptNo` | string | 접수번호 |
| `createdAt` | string | 접수 시각 |
| `status` | string | `new` · `checking` · `answered` · `hold` |
| `area`, `kind`, `company`, `person`, `email`, `tel`, `message` | string | [3.6](#36-상담신청--post-inquiries) 과 같음 |
| `extra` | object | 분야별 추가 질문 답 `{ 항목명: 값 }` |
| `source` | string? | 어느 글에서 왔는지 |
| `consentAt` | string | 동의 시각 |
| `consentVersion` | string | 동의한 문구의 버전 |
| `files` | `{ id, name, size }[]` | 첨부 |
| `assignee` | `{ id, name }?` | 담당자 |
| `memo` | string? | 내부 메모 |

### 5.5 올린 파일 `Media` (관리자 전용)

| 필드 | 형 |
|---|---|
| `id`, `url`, `name`, `mime` | string |
| `width`, `height`, `size` | number |
| `uploadedBy` | `{ id, name }` |
| `uploadedAt` | string |

### 5.6 계정 `User` (관리자 전용)

| 필드 | 형 | 설명 |
|---|---|---|
| `id`, `name`, `email` | string | |
| `role` | string | `super` · `admin` · `writer` · `inquiry` |
| `areas` | string[]? | 배정 사업 분야 (`writer`, `inquiry` 만) |
| `status` | string | `active` · `suspended` |
| `lastLoginAt` | string? | 최근 로그인 |

비밀번호는 어떤 응답에도 넣지 않습니다.

---

## 6. 오류

모든 오류는 같은 모양입니다.

```json
{ "error": { "code": "NOT_FOUND", "message": "글을 찾을 수 없습니다." } }
```

| 상태 | `code` | 언제 |
|---|---|---|
| `400` | `BAD_REQUEST` | 형식이 틀린 요청 |
| `401` | `UNAUTHORIZED` | 로그인 안 됨, 로그인 실패 |
| `403` | `FORBIDDEN` | 권한 없음, 배정 분야 밖 |
| `404` | `NOT_FOUND` | 없거나 공개 전 |
| `409` | `CONFLICT` | `id` 중복, 예약어 `id`, 공개 글 `id` 수정, 쓰는 분류·파일 지우기, 마지막 `super` 지우기 |
| `413` | `FILE_TOO_LARGE` | 파일 크기 초과 |
| `422` | `VALIDATION_FAILED` | 필수 값 빠짐, 형식 틀림. `fields` 에 칸별 안내 |
| `429` | `TOO_MANY_REQUESTS` | 요청 횟수 초과 (상담 신청, 로그인) |
| `500` | `INTERNAL` | 서버 오류 |

`message` 는 화면에 그대로 보여 줄 수 있는 한국어 문장으로 씁니다.

---

## 7. 정해야 할 것

### 먼저 정해야 하는 것

| # | 내용 | 막히는 것 |
|---|---|---|
| 1 | **본문 저장 방식** — HTML / 마크다운 / 블록(JSON) | 관리자 편집기 선택, 기존 글 36건 변환, [5.1](#51-공통-필드-다섯-종류-모두) |
| 2 | **어디에 둘지** — DB · 사진 저장소 · 관리자 로그인 방식 | 전체 구현 착수 |

### 구현하면서 정해도 되는 것

| # | 내용 | 절 |
|---|---|---|
| 3 | 관리자 "적용 산업" 선택지를 공개 사이트 분류로 맞추기 | [1.4](#14-분류-세-가지를-구분합니다) |
| 4 | 빌드 때 API가 죽어 있으면 어떻게 할지 | [3](#3-공개-api) |
| 5 | 첨부파일 개수·크기 한도 | [3.6](#36-상담신청--post-inquiries) |
| 6 | 스팸 방지 방식 | [3.6](#36-상담신청--post-inquiries) |
| 7 | 접수번호 형식 | [3.6](#36-상담신청--post-inquiries) |
| 8 | 로그인 유지 기간 | [4.1](#41-로그인) |
| 9 | 대시보드 증감 기준, 사이트 상태 판단 방법 | [4.2](#42-대시보드) |
| 10 | 공개 글 `id` 를 바꿀 때 옛 주소 넘겨주기(redirect)를 둘지 | [4.3](#43-콘텐츠) |
| 11 | 사이트 캐시 갱신 방식 | [4.3](#43-콘텐츠) |
| 12 | 문서 파일(PDF) 올리기 | [4.5](#45-사진과-파일) |
| 13 | 상담신청 개인정보 지우는 방식 | [4.6](#46-상담신청) |

### API에 영향이 없는 것

- **영문 범위** — 같은 레코드의 `…En` 이든 번역 테이블이든 응답 모양은 같습니다. 서버 내부에서 정하면 됩니다.
- **게시글 테이블 구성** — 한 테이블이든 다섯 테이블이든 API는 그대로입니다. 리스트업의 권고(한 테이블 + `type`)를 따르는 것을 권합니다.