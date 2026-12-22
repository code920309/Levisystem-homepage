-- 관리자(CMS) 확인용 더미데이터 (개발용, 운영 DB에 넣지 마세요). seed_crm_erp_dummy.sql 을 먼저 실행해야 합니다.
-- 제품·사례·기술·뉴스에는 이미 실제 글이 5건 이상 있어 더미를 넣지 않습니다(공개 사이트에 그대로 보이기 때문).
-- 하나의 트랜잭션으로 실행하세요: psql --single-transaction -v ON_ERROR_STOP=1 -f seed_admin_dummy.sql

INSERT INTO admin_role (role_id, role_name, role_scope) VALUES
(9001, '(더미) 총괄 관리자', 'BOTH'),
(9002, '(더미) 콘텐츠 관리자', 'CMS'),
(9003, '(더미) 영업 담당', 'CRM_ERP'),
(9004, '(더미) 생산 담당', 'CRM_ERP'),
(9005, '(더미) 정산 담당', 'CRM_ERP');

INSERT INTO admin_role_permission (role_id, menu_key, can_view, can_edit, can_create, can_delete, can_export) VALUES
(9001, 'system', TRUE, TRUE, TRUE, TRUE, TRUE),
(9002, 'products', TRUE, TRUE, TRUE, FALSE, FALSE),
(9003, 'customers', TRUE, TRUE, TRUE, FALSE, TRUE),
(9004, 'production-qc', TRUE, TRUE, TRUE, FALSE, FALSE),
(9005, 'settlements', TRUE, TRUE, TRUE, FALSE, TRUE);

INSERT INTO admin_user_role (user_id, role_id) VALUES
(9001, 9003), (9002, 9001), (9003, 9004), (9004, 9002), (9005, 9005);

-- 모두 이미 로그아웃된 세션이라 로그인 기능이 생겨도 쓸 수 없습니다.
INSERT INTO admin_session (session_id, user_id, expires_at, last_seen_at, logged_out_at, workspace_key, ip_address, user_agent) VALUES
('DUMMY-SESSION-9001', 9001, '2026-12-01 18:00', '2026-12-01 11:20', '2026-12-01 11:30', 'CRM_ERP', '192.0.2.1', 'Dummy Browser'),
('DUMMY-SESSION-9002', 9002, '2026-12-02 18:00', '2026-12-02 15:10', '2026-12-02 15:20', 'CRM_ERP', '192.0.2.2', 'Dummy Browser'),
('DUMMY-SESSION-9003', 9003, '2026-12-03 18:00', '2026-12-03 16:40', '2026-12-03 17:00', 'CRM_ERP', '192.0.2.3', 'Dummy Browser'),
('DUMMY-SESSION-9004', 9004, '2026-12-04 18:00', '2026-12-04 10:05', '2026-12-04 10:10', 'CMS', '192.0.2.4', 'Dummy Browser'),
('DUMMY-SESSION-9005', 9005, '2026-12-05 18:00', '2026-12-05 13:00', '2026-12-05 13:30', 'CRM_ERP', '192.0.2.5', 'Dummy Browser');

-- 공개 사이트가 읽는 setting_key = 'company' 는 건드리지 않습니다.
INSERT INTO site_setting (setting_id, setting_key, setting_value, updated_by, workspace_key) VALUES
(9001, 'dummy.cms.page_size', '20', 9004, 'CMS'),
(9002, 'dummy.cms.notice', '더미 안내 문구', 9004, 'CMS'),
(9003, 'dummy.crm.project_code_format', 'DUMMY-PJ-000', 9002, 'CRM_ERP'),
(9004, 'dummy.crm.low_stock_alert', 'true', 9003, 'CRM_ERP'),
(9005, 'dummy.global.timezone', 'Asia/Seoul', 9002, 'GLOBAL');

INSERT INTO activity_log (log_id, actor_id, action, target_type, target_id, detail, ip_address, created_at, workspace_key) VALUES
(9001, 9004, 'LOGIN', 'admin_user', 9004, '(더미) 로그인', '192.0.2.4', '2026-12-04 10:00', 'CMS'),
(9002, 9004, 'UPDATE', 'site_setting', 9002, '(더미) 안내 문구 수정', '192.0.2.4', '2026-12-04 10:05', 'CMS'),
(9003, 9001, 'CREATE', 'crm_quote', 9004, '(더미) 견적 발송', '192.0.2.1', '2026-12-16 10:00', 'CRM_ERP'),
(9004, 9004, 'STATUS_CHANGE', 'erp_project', 9004, '(더미) FAT 보류', '192.0.2.4', '2026-12-17 16:00', 'CRM_ERP'),
(9005, 9004, 'STATUS_CHANGE', 'crm_as_ticket', 9004, '(더미) A/S 처리 시작', '192.0.2.4', '2026-12-21 09:10', 'CRM_ERP');
