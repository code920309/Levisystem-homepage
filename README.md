<div align="center">

# LEVI SYSTEM

**플라즈마 표면처리·자동화 설비 기업 홈페이지와 운영 플랫폼**

제품·적용사례·기술자료를 소개하고, CMS와 CRM/ERP 화면으로 콘텐츠와 업무 데이터를 관리합니다.

[![Website](https://img.shields.io/badge/Website-levisystem.com-173F35?style=flat-square)](https://levisystem-homepage.amplify.app/)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.2-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Flyway-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Storage-3ECF8E?style=flat-square&logo=supabase&logoColor=white)

</div>

---

## 목차

- [프로젝트 개요](#프로젝트-개요)
- [화면 미리보기](#화면-미리보기)
- [서비스 기능](#서비스-기능)
- [아키텍처](#아키텍처)
- [기술 스택](#기술-스택)
- [주요 구현](#주요-구현)
- [프로젝트 구조](#프로젝트-구조)
- [로컬 실행](#로컬-실행)
- [환경 변수](#환경-변수)
- [검증](#검증)

## 프로젝트 개요

리바이시스템의 공개 홈페이지와 사내 운영 화면을 하나의 저장소에서 관리하는 웹 애플리케이션입니다. 공개 페이지는 제품 및 기술 정보를 제공하고, 서버 API는 콘텐츠와 업무 데이터를 PostgreSQL에 저장합니다. CMS에서 올린 이미지는 Supabase Storage에 저장합니다.

| 항목                | 내용                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------ |
| 임시 배포 주소      | [https://levisystem-homepage.amplify.app/](https://levisystem-homepage.amplify.app/) |
| 운영 전환 예정 주소 | [https://levisystem.com](https://levisystem.com) — 사내 승인 후 전환                 |
| 공개 콘텐츠         | 주요제품, 적용사례, 최신기술, 뉴스·자료, 회사소개, 견적·상담                         |
| 관리자              | `/admin` — 콘텐츠 CMS                                                                |
| 업무 화면           | `/crm-erp` — CRM/ERP 운영 화면                                                       |
| 저장소              | Next.js 클라이언트 + Spring Boot API + PostgreSQL                                    |

## 화면 미리보기

### 메인 페이지

플라즈마 표면처리 설비와 주요 기술 지표를 안내하는 메인 화면입니다.

![LEVI SYSTEM 메인 페이지](docs/images/homepage-preview.png)

### 견적·상담 문의

사양과 공정 조건을 입력할 수 있는 견적·상담 문의 화면입니다.

![LEVI SYSTEM 견적·상담 문의 페이지](docs/images/contact-preview.png)

## 서비스 기능

| 영역          | 주요 기능                                                                        |
| ------------- | -------------------------------------------------------------------------------- |
| 공개 홈페이지 | 회사소개, 제품 카탈로그, 적용사례, 최신기술·뉴스, 상담 신청                      |
| 제품 탐색     | 제품 분류 및 방식·폭·가스 등 필터를 이용한 제품 탐색                             |
| CMS           | 제품·사례·기술·뉴스의 등록·수정·삭제, 공개 상태 및 본문 관리                     |
| 이미지 관리   | 관리자 업로드를 Supabase Storage에 저장하고, 참조되지 않는 이미지 정리           |
| CRM/ERP       | 고객 문의부터 프로젝트·구매·제작·정산·A/S까지 이어지는 업무 데이터 관리 화면     |
| 검색 노출     | 페이지별 메타데이터와 canonical, Open Graph, JSON-LD, `robots.txt`, 동적 sitemap |

## 아키텍처

```mermaid
flowchart LR
    Visitor[방문자 / 관리자] --> Next[Next.js 웹 애플리케이션]
    Next -->|공개 API·CMS·CRM/ERP| Spring[Spring Boot REST API]
    Spring --> DB[(PostgreSQL)]
    Next -->|Server Actions를 통한 이미지 업로드| Spring
    Spring -->|이미지 객체 저장·삭제| Storage[Supabase Storage]
    Next -->|공개 이미지 제공| Storage
```

## 기술 스택

| 계층         | 기술                                        |
| ------------ | ------------------------------------------- |
| 프론트엔드   | Next.js 16 App Router, React 19, JavaScript |
| 백엔드       | Java 17, Spring Boot 4, Spring MVC          |
| 데이터베이스 | PostgreSQL, Spring Data JPA/JDBC, Flyway    |
| 이미지       | Supabase Storage                            |
| 배포 자동화  | GitHub Actions, SSH, EC2 systemd            |

## 주요 구현

### 콘텐츠 이미지 저장 및 정리

- 업로드 파일은 버킷의 `site/uploads/`에 저장하고, DB에는 `/uploads/{파일명}` 경로를 보관합니다.
- 기존 `/uploads/...` 주소를 유지해 홈페이지 URL 계약을 깨지 않고 Supabase 공개 URL로 연결합니다.
- 콘텐츠 삭제·이미지 교체 시 다른 콘텐츠나 미디어 자산이 참조하는 이미지는 보존합니다.
- 업로드 후 콘텐츠에 저장하지 않고 취소한 파일은 별도 정리 대상입니다.

### CMS 편집 UX

- slug는 제목을 기준으로 자동 생성하며 주소 입력란은 숨겼습니다.
- 검색 필터 JSON과 노출 순서 입력란은 숨겼습니다. 기존 값은 수정 시 보존되지만 새 제품에는 필터 값이 자동으로 지정되지 않습니다.
- 날짜 기본값은 한국 시간 기준 오늘 날짜이며 기존 날짜 필드가 있는 콘텐츠에만 적용합니다.
- 주요제품 배지는 목록에서 고르거나 직접 입력할 수 있습니다.

### 검색·공유 메타데이터

- 목록과 상세 페이지에 페이지별 제목·설명·canonical URL을 적용합니다.
- 상세 콘텐츠의 썸네일과 제목을 Open Graph/Twitter 미리보기에 사용합니다.
- 조직 구조화 데이터와 공개 콘텐츠 기반 sitemap을 생성합니다.

## 프로젝트 구조

```text
.
├── client/
│   └── src/
│       ├── app/                 # 공개 사이트, CMS, CRM/ERP, metadata routes
│       ├── components/          # 공통 UI
│       ├── data/                # 공개 API 데이터 접근
│       └── lib/                 # API·인증·SEO 유틸리티
├── server/
│   └── src/main/
│       ├── java/                # Spring Boot API
│       └── resources/db/        # Flyway migrations
├── docs/                        # API·아키텍처·작업 및 운영 문서
└── .github/workflows/           # 서버 배포 워크플로
```

## 로컬 실행

### 사전 요구 사항

- Node.js 및 npm
- Java 17
- PostgreSQL 데이터베이스
- 이미지 업로드 기능을 사용할 경우 Supabase Storage 프로젝트

### 1. API 서버

서버 환경 변수는 [`server/.env.example`](server/.env.example)을 참고해 `server/.env` 또는 프로세스 환경 변수로 설정합니다. 실제 비밀 값은 저장소에 커밋하지 마세요.

```powershell
Set-Location server
.\gradlew.bat bootRun
```

서버 기본 주소는 `http://localhost:8080`입니다. Flyway가 서버 시작 시 데이터베이스 마이그레이션을 적용합니다.

### 2. 웹 애플리케이션

`client/.env.local`에 API 주소와 필요한 공개 설정을 구성한 뒤 실행합니다.

```powershell
Set-Location client
npm install
npm run dev
```

웹 애플리케이션 기본 주소는 `http://localhost:3000`입니다. 환경 변수 목록은 [`docs/deployment-env.md`](docs/deployment-env.md)를 참고하세요.

## 환경 변수

| 실행 대상           | 주요 변수                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Spring 서버         | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET`                         |
| Next.js 서버        | `API_BASE_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_BUCKET`, `NEXT_PUBLIC_KAKAO_MAP_KEY` |
| GitHub Actions 배포 | `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY` (Actions Secrets)                                                                        |

자세한 설명, 선택 설정, 프로필 주의사항은 [`docs/deployment-env.md`](docs/deployment-env.md)에 정리했습니다.

## 검증

```powershell
# client/
npm run lint
npm run build

# server/
.\gradlew.bat test
```

SEO 응답 확인 경로:

- `https://levisystem.com/robots.txt`
- `https://levisystem.com/sitemap.xml`

## 이미지 404/403 트러블슈팅

홈페이지의 고정 이미지가 깨지거나 Next.js가 `/images/...` 요청에서 404 또는 403을 반환할 때는 다음 순서로 확인합니다.

1. Supabase Storage 버킷이 공개로 설정되어 있는지 확인합니다.
2. 이미지 객체가 버킷의 `site/images/` 폴더에 있는지 확인합니다.
3. AWS Amplify의 다음 환경 변수가 설정되어 있는지 확인합니다.
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_BUCKET`
4. Next.js 빌드가 배포된 뒤 캐시를 갱신하기 위해 Amplify에서 재배포합니다.

Next.js의 [`next.config.mjs`](client/next.config.mjs)는 `/images/:path*` 요청을 공개 Supabase 이미지 버킷의 `site/images/:path*`로 프록시합니다. 이미지가 버킷에 있고 버킷이 공개 상태라면 배포본에 별도 `client/public/images` 복사본을 두지 않아도 됩니다.
