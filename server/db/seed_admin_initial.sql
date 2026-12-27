-- 첫 관리자 계정 (levi@levisystem.com)
--
-- 임시 비밀번호: 1234
--   - 이 파일에 비밀번호가 적혀 있어 누구나 알 수 있습니다. 로그인한 뒤 바로 "비밀번호 변경"(/admin-password)에서 바꾸세요.
--     바꾼 비밀번호는 8자 이상이어야 합니다(관리자 화면의 비밀번호 규칙과 같음). 1234 는 이 SQL 로만 넣을 수 있습니다.
--   - 운영 DB 에 넣을 때는 아래 password_hash 를 운영용 비밀번호의 BCrypt 해시로 바꾼 뒤 실행하는 것을 권합니다.
--
-- 역할: "최고 관리자"(BOTH, 모든 메뉴 "*" 의 모든 권한) → CMS 와 CRM/ERP 를 모두 씁니다.
--
-- 여러 번 실행해도 됩니다. 이미 있으면 계정·역할을 새로 만들지 않고, 비밀번호도 덮어쓰지 않습니다
-- (실수로 다시 실행해서 바꾼 비밀번호가 1234 로 돌아가지 않게).
-- 실행: psql -U postgres -d levisystem --single-transaction -v ON_ERROR_STOP=1 -f seed_admin_initial.sql

-- 1) 역할
INSERT INTO admin_role (role_name, role_scope)
VALUES ('최고 관리자', 'BOTH')
ON CONFLICT (role_name) DO NOTHING;

-- 2) 역할의 메뉴 권한: "*" = 역할 범위 안의 모든 메뉴
INSERT INTO admin_role_permission (role_id, menu_key, can_view, can_edit, can_create, can_delete, can_export)
SELECT role_id, '*', TRUE, TRUE, TRUE, TRUE, TRUE
  FROM admin_role WHERE role_name = '최고 관리자'
ON CONFLICT (role_id, menu_key) DO NOTHING;

-- 3) 계정. 해시 = BCrypt("1234"), cost 10
INSERT INTO admin_user (email, password_hash, display_name, status)
VALUES ('levi@levisystem.com', '$2a$10$zvBhjhHuJH4bNnl1IztZVe5mXgh5Mm224SLsKC.6c1T7X0uwJItEi', '리바이시스템 관리자', 'ACTIVE')
ON CONFLICT (email) DO NOTHING;

-- 4) 계정 ↔ 역할 연결
INSERT INTO admin_user_role (user_id, role_id)
SELECT u.user_id, r.role_id
  FROM admin_user u, admin_role r
 WHERE u.email = 'levi@levisystem.com' AND r.role_name = '최고 관리자'
ON CONFLICT (user_id, role_id) DO NOTHING;

-- 되돌리기 (이 계정이 남긴 세션·활동 기록까지 지움. 이 계정이 콘텐츠를 만들었다면 created_by 참조 때문에 지워지지 않을 수 있음)
-- DELETE FROM activity_log WHERE actor_id = (SELECT user_id FROM admin_user WHERE email = 'levi@levisystem.com');
-- DELETE FROM admin_session WHERE user_id = (SELECT user_id FROM admin_user WHERE email = 'levi@levisystem.com');
-- DELETE FROM admin_user_role WHERE user_id = (SELECT user_id FROM admin_user WHERE email = 'levi@levisystem.com');
-- DELETE FROM admin_user WHERE email = 'levi@levisystem.com';
