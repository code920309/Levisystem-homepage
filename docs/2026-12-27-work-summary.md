# 2026-12-27 작업 기록

## CMS 이미지 저장 및 삭제

- 관리자 이미지 업로드를 서버 로컬 저장이 아닌 Supabase Storage의 `site/uploads/`에 저장하도록 정리했습니다.
- 기존 `/uploads/{파일명}` 주소 형식은 유지하고, 레거시 로컬 파일은 계속 조회할 수 있게 했습니다.
- CMS 콘텐츠 삭제·이미지 교체 시 다른 CMS 콘텐츠나 미디어 레코드가 참조 중인 이미지는 보존하고, 미참조 파일은 버킷에서도 삭제하도록 연결했습니다.
- 이미지 Storage 호출 실패가 삭제 성공처럼 처리되지 않도록 했습니다. 콘텐츠에 저장하지 않고 업로드 화면을 취소한 파일은 자동 삭제되지 않습니다.

## CMS 편집 화면

- slug, 제품 검색 필터 JSON, 노출 순서 입력란을 숨겼습니다. slug는 제목 기반으로 자동 생성하며 기존 콘텐츠 수정 시 숨겨진 값은 유지합니다.
- 날짜 입력이 있는 제품·기술·뉴스 콘텐츠에는 한국 시간 기준 오늘 날짜를 기본값으로 지정했습니다. 적용사례에는 새 날짜 컬럼을 추가하지 않았습니다.
- 주요제품 배지를 기존 값 선택 또는 직접 입력으로 지정할 수 있게 했습니다.
- 요약 필드가 공개 목록에 표시되는 용도를 관리자 폼에 안내했습니다.

## 검색 최적화

- 운영 도메인 `https://levisystem.com`을 기준으로 metadata base와 공개 페이지의 canonical, Open Graph, Twitter 카드를 설정했습니다.
- 상세 콘텐츠 메타데이터에 제목·요약·썸네일을 반영했습니다.
- 회사 구조화 데이터(JSON-LD), 공개 콘텐츠를 포함하는 sitemap, 검색봇 정책 robots.txt를 추가했습니다.
- 로컬 프로덕션 응답에서 canonical·Open Graph·JSON-LD·robots.txt·sitemap.xml을 확인했습니다. sitemap 테스트 응답에는 현재 로컬 데이터 기준 43개 URL이 포함됐습니다.

## 검증

- 이미지 변경 관련 서버 테스트: `AdminServiceImageCleanupTests`, `SupabaseStorageClientTests`, `ImageStorageTests`, `MainControllerTests`, `AuthFlowTests` 통과.
- 변경한 클라이언트 코드 ESLint 통과. 기존 `<img>` 사용 관련 경고는 남아 있습니다.
- SEO 반영 후 Next.js 프로덕션 빌드 통과.
- 실제 운영 EC2 환경 변수 값이나 운영 서버 상태는 저장소에서 확인하지 않았습니다.

## 운영 전 주의 사항

- 제품의 JSON 필터 입력란을 숨겼으므로 신규 제품은 필터 데이터가 자동으로 설정되지 않습니다. 기존 값은 수정 시 유지됩니다.
- `AuthController`, `AdminController`, `ERPController`가 `@Profile("!prod")`에 묶여 있습니다. `prod` 프로필 사용 시 해당 API가 비활성화되므로, 운영 CMS 공개 전에 프로필·인증 구성을 검토해야 합니다.
- Supabase 서비스 역할 키를 공개 대화나 저장소에 기록하지 말고, 노출이 의심되면 반드시 키를 회전하세요.
