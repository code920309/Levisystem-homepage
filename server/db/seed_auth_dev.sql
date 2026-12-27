-- 관리자 로그인·권한 확인용 개발 계정 (개발용, 운영 DB에 절대 넣지 마세요).
-- 비밀번호가 이 파일에 적혀 있어 누구나 알 수 있습니다. 로컬 DB 에서만 씁니다.
-- 다른 시드와 따로 실행할 수 있습니다(ID 9101~ 를 써서 seed_*_dummy.sql 의 9001~9005 와 겹치지 않음).
-- 실행: psql --single-transaction -v ON_ERROR_STOP=1 -f seed_auth_dev.sql
-- 지우기: 파일 끝의 "되돌리기" 주석 참고
--
-- 모든 계정의 비밀번호: LeviDev!2026
--
-- | 이메일                    | 역할                         | 확인할 것                                   |
-- |---------------------------|------------------------------|---------------------------------------------|
-- | dev.admin@example.com     | 총괄(BOTH, 모든 메뉴 "*")     | CMS·CRM/ERP 모두 사용                        |
-- | dev.editor@example.com    | CMS 제품 편집(삭제 없음)·뉴스 조회 | 제품 삭제 403, 사례·기술 403, CRM/ERP 접근 불가 |
-- | dev.sales@example.com     | CRM/ERP 대시보드·거래처 조회   | 견적·계약 403, CMS 접근 불가                   |
-- | dev.locked@example.com    | 총괄 역할이지만 계정 LOCKED    | 비밀번호가 맞아도 로그인 불가(401)             |

INSERT INTO admin_user (user_id, email, password_hash, display_name, status) VALUES
(9101, 'dev.admin@example.com', '$2a$10$2Ty8bhrK8VhLI4ylN/HDlOWpyYOS31YtK86ZM7EmI.4GvTMOiNhfq', '(개발) 총괄 관리자', 'ACTIVE'),
(9102, 'dev.editor@example.com', '$2a$10$2Ty8bhrK8VhLI4ylN/HDlOWpyYOS31YtK86ZM7EmI.4GvTMOiNhfq', '(개발) 콘텐츠 편집자', 'ACTIVE'),
(9103, 'dev.sales@example.com', '$2a$10$2Ty8bhrK8VhLI4ylN/HDlOWpyYOS31YtK86ZM7EmI.4GvTMOiNhfq', '(개발) 영업 담당', 'ACTIVE'),
(9104, 'dev.locked@example.com', '$2a$10$2Ty8bhrK8VhLI4ylN/HDlOWpyYOS31YtK86ZM7EmI.4GvTMOiNhfq', '(개발) 잠긴 계정', 'LOCKED');

INSERT INTO admin_role (role_id, role_name, role_scope) VALUES
(9101, '(개발) 총괄 관리자', 'BOTH'),
(9102, '(개발) 콘텐츠 편집자', 'CMS'),
(9103, '(개발) 영업 조회', 'CRM_ERP');

-- menu_key "*" = 역할 범위 안의 모든 메뉴
INSERT INTO admin_role_permission (role_id, menu_key, can_view, can_edit, can_create, can_delete, can_export) VALUES
(9101, '*', TRUE, TRUE, TRUE, TRUE, TRUE),
(9102, 'products', TRUE, TRUE, TRUE, FALSE, FALSE),
(9102, 'news', TRUE, FALSE, FALSE, FALSE, FALSE),
(9103, 'dashboard', TRUE, FALSE, FALSE, FALSE, FALSE),
(9103, 'customers', TRUE, FALSE, FALSE, FALSE, FALSE);

INSERT INTO admin_user_role (user_id, role_id) VALUES
(9101, 9101), (9102, 9102), (9103, 9103), (9104, 9101);

-- 되돌리기 (이 계정들이 남긴 세션·로그인 기록까지 지움)
-- DELETE FROM activity_log WHERE actor_id BETWEEN 9101 AND 9104;
-- DELETE FROM admin_session WHERE user_id BETWEEN 9101 AND 9104;
-- DELETE FROM admin_user_role WHERE user_id BETWEEN 9101 AND 9104;
-- DELETE FROM admin_role_permission WHERE role_id BETWEEN 9101 AND 9103;
-- DELETE FROM admin_role WHERE role_id BETWEEN 9101 AND 9103;
-- DELETE FROM admin_user WHERE user_id BETWEEN 9101 AND 9104;
