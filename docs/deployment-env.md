# 배포 환경 변수 안내

작성일: 2026-12-27

이 문서는 변수 이름과 설정 위치를 안내합니다. 저장소만으로 현재 운영 EC2에 설정된 실제 값은 알 수 없으며, 비밀 값은 여기에 기록하지 않습니다.

## Spring Boot 서버

운영 서버의 systemd 서비스 환경 또는 애플리케이션 작업 디렉터리의 `.env`에 설정합니다. `application.properties`는 실행 디렉터리의 `.env`를 선택적으로 읽습니다. systemd에서 `WorkingDirectory`와 `EnvironmentFile`을 명시적으로 구성하는 방식을 권장합니다.

| 변수 | 필수 | 용도 |
|---|:---:|---|
| `DB_URL` | 예 | PostgreSQL JDBC URL. 운영 DB의 TLS 설정을 확인하고 `sslmode=require`를 사용합니다. |
| `DB_USERNAME` | 예 | DB 사용자 |
| `DB_PASSWORD` | 예 | DB 비밀번호 |
| `SUPABASE_URL` | 이미지 기능 사용 시 | Supabase 프로젝트 URL |
| `SUPABASE_SERVICE_ROLE_KEY` | 이미지 업로드·삭제 시 | 서버 전용 서비스 키. 키 유출이 의심되면 회전 후 새 값으로 교체합니다. |
| `SUPABASE_BUCKET` | 이미지 기능 사용 시 | Storage 버킷 이름 |
| `SERVER_PORT` | 선택 | API 포트. 기본값 `8080` |
| `UPLOAD_DIR` | 선택 | 기존 로컬 업로드를 읽기 위한 폴더. 기본값 `uploads` |
| `DB_MAX_POOL_SIZE` | 선택 | DB 연결 풀 크기. 기본값 `10` |
| `AUTH_TRUSTED_PROXIES` | 권장 | `X-Forwarded-For`를 신뢰할 Next.js 서버/프록시 주소. 가능한 한 정확한 주소만 지정합니다. |
| `AUTH_SESSION_TTL` | 선택 | 일반 관리자 세션 유효 시간. 기본값 `8h` |
| `AUTH_REMEMBER_TTL` | 선택 | 로그인 유지 세션 유효 시간. 기본값 `7d` |
| `AUTH_SESSION_RETENTION` | 선택 | 만료 세션 보존 기간. 기본값 `30d` |
| `AUTH_SESSION_CLEANUP_CRON` | 선택 | 만료 세션 정리 일정. 기본값 `0 30 3 * * *` |

복사해서 사용할 수 있는 자리표시자 템플릿은 [`server/.env.example`](../server/.env.example)입니다. `<...>` 값을 실제 자격 증명으로 교체해야 하며, 템플릿 자체는 작동하는 운영 설정이 아닙니다.

### 프로필 관련 차단 사항

현재 `application.properties`의 기본 프로필은 `dev`입니다. 반면 `AuthController`, `AdminController`, `ERPController`에는 `@Profile("!prod")`가 적용되어 있어 `SPRING_PROFILES_ACTIVE=prod`이면 로그인·CMS·CRM/ERP API가 등록되지 않습니다. 이 상태에서 운영용 `prod`를 켜도 CMS를 사용할 수 없습니다.

이를 해결하려고 운영 서버에서 `dev` 프로필을 쓰는 것은 권장하지 않습니다. CMS를 운영하려면 먼저 프로필 게이트와 운영 인증·권한·보안 설정을 정식으로 검토·수정한 뒤 배포해야 합니다. 현재 EC2의 실제 활성 프로필은 서버의 systemd 설정을 확인해야 합니다.

### 이미지 이관 전용 변수

아래 값은 일반 API 실행에는 필요하지 않습니다. 기존 사이트 이미지를 Supabase Storage로 이관하는 일회성 작업에만 사용합니다.

- `SITE_ASSETS_DIR`: 로컬 이미지 원본 디렉터리
- `SITE_ASSET_SOURCE_DIRS`: 이관 대상 참조를 찾을 디렉터리
- `MIGRATE_SITE_ASSETS`: 이관 작업 실행 여부

## Next.js 웹 애플리케이션

`client/.env.local` 또는 프론트엔드 배포 플랫폼의 환경 변수에 설정합니다.

| 변수 | 필수 | 용도 |
|---|:---:|---|
| `API_BASE_URL` | 예 | Spring API의 origin. 예: `https://<api-host>` (`/home`는 덧붙이지 않음) |
| `NEXT_PUBLIC_SITE_URL` | 권장 | canonical 기준 주소. 현재 공식 주소: `https://levisystem.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | 이미지 사용 시 | 고정 사이트 이미지 리디렉션 대상 |
| `NEXT_PUBLIC_SUPABASE_BUCKET` | 이미지 사용 시 | 공개 이미지 버킷 이름 |
| `NEXT_PUBLIC_KAKAO_MAP_KEY` | 지도 사용 시 | Kakao Maps 브라우저 키. 사용 도메인 제한을 설정합니다. |

`NEXT_PUBLIC_` 값은 브라우저에 노출될 수 있습니다. `SUPABASE_SERVICE_ROLE_KEY`, DB 비밀번호, SSH 키 같은 비밀 값은 절대로 이 접두사로 설정하지 마세요.

## GitHub Actions 배포 변수

`.github/workflows/deploy-server.yaml`에서 사용하는 저장소 Actions Secrets:

- `EC2_HOST`
- `EC2_USER`
- `EC2_SSH_KEY`

이 값은 EC2 애플리케이션의 `.env`와 별개입니다. Actions Secrets에는 접속용 값만 두고, DB와 Supabase 자격 증명은 EC2 서비스 환경에 별도로 설정합니다.

## 운영 서버에 적용할 때

1. EC2의 systemd 서비스 파일에서 `WorkingDirectory`, `EnvironmentFile`, 활성 Spring 프로필을 확인합니다.
2. DB 접속 값과 Supabase 키를 EC2의 안전한 secret 저장소 또는 systemd 환경 파일에 입력합니다.
3. `SUPABASE_SERVICE_ROLE_KEY`를 브라우저 번들·Next.js 공개 환경 변수·GitHub 커밋에 넣지 않습니다.
4. 서비스 재시작 후 `/actuator/health`와 공개 API를 확인합니다.
5. CMS 운영 전에는 위 프로필 차단 사항을 해결하고 로그인·권한 테스트를 수행합니다.

대화나 코드 저장소에 노출된 서비스 키는 계속 사용하지 말고 Supabase에서 회전한 뒤 배포 환경을 새 키로 갱신하세요.
