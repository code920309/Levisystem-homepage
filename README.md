# Levi System

리바이시스템 회사 홈페이지와 콘텐츠 관리(CMS), CRM/ERP 운영 화면을 제공하는 프로젝트입니다.

## 구성

- `client/`: Next.js 16, React 기반 웹 애플리케이션
  - 공개 홈페이지 및 제품·사례·기술·뉴스 페이지
  - `/admin`: 홈페이지 콘텐츠 관리
  - `/crm-erp`: CRM/ERP 통합 운영 화면
- `server/`: Java 17, Spring Boot 기반 API 서버
  - `/home`: 공개 홈페이지 데이터 API
  - `/admin`: CMS 관리 API
  - `/crm-erp`: CRM/ERP API
  - PostgreSQL 데이터베이스와 Flyway 마이그레이션 사용
- API 상세: [`client/docs/API.md`](client/docs/API.md)
- CRM/ERP 구조: [`client/docs/crm-erp-architecture.md`](client/docs/crm-erp-architecture.md)

## 요구 사항

- Node.js 및 npm
- Java 17
- PostgreSQL

## 로컬 실행

### 1. 데이터베이스와 API 서버

PostgreSQL에서 사용할 데이터베이스를 준비하고, 서버 실행 환경에 접속 정보를 설정합니다. 서버는 `server/.env` 파일 또는 환경 변수에서 `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`를 읽습니다.

PowerShell 예시:

```powershell
$env:DB_URL = "jdbc:postgresql://localhost:5432/levisystem"
$env:DB_USERNAME = "postgres"
$env:DB_PASSWORD = "your-local-password"
Set-Location server
.\gradlew.bat bootRun
```

서버는 기본적으로 `http://localhost:8080`에서 실행됩니다. Flyway가 시작 시 `server/src/main/resources/db/migration`의 마이그레이션을 적용합니다.

### 2. 웹 애플리케이션

다른 터미널에서 실행합니다.

```powershell
Set-Location client
npm install
npm run dev
```

웹 애플리케이션은 기본적으로 `http://localhost:3000`에서 실행되며 API 주소 기본값은 `http://localhost:8080`입니다. 주소를 변경하려면 `client/.env.local`에 다음 값을 설정합니다.

```text
API_BASE_URL=http://localhost:8080
```

## 확인 명령

`client/` 디렉터리에서 실행합니다.

```powershell
npm run lint
npm run build
```

`server/` 디렉터리에서 테스트를 실행합니다.

```powershell
.\gradlew.bat test
```

## 참고

현재 관리자 및 CRM/ERP API에는 인증이 구현되어 있지 않습니다. 개발 환경에서만 사용하고, 외부 네트워크에 개발 서버를 공개하지 마세요. API와 프로필별 접근 범위는 [`client/docs/API.md`](client/docs/API.md)를 참고하세요.
