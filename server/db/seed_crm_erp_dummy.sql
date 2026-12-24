-- CRM/ERP 화면·API 확인용 더미데이터 (개발용, 운영 DB에 넣지 마세요). 모두 가상의 값입니다.
-- 테이블마다 5건, ID 는 9001~9005 로 고정합니다. 예외: 단계 마스터 16건, 외부연동 4건(허용 키가 4개).
-- 하나의 트랜잭션으로 실행하세요: psql --single-transaction -v ON_ERROR_STOP=1 -f seed_crm_erp_dummy.sql
-- 같은 데이터가 이미 있으면 중복 키 오류로 중단됩니다.

-- 담당자(FK 용). password_hash 가 올바른 해시가 아니므로 로그인할 수 없습니다.
INSERT INTO admin_user (user_id, email, password_hash, display_name, status) VALUES
(9001, 'dummy.sales@example.com', '!DUMMY_NO_LOGIN', '더미 영업', 'ACTIVE'),
(9002, 'dummy.eng@example.com', '!DUMMY_NO_LOGIN', '더미 설계', 'ACTIVE'),
(9003, 'dummy.prod@example.com', '!DUMMY_NO_LOGIN', '더미 생산', 'ACTIVE'),
(9004, 'dummy.cs@example.com', '!DUMMY_NO_LOGIN', '더미 품질CS', 'ACTIVE'),
(9005, 'dummy.finance@example.com', '!DUMMY_NO_LOGIN', '더미 정산', 'ACTIVE');

-- 단계 마스터: client/src/config/crmErp.js 의 PROJECT_STAGES 와 같습니다.
INSERT INTO erp_project_stage (stage_code, phase, stage_name, module_key, sort_order) VALUES
('01', 'CRM', '고객 문의 및 상담', 'inquiries', 1),
('02', 'CRM', '요구사항 파악 및 미팅', 'inquiries', 2),
('03', 'CRM', '장비 사양/제작성 검토', 'inquiries', 3),
('04', 'CRM', '견적서 작성 및 제출', 'contracts', 4),
('05', 'CRM', '계약 체결 또는 PO 접수', 'contracts', 5),
('06', 'ENG/조달', '프로젝트 등록', 'projects', 6),
('07', 'ENG/조달', 'BOM 작성/필요 부품 확인', 'bom', 7),
('08', 'ENG/조달', '부품 구매/외주 가공 요청', 'purchases', 8),
('09', 'ENG/조달', '부품 입고 및 재고 확인', 'bom', 9),
('10', '제작/검증', '장비 제작 및 조립', 'production-qc', 10),
('11', '제작/검증', '성능 시험 및 품질검사', 'production-qc', 11),
('12', '제작/검증', '고객 검수(FAT)', 'production-qc', 12),
('13', '납품/정산/CS', '장비 납품 및 설치', 'production-qc', 13),
('14', '납품/정산/CS', '정상 작동 확인(SAT)', 'production-qc', 14),
('15', '납품/정산/CS', '대금 수금 및 원가 정산', 'settlements', 15),
('16', '납품/정산/CS', '사후관리 및 유지보수', 'as-tickets', 16);

INSERT INTO crm_customer (customer_id, customer_code, customer_type, company_name, business_no, industry, address, website_url) VALUES
(9001, 'DUMMY-C001', 'CUSTOMER', '(더미) 한빛디스플레이', '000-00-00001', '디스플레이', '경기도 가상시 테스트로 1', 'https://display.example.com'),
(9002, 'DUMMY-C002', 'CUSTOMER', '(더미) 새론반도체', '000-00-00002', '반도체 패키징', '충청남도 가상시 테스트로 2', 'https://semi.example.com'),
(9003, 'DUMMY-C003', 'RESEARCH', '(더미) 미래소재연구소', '000-00-00003', '연구기관', '대전광역시 가상구 테스트로 3', NULL),
(9004, 'DUMMY-C004', 'SUPPLIER', '(더미) 대원진공부품', '000-00-00004', '진공 부품', '인천광역시 가상구 테스트로 4', NULL),
(9005, 'DUMMY-C005', 'OUTSOURCE', '(더미) 정밀가공테크', '000-00-00005', '정밀 가공', '경기도 가상시 테스트로 5', NULL);

INSERT INTO crm_contact (contact_id, customer_id, name, department, job_title, email, phone, is_primary) VALUES
(9001, 9001, '김더미', '공정기술팀', '책임', 'contact1@example.com', '010-0000-0001', TRUE),
(9002, 9002, '이더미', '설비구매팀', '과장', 'contact2@example.com', '010-0000-0002', TRUE),
(9003, 9003, '박더미', '표면처리연구실', '선임연구원', 'contact3@example.com', '010-0000-0003', TRUE),
(9004, 9004, '최더미', '영업부', '부장', 'contact4@example.com', '010-0000-0004', TRUE),
(9005, 9005, '정더미', '가공사업부', '대표', 'contact5@example.com', '010-0000-0005', TRUE);

INSERT INTO inquiry (inquiry_id, inquiry_no, business_area, inquiry_kind, company_name, contact_name, email, phone, message, privacy_consent, status, assigned_user_id, received_at, customer_id, source_channel, subject, stage_code, feasibility_status, desired_due_date, next_action_at) VALUES
(9001, 'DUMMY-INQ-001', '플라즈마', '견적', '(더미) 한빛디스플레이', '김더미', 'contact1@example.com', '010-0000-0001', '폭 1500mm 글라스 인라인 전처리 장비가 필요합니다.', TRUE, 'CONVERTED', 9001, '2026-02-03 10:00', 9001, 'WEBSITE', 'LCD 글라스 전처리 장비', '05', 'POSSIBLE', '2026-08-31', NULL),
(9002, 'DUMMY-INQ-002', '플라즈마', '견적', '(더미) 새론반도체', '이더미', 'contact2@example.com', '010-0000-0002', '와이어 본딩 전 세정 장비 견적을 요청합니다.', TRUE, 'CONVERTED', 9001, '2026-08-10 14:20', 9002, 'EMAIL', '와이어 본딩 전처리 장비', '05', 'POSSIBLE', '2027-02-26', NULL),
(9003, 'DUMMY-INQ-003', '플라즈마', '샘플 테스트', '(더미) 미래소재연구소', '박더미', 'contact3@example.com', '010-0000-0003', '필름 시료의 접촉각 개선 시험이 가능한지 궁금합니다.', TRUE, 'IN_PROGRESS', 9002, '2026-12-08 09:30', 9003, 'PHONE', '필름 표면 활성화 시험', '02', 'PENDING', '2027-04-30', '2026-12-29 14:00'),
(9004, 'DUMMY-INQ-004', '자동화', '견적', '(더미) 새론반도체', '이더미', 'contact2@example.com', '010-0000-0002', '스트립 로더와 언로더를 추가하고 싶습니다.', TRUE, 'QUALIFIED', 9002, '2026-12-01 11:10', 9002, 'MANUAL', '로더/언로더 추가', '03', 'REVIEW', '2027-05-31', '2026-12-28 10:00'),
(9005, 'DUMMY-INQ-005', '플라즈마', '상담', '(더미) 신규문의상사', '한더미', 'contact6@example.com', '010-0000-0006', '플라즈마 장비 도입 상담을 원합니다.', TRUE, 'NEW', NULL, '2026-12-21 16:45', NULL, 'WEBSITE', '장비 도입 상담', '01', 'PENDING', NULL, NULL);

INSERT INTO inquiry_extra (extra_id, inquiry_id, item_name, item_value) VALUES
(9001, 9001, '처리 폭', '1500 mm'),
(9002, 9002, '대상 소재', 'BGA 스트립'),
(9003, 9003, '시료 크기', '100 x 100 mm'),
(9004, 9004, '라인 속도', '3 m/min'),
(9005, 9005, '희망 연락 시간', '오후 2시 이후');

INSERT INTO inquiry_attachment (attachment_id, inquiry_id, original_name, stored_url, file_size, mime_type, uploaded_by) VALUES
(9001, 9001, '글라스_사양.pdf', '/dummy/inquiry/9001.pdf', 204800, 'application/pdf', NULL),
(9002, 9002, '스트립_도면.pdf', '/dummy/inquiry/9002.pdf', 153600, 'application/pdf', NULL),
(9003, 9003, '시료_사진.jpg', '/dummy/inquiry/9003.jpg', 512000, 'image/jpeg', 9002),
(9004, 9004, '라인_배치도.pdf', '/dummy/inquiry/9004.pdf', 307200, 'application/pdf', 9002),
(9005, 9005, '회사소개.pdf', '/dummy/inquiry/9005.pdf', 102400, 'application/pdf', NULL);

INSERT INTO inquiry_history (history_id, inquiry_id, actor_id, action, before_status, after_status, memo, created_at, before_stage_code, after_stage_code) VALUES
(9001, 9001, 9001, 'STATUS_CHANGE', 'QUALIFIED', 'CONVERTED', '계약 전환', '2026-03-05 10:00', '04', '05'),
(9002, 9002, 9001, 'STATUS_CHANGE', 'QUALIFIED', 'CONVERTED', '계약 전환', '2026-09-07 10:00', '04', '05'),
(9003, 9003, 9002, 'STATUS_CHANGE', 'ASSIGNED', 'IN_PROGRESS', '요구사항 미팅 진행', '2026-12-10 15:00', '01', '02'),
(9004, 9004, 9002, 'STATUS_CHANGE', 'IN_PROGRESS', 'QUALIFIED', '제작성 검토 시작', '2026-12-11 09:00', '02', '03'),
(9005, 9005, 9001, 'CREATE', NULL, 'NEW', '홈페이지 문의 접수', '2026-12-21 16:45', NULL, '01');

INSERT INTO crm_meeting (meeting_id, inquiry_id, customer_id, meeting_type, scheduled_at, held_at, owner_user_id, location, content, outcome, next_action_at) VALUES
(9001, 9001, 9001, 'VISIT', '2026-02-10 14:00', '2026-02-10 14:00', 9001, '고객사 회의실', '처리 폭과 라인 속도 확인', '견적 제출하기로 함', NULL),
(9002, 9002, 9002, 'ONLINE', '2026-08-14 10:00', '2026-08-14 10:05', 9001, '화상회의', '본딩 전처리 조건 협의', '샘플 시험 후 견적', NULL),
(9003, 9003, 9003, 'PHONE', '2026-12-10 15:00', '2026-12-10 15:00', 9002, NULL, '시료 종류와 목표 접촉각 확인', '시료 수령 대기', '2026-12-29 14:00'),
(9004, 9004, 9002, 'INTERNAL', '2026-12-11 09:00', '2026-12-11 09:00', 9002, '사내 회의실', '로더 연동 가능 여부 검토', '추가 도면 필요', '2026-12-28 10:00'),
(9005, 9003, 9003, 'VISIT', '2026-12-29 14:00', NULL, 9002, '연구소 실험실', '시험 조건 협의 예정', NULL, NULL);

INSERT INTO crm_quote (quote_id, quote_no, inquiry_id, customer_id, version_no, status, valid_until, amount_excluding_tax, tax_amount, total_amount, issued_at, created_by) VALUES
(9001, 'DUMMY-QT-001', 9001, 9001, 1, 'ACCEPTED', '2026-03-31', 120000000, 12000000, 132000000, '2026-02-20 10:00', 9001),
(9002, 'DUMMY-QT-002', 9002, 9002, 1, 'ACCEPTED', '2026-09-30', 85000000, 8500000, 93500000, '2026-08-28 10:00', 9001),
(9003, 'DUMMY-QT-003', NULL, 9003, 1, 'ACCEPTED', '2026-11-30', 45000000, 4500000, 49500000, '2026-10-20 10:00', 9001),
(9004, 'DUMMY-QT-004', 9004, 9002, 1, 'SENT', '2027-01-15', 28000000, 2800000, 30800000, '2026-12-16 10:00', 9001),
(9005, 'DUMMY-QT-005', 9003, 9003, 1, 'DRAFT', NULL, 3000000, 300000, 3300000, NULL, 9001);

INSERT INTO crm_quote_item (quote_item_id, quote_id, line_no, item_name, specification, quantity, unit, unit_price, line_amount) VALUES
(9001, 9001, 1, '컨베이어형 대기압 플라즈마', '처리 폭 1500 mm', 2, '대', 60000000, 120000000),
(9002, 9002, 1, '진공 플라즈마 세정 장비', 'BGA 스트립용', 1, '대', 85000000, 85000000),
(9003, 9003, 1, '연구용 진공 플라즈마', '시료 100 x 100 mm', 1, '대', 45000000, 45000000),
(9004, 9004, 1, '스트립 로더/언로더', '3 m/min', 1, '식', 28000000, 28000000),
(9005, 9005, 1, '샘플 표면처리 시험', '접촉각 측정 포함', 3, '회', 1000000, 3000000);

INSERT INTO crm_contract (contract_id, contract_no, quote_id, customer_id, contract_type, customer_po_no, signed_at, contract_amount, due_date, status, created_by) VALUES
(9001, 'DUMMY-CT-001', 9001, 9001, 'CONTRACT', NULL, '2026-03-05 10:00', 120000000, '2026-08-31', 'COMPLETED', 9001),
(9002, 'DUMMY-CT-002', 9002, 9002, 'CONTRACT', NULL, '2026-09-07 10:00', 85000000, '2027-02-26', 'ACTIVE', 9001),
(9003, 'DUMMY-CT-003', 9003, 9003, 'CONTRACT', NULL, '2026-11-02 10:00', 45000000, '2027-03-31', 'ACTIVE', 9001),
(9004, 'DUMMY-CT-004', NULL, 9001, 'PO', 'DUMMY-CPO-004', '2026-07-15 10:00', 60000000, '2027-01-15', 'ACTIVE', 9001),
(9005, 'DUMMY-CT-005', NULL, 9002, 'PO', 'DUMMY-CPO-005', '2026-06-22 10:00', 30000000, '2026-12-18', 'ACTIVE', 9001);

INSERT INTO crm_contract_payment_term (payment_term_id, contract_id, sequence_no, milestone, due_date, planned_amount, paid_amount, status, paid_at, note) VALUES
(9001, 9001, 1, '계약금', '2026-03-20', 72000000, 72000000, 'PAID', '2026-03-18 11:00', NULL),
(9002, 9001, 2, '잔금', '2026-09-30', 48000000, 48000000, 'PAID', '2026-09-28 11:00', NULL),
(9003, 9002, 1, '계약금', '2026-09-21', 34000000, 34000000, 'PAID', '2026-09-18 11:00', NULL),
(9004, 9002, 2, '잔금', '2027-03-31', 51000000, 0, 'PLANNED', NULL, 'SAT 완료 후 청구'),
(9005, 9005, 1, '일괄 지급', '2026-12-31', 30000000, 10000000, 'PARTIAL', '2026-12-15 11:00', '잔여 2천만 원');

INSERT INTO erp_project (project_id, project_code, contract_id, customer_id, project_name, equipment_name, production_method, current_stage_code, status, start_date, due_date, completed_at, project_manager_id, notes) VALUES
(9001, 'DUMMY-PJ-001', 9001, 9001, 'LCD 글라스 전처리 라인', '컨베이어형 대기압 플라즈마', 'ETO', '16', 'COMPLETED', '2026-03-09', '2026-08-31', '2026-09-28 11:00', 9002, NULL),
(9002, 'DUMMY-PJ-002', 9002, 9002, '와이어 본딩 전처리 장비', '진공 플라즈마 세정 장비', 'ETO', '10', 'ACTIVE', '2026-09-10', '2027-02-26', NULL, 9002, NULL),
(9003, 'DUMMY-PJ-003', 9003, 9003, '연구용 플라즈마 장비', '연구용 진공 플라즈마', 'MTO', '08', 'ACTIVE', '2026-11-05', '2027-03-31', NULL, 9002, NULL),
(9004, 'DUMMY-PJ-004', 9004, 9001, 'POL 필름 전처리 장비', '대기압 플라즈마 스테이지형', 'ETO', '12', 'ACTIVE', '2026-07-20', '2027-01-15', NULL, 9003, 'FAT 보완 후 재검수'),
(9005, 'DUMMY-PJ-005', 9005, 9002, '제트 플라즈마 납품', '플라즈마 제트', 'MTO', '14', 'ACTIVE', '2026-06-25', '2026-12-18', NULL, 9003, '납기 경과, SAT 대기');

INSERT INTO erp_project_stage_history (stage_history_id, project_id, stage_code, status, owner_user_id, started_at, completed_at, note, created_by) VALUES
(9001, 9001, '16', 'IN_PROGRESS', 9004, '2026-09-28 11:00', NULL, '사후관리 전환', 9004),
(9002, 9002, '10', 'IN_PROGRESS', 9003, '2026-12-01 09:00', NULL, '챔버 조립 중', 9003),
(9003, 9003, '08', 'IN_PROGRESS', 9002, '2026-12-07 09:00', NULL, '진공 펌프 발주', 9002),
(9004, 9004, '12', 'BLOCKED', 9004, '2026-12-17 10:00', NULL, '균일도 보완 필요', 9004),
(9005, 9005, '14', 'IN_PROGRESS', 9004, '2026-12-18 09:00', NULL, 'SAT 일정 협의', 9004);

INSERT INTO erp_inventory_item (item_id, item_code, item_name, category, specification, unit, minimum_stock_qty, status) VALUES
(9001, 'DUMMY-IT-001', 'RF 전원 장치', '전원', '13.56 MHz / 1 kW', 'EA', 1, 'ACTIVE'),
(9002, 'DUMMY-IT-002', '드라이 진공 펌프', '진공', '600 L/min', 'EA', 1, 'ACTIVE'),
(9003, 'DUMMY-IT-003', '가스 유량 제어기(MFC)', '가스', 'Ar / 10 SLM', 'EA', 4, 'ACTIVE'),
(9004, 'DUMMY-IT-004', 'PLC 모듈', '제어', '디지털 입출력 32점', 'EA', 2, 'ACTIVE'),
(9005, 'DUMMY-IT-005', '세라믹 전극판', '소모품', '200 x 50 mm', 'EA', 10, 'ACTIVE');

INSERT INTO erp_inventory_stock (stock_id, item_id, location_code, on_hand_qty, reserved_qty) VALUES
(9001, 9001, 'WH-A01', 2, 1),
(9002, 9002, 'WH-A02', 0, 0),
(9003, 9003, 'WH-B01', 5, 2),
(9004, 9004, 'WH-B02', 4, 0),
(9005, 9005, 'WH-C01', 3, 0);

INSERT INTO erp_project_bom (bom_id, project_id, revision_no, status, created_by, approved_by, approved_at) VALUES
(9001, 9001, 'R1', 'APPROVED', 9002, 9003, '2026-03-25 10:00'),
(9002, 9002, 'R1', 'APPROVED', 9002, 9003, '2026-10-05 10:00'),
(9003, 9003, 'R1', 'APPROVED', 9002, 9003, '2026-12-04 10:00'),
(9004, 9004, 'R1', 'APPROVED', 9002, 9003, '2026-08-10 10:00'),
(9005, 9003, 'R2', 'DRAFT', 9002, NULL, NULL);

INSERT INTO erp_project_bom_item (bom_item_id, bom_id, line_no, item_id, item_name_snapshot, required_qty, allocated_qty, used_qty, unit_cost_estimate, note) VALUES
(9001, 9002, 1, 9003, '가스 유량 제어기(MFC)', 4, 4, 2, 1200000, NULL),
(9002, 9003, 1, 9002, '드라이 진공 펌프', 1, 0, 0, 9500000, '재고 없음, 발주 중'),
(9003, 9002, 2, NULL, '챔버 가공품', 2, 1, 1, 3000000, '외주 가공'),
(9004, 9004, 1, 9004, 'PLC 모듈', 3, 3, 3, 850000, NULL),
(9005, 9002, 3, 9001, 'RF 전원 장치', 1, 1, 0, 7000000, NULL);

INSERT INTO erp_purchase_order (purchase_order_id, po_no, order_type, supplier_customer_id, project_id, status, ordered_at, expected_at, total_amount, created_by, note) VALUES
(9001, 'DUMMY-PO-001', 'PURCHASE', 9004, 9002, 'RECEIVED', '2026-10-12 10:00', '2026-11-13', 4800000, 9003, NULL),
(9002, 'DUMMY-PO-002', 'PURCHASE', 9004, 9003, 'ORDERED', '2026-12-08 10:00', '2027-01-22', 9500000, 9003, NULL),
(9003, 'DUMMY-PO-003', 'OUTSOURCE', 9005, 9002, 'PARTIAL', '2026-10-20 10:00', '2026-12-11', 6000000, 9003, '1개 납기 지연'),
(9004, 'DUMMY-PO-004', 'PURCHASE', 9004, 9004, 'RECEIVED', '2026-08-17 10:00', '2026-09-18', 2550000, 9003, NULL),
(9005, 'DUMMY-PO-005', 'PURCHASE', 9004, NULL, 'DRAFT', NULL, NULL, 1800000, 9003, '공용 재고 보충');

INSERT INTO erp_purchase_order_item (purchase_item_id, purchase_order_id, bom_item_id, item_id, item_name_snapshot, specification, order_qty, unit, unit_price, line_total) VALUES
(9001, 9001, 9001, 9003, '가스 유량 제어기(MFC)', 'Ar / 10 SLM', 4, 'EA', 1200000, 4800000),
(9002, 9002, 9002, 9002, '드라이 진공 펌프', '600 L/min', 1, 'EA', 9500000, 9500000),
(9003, 9003, 9003, NULL, '챔버 가공품', 'AL6061', 2, 'EA', 3000000, 6000000),
(9004, 9004, 9004, 9004, 'PLC 모듈', '디지털 입출력 32점', 3, 'EA', 850000, 2550000),
(9005, 9005, NULL, 9005, '세라믹 전극판', '200 x 50 mm', 10, 'EA', 180000, 1800000);

INSERT INTO erp_goods_receipt (receipt_id, receipt_no, purchase_order_id, received_at, received_by, status, note) VALUES
(9001, 'DUMMY-GR-001', 9001, '2026-11-06 14:00', 9003, 'PARTIAL', '1차 입고'),
(9002, 'DUMMY-GR-002', 9001, '2026-11-13 14:00', 9003, 'ACCEPTED', '2차 입고'),
(9003, 'DUMMY-GR-003', 9003, '2026-12-04 14:00', 9003, 'PARTIAL', '2개 중 1개 입고'),
(9004, 'DUMMY-GR-004', 9004, '2026-09-11 14:00', 9003, 'PARTIAL', '1개 불량 반품'),
(9005, 'DUMMY-GR-005', 9004, '2026-09-18 14:00', 9003, 'ACCEPTED', '잔량 입고');

INSERT INTO erp_goods_receipt_item (receipt_item_id, receipt_id, purchase_item_id, received_qty, accepted_qty, rejected_qty, note) VALUES
(9001, 9001, 9001, 2, 2, 0, NULL),
(9002, 9002, 9001, 2, 2, 0, NULL),
(9003, 9003, 9003, 1, 1, 0, NULL),
(9004, 9004, 9004, 2, 1, 1, '단자 파손'),
(9005, 9005, 9004, 2, 2, 0, '교체품 포함');

INSERT INTO erp_stock_transaction (transaction_id, item_id, project_id, transaction_type, quantity, source_type, source_id, transaction_at, actor_id, note) VALUES
(9001, 9003, 9002, 'RECEIPT', 2, 'GOODS_RECEIPT', 9001, '2026-11-06 14:00', 9003, NULL),
(9002, 9003, 9002, 'RECEIPT', 2, 'GOODS_RECEIPT', 9002, '2026-11-13 14:00', 9003, NULL),
(9003, 9003, 9002, 'ISSUE', 2, 'BOM_ITEM', 9001, '2026-12-01 09:00', 9003, '조립 투입'),
(9004, 9004, 9004, 'RECEIPT', 3, 'PURCHASE_ORDER', 9004, '2026-09-18 14:00', 9003, '분할 입고 합계'),
(9005, 9004, 9004, 'ISSUE', 3, 'BOM_ITEM', 9004, '2026-10-05 09:00', 9003, '조립 투입');

INSERT INTO erp_production_record (production_record_id, project_id, stage_code, task_name, assignee_id, status, started_at, completed_at, result_note) VALUES
(9001, 9001, '11', '성능 시험', 9004, 'COMPLETED', '2026-08-03 09:00', '2026-08-07 17:00', '기준 충족'),
(9002, 9002, '10', '챔버 조립', 9003, 'IN_PROGRESS', '2026-12-01 09:00', NULL, NULL),
(9003, 9002, '10', '전장 배선', 9003, 'READY', NULL, NULL, NULL),
(9004, 9004, '12', '고객 검수 대응', 9004, 'BLOCKED', '2026-12-17 10:00', NULL, '균일도 보완 필요'),
(9005, 9005, '13', '현장 설치', 9003, 'COMPLETED', '2026-12-16 09:00', '2026-12-17 17:00', '설치 완료');

INSERT INTO erp_equipment (equipment_id, project_id, serial_no, equipment_name, model_name, installed_at, warranty_start, warranty_end, status) VALUES
(9001, 9001, 'DUMMY-SN-001', '컨베이어형 대기압 플라즈마 1호기', 'DUMMY-AP1500', '2026-08-25 15:00', '2026-08-28', '2027-08-27', 'ACTIVE'),
(9002, 9001, 'DUMMY-SN-002', '컨베이어형 대기압 플라즈마 2호기', 'DUMMY-AP1500', '2026-08-26 15:00', '2026-08-28', '2027-08-27', 'ACTIVE'),
(9003, 9005, 'DUMMY-SN-003', '플라즈마 제트', 'DUMMY-JET', '2026-12-17 17:00', NULL, NULL, 'ACTIVE'),
(9004, 9004, 'DUMMY-SN-004', '대기압 플라즈마 스테이지형', 'DUMMY-STAGE', NULL, NULL, NULL, 'INACTIVE'),
(9005, 9002, 'DUMMY-SN-005', '진공 플라즈마 세정 장비', 'DUMMY-VAC', NULL, NULL, NULL, 'INACTIVE');

INSERT INTO erp_delivery (delivery_id, project_id, equipment_id, delivery_date, install_date, sat_at, delivery_address, confirmed_by, status, note) VALUES
(9001, 9001, 9001, '2026-08-24', '2026-08-25', '2026-08-28 14:00', '경기도 가상시 테스트로 1', '김더미', 'SAT_DONE', NULL),
(9002, 9001, 9002, '2026-08-24', '2026-08-26', '2026-08-28 16:00', '경기도 가상시 테스트로 1', '김더미', 'SAT_DONE', NULL),
(9003, 9005, 9003, '2026-12-16', '2026-12-17', NULL, '충청남도 가상시 테스트로 2', NULL, 'INSTALLED', 'SAT 대기'),
(9004, 9004, 9004, '2027-01-13', NULL, NULL, '경기도 가상시 테스트로 1', NULL, 'PLANNED', NULL),
(9005, 9002, 9005, '2027-02-24', NULL, NULL, '충청남도 가상시 테스트로 2', NULL, 'PLANNED', NULL);

-- 파일 경로는 가짜라서 실제 다운로드는 되지 않습니다.
INSERT INTO media_asset (asset_id, owner_type, owner_id, file_name, file_url, mime_type) VALUES
(9001, 'CRM_ERP_DOCUMENT', 9001, '더미_견적서.pdf', '/dummy/doc/9001.pdf', 'application/pdf'),
(9002, 'CRM_ERP_DOCUMENT', 9002, '더미_계약서.pdf', '/dummy/doc/9002.pdf', 'application/pdf'),
(9003, 'CRM_ERP_DOCUMENT', 9003, '더미_고객발주서.pdf', '/dummy/doc/9003.pdf', 'application/pdf'),
(9004, 'CRM_ERP_DOCUMENT', 9004, '더미_시험성적서.pdf', '/dummy/doc/9004.pdf', 'application/pdf'),
(9005, 'CRM_ERP_DOCUMENT', 9005, '더미_FAT_확인서.pdf', '/dummy/doc/9005.pdf', 'application/pdf');

INSERT INTO crm_erp_document (document_id, document_type, project_id, inquiry_id, contract_id, asset_id, version_no, uploaded_by, uploaded_at, note) VALUES
(9001, 'QUOTE', 9001, 9001, 9001, 9001, 'v1', 9001, '2026-02-20 10:00', NULL),
(9002, 'CONTRACT', 9002, 9002, 9002, 9002, 'v1', 9001, '2026-09-07 10:00', NULL),
(9003, 'PO', 9004, NULL, 9004, 9003, 'v1', 9001, '2026-07-15 10:00', NULL),
(9004, 'TEST_REPORT', 9001, NULL, NULL, 9004, 'v1', 9004, '2026-08-07 17:00', NULL),
(9005, 'FAT', 9004, NULL, NULL, 9005, 'v1', 9004, '2026-12-17 16:00', '보완 필요');

INSERT INTO erp_quality_inspection (inspection_id, project_id, production_record_id, inspection_type, criteria, result, measured_result, inspected_by, inspected_at, corrective_action, report_asset_id) VALUES
(9001, 9001, 9001, 'INTERNAL', '접촉각 20도 이하', 'PASS', '14도', 9004, '2026-08-07 16:00', NULL, 9004),
(9002, 9001, NULL, 'FAT', '연속 운전 8시간', 'PASS', '이상 없음', 9004, '2026-08-14 17:00', NULL, NULL),
(9003, 9001, NULL, 'SAT', '현장 연속 운전 4시간', 'PASS', '이상 없음', 9004, '2026-08-28 16:00', NULL, NULL),
(9004, 9004, 9004, 'FAT', '처리 균일도 ±5% 이내', 'FAIL', '±8%', 9004, '2026-12-17 15:00', '전극 간격 재조정 후 재검수', 9005),
(9005, 9005, NULL, 'INTERNAL', '접촉각 30도 이하', 'PASS', '22도', 9004, '2026-12-10 16:00', NULL, NULL);

INSERT INTO erp_project_settlement (settlement_id, project_id, contract_id, payment_term_id, settlement_type, category, planned_amount, actual_amount, transaction_date, counterparty_id, invoice_no, status, created_by, note) VALUES
(9001, 9001, 9001, 9002, 'RECEIPT', '잔금', 48000000, 48000000, '2026-09-28', 9001, 'DUMMY-INV-001', 'SETTLED', 9005, NULL),
(9002, 9002, 9002, 9003, 'RECEIPT', '계약금', 34000000, 34000000, '2026-09-18', 9002, 'DUMMY-INV-002', 'SETTLED', 9005, NULL),
(9003, 9005, 9005, 9005, 'RECEIPT', '일괄 지급', 30000000, 10000000, '2026-12-15', 9002, 'DUMMY-INV-003', 'PARTIAL', 9005, '미수 2천만 원'),
(9004, 9002, NULL, NULL, 'MATERIAL', 'MFC 구매', 4800000, 4800000, '2026-11-30', 9004, 'DUMMY-INV-004', 'SETTLED', 9005, NULL),
(9005, 9002, NULL, NULL, 'OUTSOURCE', '챔버 가공', 6000000, 3000000, '2026-12-11', 9005, 'DUMMY-INV-005', 'PARTIAL', 9005, '1개분 지급');

INSERT INTO crm_as_ticket (ticket_id, ticket_no, customer_id, equipment_id, contact_id, source_channel, issue_type, symptom, priority, status, assigned_user_id, warranty_covered, received_at, closed_at) VALUES
(9001, 'DUMMY-AS-001', 9001, 9001, 9001, 'PHONE', 'FAILURE', '플라즈마 점화가 간헐적으로 실패함', 'HIGH', 'CLOSED', 9004, TRUE, '2026-10-06 09:30', '2026-10-08 17:00'),
(9002, 'DUMMY-AS-002', 9001, 9002, 9001, 'EMAIL', 'PARTS', '세라믹 전극판 교체 요청', 'NORMAL', 'WAITING', 9004, FALSE, '2026-12-09 11:00', NULL),
(9003, 'DUMMY-AS-003', 9001, 9001, 9001, 'WEBSITE', 'MAINTENANCE', '정기 점검 요청', 'LOW', 'ASSIGNED', 9004, TRUE, '2026-12-16 13:00', NULL),
(9004, 'DUMMY-AS-004', 9002, 9003, 9002, 'PHONE', 'FAILURE', '가스 압력 경보 발생', 'URGENT', 'IN_PROGRESS', 9004, TRUE, '2026-12-21 08:40', NULL),
(9005, 'DUMMY-AS-005', 9001, 9002, 9001, 'MANUAL', 'OTHER', '운전 교육 추가 요청', 'NORMAL', 'NEW', NULL, NULL, '2026-12-22 09:00', NULL);

INSERT INTO crm_as_ticket_history (ticket_history_id, ticket_id, actor_id, action, before_status, after_status, memo, created_at) VALUES
(9001, 9001, 9004, 'STATUS_CHANGE', 'DONE', 'CLOSED', '점화 케이블 교체 후 정상 확인', '2026-10-08 17:00'),
(9002, 9002, 9004, 'STATUS_CHANGE', 'IN_PROGRESS', 'WAITING', '부품 재고 확보 대기', '2026-12-10 10:00'),
(9003, 9003, 9004, 'STATUS_CHANGE', 'NEW', 'ASSIGNED', '담당자 배정', '2026-12-16 15:00'),
(9004, 9004, 9004, 'STATUS_CHANGE', 'ASSIGNED', 'IN_PROGRESS', '원격 점검 시작', '2026-12-21 09:10'),
(9005, 9005, 9001, 'CREATE', NULL, 'NEW', '접수', '2026-12-22 09:00');

INSERT INTO crm_erp_integration (integration_id, integration_key, provider_name, rollout_phase, status, updated_by) VALUES
(9001, 'WEBSITE_REQUEST', '홈페이지 견적/상담', '1단계', 'READY', 9001),
(9002, 'BANK', '(더미) 은행', '3단계', 'PLANNED', 9005),
(9003, 'HOMETAX', '홈택스', '3단계', 'PLANNED', 9005),
(9004, 'CTI', '(더미) 전화 연동', '3단계', 'PLANNED', 9001);

-- Explicit IDs above must advance their identity sequences so subsequent API inserts do not collide.
DO $$
DECLARE
  target RECORD;
  sequence_name TEXT;
  max_id BIGINT;
BEGIN
  FOR target IN
    SELECT * FROM (VALUES
      ('admin_user', 'user_id'),
      ('crm_customer', 'customer_id'),
      ('crm_contact', 'contact_id'),
      ('inquiry', 'inquiry_id'),
      ('inquiry_extra', 'extra_id'),
      ('inquiry_attachment', 'attachment_id'),
      ('inquiry_history', 'history_id'),
      ('crm_meeting', 'meeting_id'),
      ('crm_quote', 'quote_id'),
      ('crm_quote_item', 'quote_item_id'),
      ('crm_contract', 'contract_id'),
      ('crm_contract_payment_term', 'payment_term_id'),
      ('erp_project', 'project_id'),
      ('erp_project_stage_history', 'stage_history_id'),
      ('erp_inventory_item', 'item_id'),
      ('erp_inventory_stock', 'stock_id'),
      ('erp_project_bom', 'bom_id'),
      ('erp_project_bom_item', 'bom_item_id'),
      ('erp_purchase_order', 'purchase_order_id'),
      ('erp_purchase_order_item', 'purchase_item_id'),
      ('erp_goods_receipt', 'receipt_id'),
      ('erp_goods_receipt_item', 'receipt_item_id'),
      ('erp_stock_transaction', 'transaction_id'),
      ('erp_production_record', 'production_record_id'),
      ('erp_equipment', 'equipment_id'),
      ('erp_delivery', 'delivery_id'),
      ('media_asset', 'asset_id'),
      ('crm_erp_document', 'document_id'),
      ('erp_quality_inspection', 'inspection_id'),
      ('erp_project_settlement', 'settlement_id'),
      ('crm_as_ticket', 'ticket_id'),
      ('crm_as_ticket_history', 'ticket_history_id'),
      ('crm_erp_integration', 'integration_id')
    ) AS identities(table_name, column_name)
  LOOP
    sequence_name := pg_get_serial_sequence(
      format('%I.%I', current_schema(), target.table_name),
      target.column_name
    );
    EXECUTE format(
      'SELECT MAX(%I) FROM %I.%I',
      target.column_name,
      current_schema(),
      target.table_name
    ) INTO max_id;
    IF sequence_name IS NOT NULL AND max_id IS NOT NULL THEN
      PERFORM setval(sequence_name, max_id, TRUE);
    END IF;
  END LOOP;
END $$;
