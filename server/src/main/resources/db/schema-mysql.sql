-- Generated from the revised Levisystem table-definition workbook.
-- MySQL 8.0.16+; CHECK constraints are enforced from this version.
-- CRM/ERP tables are design proposals; the application API/database is not connected yet.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_customer` (
  `customer_id` BIGINT AUTO_INCREMENT NOT NULL,
  `customer_code` VARCHAR(30) NOT NULL,
  `customer_type` VARCHAR(20) NOT NULL,
  `company_name` VARCHAR(150) NOT NULL,
  `business_no` VARCHAR(20),
  `industry` VARCHAR(100),
  `address` VARCHAR(255),
  `website_url` VARCHAR(255),
  `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (`customer_code`),
  CONSTRAINT `ck_crm_customer_customer_type` CHECK (`customer_type` IN ('CUSTOMER', 'SUPPLIER', 'OUTSOURCE', 'RESEARCH')),
  UNIQUE (`business_no`),
  CONSTRAINT `ck_crm_customer_status` CHECK (`status` IN ('ACTIVE', 'INACTIVE')),
  PRIMARY KEY (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_project_stage` (
  `stage_code` CHAR(2) NOT NULL,
  `phase` VARCHAR(30) NOT NULL,
  `stage_name` VARCHAR(100) NOT NULL,
  `module_key` VARCHAR(50) NOT NULL,
  `sort_order` SMALLINT NOT NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (`sort_order`),
  PRIMARY KEY (`stage_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_inventory_item` (
  `item_id` BIGINT AUTO_INCREMENT NOT NULL,
  `item_code` VARCHAR(50) NOT NULL,
  `item_name` VARCHAR(200) NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `specification` TEXT,
  `unit` VARCHAR(20) NOT NULL,
  `minimum_stock_qty` DECIMAL(12,3) NOT NULL DEFAULT 0,
  `status` VARCHAR(20) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (`item_code`),
  CONSTRAINT `ck_erp_inventory_item_minimum_stock_qty` CHECK (`minimum_stock_qty` >= 0),
  CONSTRAINT `ck_erp_inventory_item_status` CHECK (`status` IN ('ACTIVE', 'INACTIVE')),
  PRIMARY KEY (`item_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `admin_user` (
  `user_id` BIGINT AUTO_INCREMENT NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `display_name` VARCHAR(50) NOT NULL,
  `status` VARCHAR(20) NOT NULL,
  `last_login_at` DATETIME,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (`email`),
  CONSTRAINT `ck_admin_user_status` CHECK (`status` IN ('ACTIVE', 'INACTIVE', 'LOCKED')),
  PRIMARY KEY (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `admin_role` (
  `role_id` INT AUTO_INCREMENT NOT NULL,
  `role_name` VARCHAR(50) NOT NULL,
  `role_scope` VARCHAR(20) NOT NULL,
  UNIQUE (`role_name`),
  CONSTRAINT `ck_admin_role_role_scope` CHECK (`role_scope` IN ('CMS', 'CRM_ERP', 'BOTH')),
  PRIMARY KEY (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `media_asset` (
  `asset_id` BIGINT AUTO_INCREMENT NOT NULL,
  `owner_type` VARCHAR(50) NOT NULL,
  `owner_id` BIGINT NOT NULL,
  `file_name` VARCHAR(255) NOT NULL,
  `file_url` VARCHAR(255) NOT NULL,
  `mime_type` VARCHAR(100) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  CONSTRAINT `ck_media_asset_owner_type` CHECK (`owner_type` IN ('PRODUCT', 'PROJECT', 'TECH', 'NEWS', 'CRM_ERP_DOCUMENT', 'DESIGN', 'QUALITY_REPORT')),
  PRIMARY KEY (`asset_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `product` (
  `product_id` BIGINT AUTO_INCREMENT NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `summary` VARCHAR(500) NOT NULL,
  `lead` TEXT,
  `body` LONGTEXT NOT NULL,
  `thumbnail_url` VARCHAR(255),
  `status` VARCHAR(20) NOT NULL,
  `published_at` DATETIME,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `slug` VARCHAR(150) NOT NULL,
  `badge` VARCHAR(50),
  `facets_json` TEXT,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_by` BIGINT,
  `updated_by` BIGINT,
  CONSTRAINT `ck_product_status` CHECK (`status` IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  UNIQUE (`slug`),
  FOREIGN KEY (`created_by`) REFERENCES `admin_user` (`user_id`),
  FOREIGN KEY (`updated_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `project_case` (
  `case_id` BIGINT AUTO_INCREMENT NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `badge` VARCHAR(50),
  `result` VARCHAR(200),
  `lead` TEXT,
  `body` LONGTEXT NOT NULL,
  `thumbnail_url` VARCHAR(255),
  `is_featured` BOOLEAN NOT NULL DEFAULT FALSE,
  `status` VARCHAR(20) NOT NULL,
  `slug` VARCHAR(150) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_by` BIGINT,
  `updated_by` BIGINT,
  CONSTRAINT `ck_project_case_status` CHECK (`status` IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  UNIQUE (`slug`),
  FOREIGN KEY (`created_by`) REFERENCES `admin_user` (`user_id`),
  FOREIGN KEY (`updated_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`case_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `technology_post` (
  `tech_id` BIGINT AUTO_INCREMENT NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `summary` VARCHAR(500) NOT NULL,
  `body` LONGTEXT NOT NULL,
  `status` VARCHAR(20) NOT NULL,
  `slug` VARCHAR(150) NOT NULL,
  `lead` TEXT,
  `thumbnail_url` VARCHAR(255),
  `read_time` VARCHAR(20),
  `published_at` DATETIME,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_by` BIGINT,
  `updated_by` BIGINT,
  CONSTRAINT `ck_technology_post_status` CHECK (`status` IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  UNIQUE (`slug`),
  FOREIGN KEY (`created_by`) REFERENCES `admin_user` (`user_id`),
  FOREIGN KEY (`updated_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`tech_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `news_post` (
  `post_id` BIGINT AUTO_INCREMENT NOT NULL,
  `tag` VARCHAR(20) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `summary` VARCHAR(500) NOT NULL,
  `body` LONGTEXT NOT NULL,
  `read_time` VARCHAR(20),
  `slug` VARCHAR(150) NOT NULL,
  `lead` TEXT,
  `thumbnail_url` VARCHAR(255),
  `status` VARCHAR(20) NOT NULL,
  `published_at` DATETIME,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_by` BIGINT,
  `updated_by` BIGINT,
  UNIQUE (`slug`),
  CONSTRAINT `ck_news_post_status` CHECK (`status` IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  FOREIGN KEY (`created_by`) REFERENCES `admin_user` (`user_id`),
  FOREIGN KEY (`updated_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`post_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `inquiry` (
  `inquiry_id` BIGINT AUTO_INCREMENT NOT NULL,
  `inquiry_no` VARCHAR(30) NOT NULL,
  `business_area` VARCHAR(50) NOT NULL,
  `inquiry_kind` VARCHAR(50) NOT NULL,
  `company_name` VARCHAR(100) NOT NULL,
  `contact_name` VARCHAR(50) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `message` TEXT NOT NULL,
  `privacy_consent` BOOLEAN NOT NULL DEFAULT FALSE,
  `status` VARCHAR(20) NOT NULL,
  `assigned_user_id` BIGINT,
  `received_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `customer_id` BIGINT,
  `source_channel` VARCHAR(20) NOT NULL,
  `subject` VARCHAR(200),
  `stage_code` CHAR(2),
  `feasibility_status` VARCHAR(20),
  `desired_due_date` DATE,
  `next_action_at` DATETIME,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (`inquiry_no`),
  CONSTRAINT `ck_inquiry_status` CHECK (`status` IN ('NEW', 'ASSIGNED', 'IN_PROGRESS', 'QUALIFIED', 'CONVERTED', 'LOST', 'CLOSED')),
  FOREIGN KEY (`assigned_user_id`) REFERENCES `admin_user` (`user_id`),
  FOREIGN KEY (`customer_id`) REFERENCES `crm_customer` (`customer_id`),
  CONSTRAINT `ck_inquiry_source_channel` CHECK (`source_channel` IN ('WEBSITE', 'PHONE', 'EMAIL', 'MANUAL')),
  FOREIGN KEY (`stage_code`) REFERENCES `erp_project_stage` (`stage_code`),
  CONSTRAINT `ck_inquiry_feasibility_status` CHECK (`feasibility_status` IN ('PENDING', 'POSSIBLE', 'REVIEW', 'IMPOSSIBLE')),
  PRIMARY KEY (`inquiry_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_contact` (
  `contact_id` BIGINT AUTO_INCREMENT NOT NULL,
  `customer_id` BIGINT NOT NULL,
  `name` VARCHAR(50) NOT NULL,
  `department` VARCHAR(100),
  `job_title` VARCHAR(50),
  `email` VARCHAR(100),
  `phone` VARCHAR(30),
  `is_primary` BOOLEAN NOT NULL DEFAULT FALSE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`customer_id`) REFERENCES `crm_customer` (`customer_id`),
  PRIMARY KEY (`contact_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_inventory_stock` (
  `stock_id` BIGINT AUTO_INCREMENT NOT NULL,
  `item_id` BIGINT NOT NULL,
  `location_code` VARCHAR(30) NOT NULL,
  `on_hand_qty` DECIMAL(12,3) NOT NULL,
  `reserved_qty` DECIMAL(12,3) NOT NULL DEFAULT 0,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (`item_id`, `location_code`),
  FOREIGN KEY (`item_id`) REFERENCES `erp_inventory_item` (`item_id`),
  CONSTRAINT `ck_erp_inventory_stock_on_hand_qty` CHECK (`on_hand_qty` >= 0),
  CONSTRAINT `ck_erp_inventory_stock_reserved_qty` CHECK (`reserved_qty` >= 0),
  PRIMARY KEY (`stock_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_erp_integration` (
  `integration_id` BIGINT AUTO_INCREMENT NOT NULL,
  `integration_key` VARCHAR(50) NOT NULL,
  `provider_name` VARCHAR(100),
  `rollout_phase` VARCHAR(20) NOT NULL,
  `status` VARCHAR(20) NOT NULL,
  `last_synced_at` DATETIME,
  `secret_ref` VARCHAR(255),
  `config_json` TEXT,
  `updated_by` BIGINT,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (`integration_key`),
  CONSTRAINT `ck_crm_erp_integration_integration_key` CHECK (`integration_key` IN ('WEBSITE_REQUEST', 'BANK', 'HOMETAX', 'CTI')),
  CONSTRAINT `ck_crm_erp_integration_status` CHECK (`status` IN ('PLANNED', 'READY', 'ACTIVE', 'ERROR', 'DISABLED')),
  FOREIGN KEY (`updated_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`integration_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `admin_role_permission` (
  `role_id` INT NOT NULL,
  `menu_key` VARCHAR(50) NOT NULL,
  `can_view` BOOLEAN NOT NULL DEFAULT FALSE,
  `can_edit` BOOLEAN NOT NULL DEFAULT FALSE,
  `can_create` BOOLEAN NOT NULL DEFAULT FALSE,
  `can_delete` BOOLEAN NOT NULL DEFAULT FALSE,
  `can_export` BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (`role_id`) REFERENCES `admin_role` (`role_id`),
  PRIMARY KEY (`role_id`, `menu_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `admin_user_role` (
  `user_id` BIGINT NOT NULL,
  `role_id` INT NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `admin_user` (`user_id`),
  FOREIGN KEY (`role_id`) REFERENCES `admin_role` (`role_id`),
  PRIMARY KEY (`user_id`, `role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `admin_session` (
  `session_id` VARCHAR(128) NOT NULL,
  `user_id` BIGINT NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `last_seen_at` DATETIME NOT NULL,
  `logged_out_at` DATETIME,
  `workspace_key` VARCHAR(20) NOT NULL,
  `ip_address` VARCHAR(45),
  `user_agent` VARCHAR(500),
  FOREIGN KEY (`user_id`) REFERENCES `admin_user` (`user_id`),
  CONSTRAINT `ck_admin_session_workspace_key` CHECK (`workspace_key` IN ('CMS', 'CRM_ERP')),
  PRIMARY KEY (`session_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `site_setting` (
  `setting_id` BIGINT AUTO_INCREMENT NOT NULL,
  `setting_key` VARCHAR(100) NOT NULL,
  `setting_value` TEXT NOT NULL,
  `updated_by` BIGINT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `workspace_key` VARCHAR(20) NOT NULL,
  UNIQUE (`setting_key`),
  FOREIGN KEY (`updated_by`) REFERENCES `admin_user` (`user_id`),
  CONSTRAINT `ck_site_setting_workspace_key` CHECK (`workspace_key` IN ('CMS', 'CRM_ERP', 'GLOBAL')),
  PRIMARY KEY (`setting_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `activity_log` (
  `log_id` BIGINT AUTO_INCREMENT NOT NULL,
  `actor_id` BIGINT NOT NULL,
  `action` VARCHAR(100) NOT NULL,
  `target_type` VARCHAR(50) NOT NULL,
  `target_id` BIGINT,
  `detail` TEXT,
  `ip_address` VARCHAR(45),
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `workspace_key` VARCHAR(20) NOT NULL,
  FOREIGN KEY (`actor_id`) REFERENCES `admin_user` (`user_id`),
  CONSTRAINT `ck_activity_log_action` CHECK (`action` IN ('LOGIN', 'CREATE', 'UPDATE', 'DELETE', 'STATUS_CHANGE')),
  CONSTRAINT `ck_activity_log_workspace_key` CHECK (`workspace_key` IN ('CMS', 'CRM_ERP')),
  PRIMARY KEY (`log_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `inquiry_extra` (
  `extra_id` BIGINT AUTO_INCREMENT NOT NULL,
  `inquiry_id` BIGINT NOT NULL,
  `item_name` VARCHAR(100) NOT NULL,
  `item_value` VARCHAR(500),
  FOREIGN KEY (`inquiry_id`) REFERENCES `inquiry` (`inquiry_id`),
  PRIMARY KEY (`extra_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `inquiry_attachment` (
  `attachment_id` BIGINT AUTO_INCREMENT NOT NULL,
  `inquiry_id` BIGINT NOT NULL,
  `original_name` VARCHAR(255) NOT NULL,
  `stored_url` VARCHAR(255) NOT NULL,
  `file_size` BIGINT NOT NULL,
  `mime_type` VARCHAR(100),
  `uploaded_by` BIGINT,
  `uploaded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`inquiry_id`) REFERENCES `inquiry` (`inquiry_id`),
  CONSTRAINT `ck_inquiry_attachment_file_size` CHECK (file_size >= 0),
  FOREIGN KEY (`uploaded_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`attachment_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `inquiry_history` (
  `history_id` BIGINT AUTO_INCREMENT NOT NULL,
  `inquiry_id` BIGINT NOT NULL,
  `actor_id` BIGINT NOT NULL,
  `action` VARCHAR(100) NOT NULL,
  `before_status` VARCHAR(20),
  `after_status` VARCHAR(20),
  `memo` TEXT,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `before_stage_code` CHAR(2),
  `after_stage_code` CHAR(2),
  FOREIGN KEY (`inquiry_id`) REFERENCES `inquiry` (`inquiry_id`),
  FOREIGN KEY (`actor_id`) REFERENCES `admin_user` (`user_id`),
  FOREIGN KEY (`before_stage_code`) REFERENCES `erp_project_stage` (`stage_code`),
  FOREIGN KEY (`after_stage_code`) REFERENCES `erp_project_stage` (`stage_code`),
  PRIMARY KEY (`history_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_meeting` (
  `meeting_id` BIGINT AUTO_INCREMENT NOT NULL,
  `inquiry_id` BIGINT,
  `customer_id` BIGINT,
  `meeting_type` VARCHAR(30) NOT NULL,
  `scheduled_at` DATETIME NOT NULL,
  `held_at` DATETIME,
  `owner_user_id` BIGINT NOT NULL,
  `location` VARCHAR(255),
  `content` TEXT,
  `outcome` TEXT,
  `next_action_at` DATETIME,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`inquiry_id`) REFERENCES `inquiry` (`inquiry_id`),
  FOREIGN KEY (`customer_id`) REFERENCES `crm_customer` (`customer_id`),
  CONSTRAINT `ck_crm_meeting_meeting_type` CHECK (`meeting_type` IN ('PHONE', 'ONLINE', 'VISIT', 'INTERNAL')),
  FOREIGN KEY (`owner_user_id`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`meeting_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_quote` (
  `quote_id` BIGINT AUTO_INCREMENT NOT NULL,
  `quote_no` VARCHAR(30) NOT NULL,
  `inquiry_id` BIGINT,
  `customer_id` BIGINT NOT NULL,
  `version_no` INT NOT NULL DEFAULT 1,
  `status` VARCHAR(20) NOT NULL,
  `valid_until` DATE,
  `currency_code` CHAR(3) NOT NULL DEFAULT 'KRW',
  `amount_excluding_tax` DECIMAL(15,2) NOT NULL,
  `tax_amount` DECIMAL(15,2) NOT NULL,
  `total_amount` DECIMAL(15,2) NOT NULL,
  `issued_at` DATETIME,
  `created_by` BIGINT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (`quote_no`),
  FOREIGN KEY (`inquiry_id`) REFERENCES `inquiry` (`inquiry_id`),
  FOREIGN KEY (`customer_id`) REFERENCES `crm_customer` (`customer_id`),
  UNIQUE (`quote_no`, `version_no`),
  CONSTRAINT `ck_crm_quote_status` CHECK (`status` IN ('DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED')),
  CONSTRAINT `ck_crm_quote_amount_excluding_tax` CHECK (`amount_excluding_tax` >= 0),
  CONSTRAINT `ck_crm_quote_tax_amount` CHECK (`tax_amount` >= 0),
  CONSTRAINT `ck_crm_quote_total_amount` CHECK (`total_amount` >= 0),
  FOREIGN KEY (`created_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`quote_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_quote_item` (
  `quote_item_id` BIGINT AUTO_INCREMENT NOT NULL,
  `quote_id` BIGINT NOT NULL,
  `line_no` INT NOT NULL,
  `item_name` VARCHAR(200) NOT NULL,
  `specification` TEXT,
  `quantity` DECIMAL(12,3) NOT NULL,
  `unit` VARCHAR(20),
  `unit_price` DECIMAL(15,2) NOT NULL,
  `line_amount` DECIMAL(15,2) NOT NULL,
  FOREIGN KEY (`quote_id`) REFERENCES `crm_quote` (`quote_id`),
  UNIQUE (`quote_id`, `line_no`),
  CONSTRAINT `ck_crm_quote_item_quantity` CHECK (`quantity` > 0),
  CONSTRAINT `ck_crm_quote_item_unit_price` CHECK (`unit_price` >= 0),
  CONSTRAINT `ck_crm_quote_item_line_amount` CHECK (`line_amount` >= 0),
  PRIMARY KEY (`quote_item_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_contract` (
  `contract_id` BIGINT AUTO_INCREMENT NOT NULL,
  `contract_no` VARCHAR(30) NOT NULL,
  `quote_id` BIGINT,
  `customer_id` BIGINT NOT NULL,
  `contract_type` VARCHAR(20) NOT NULL,
  `customer_po_no` VARCHAR(50),
  `signed_at` DATETIME,
  `contract_amount` DECIMAL(15,2) NOT NULL,
  `currency_code` CHAR(3) NOT NULL DEFAULT 'KRW',
  `due_date` DATE,
  `status` VARCHAR(20) NOT NULL,
  `created_by` BIGINT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (`contract_no`),
  FOREIGN KEY (`quote_id`) REFERENCES `crm_quote` (`quote_id`),
  FOREIGN KEY (`customer_id`) REFERENCES `crm_customer` (`customer_id`),
  CONSTRAINT `ck_crm_contract_contract_type` CHECK (`contract_type` IN ('CONTRACT', 'PO')),
  CONSTRAINT `ck_crm_contract_contract_amount` CHECK (`contract_amount` >= 0),
  CONSTRAINT `ck_crm_contract_status` CHECK (`status` IN ('DRAFT', 'ACTIVE', 'COMPLETED', 'CANCELLED')),
  FOREIGN KEY (`created_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`contract_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_contract_payment_term` (
  `payment_term_id` BIGINT AUTO_INCREMENT NOT NULL,
  `contract_id` BIGINT NOT NULL,
  `sequence_no` INT NOT NULL,
  `milestone` VARCHAR(50) NOT NULL,
  `due_date` DATE,
  `planned_amount` DECIMAL(15,2) NOT NULL,
  `paid_amount` DECIMAL(15,2) NOT NULL DEFAULT 0,
  `status` VARCHAR(20) NOT NULL,
  `paid_at` DATETIME,
  `note` TEXT,
  FOREIGN KEY (`contract_id`) REFERENCES `crm_contract` (`contract_id`),
  UNIQUE (`contract_id`, `sequence_no`),
  CONSTRAINT `ck_crm_contract_payment_term_planned_amount` CHECK (`planned_amount` >= 0),
  CONSTRAINT `ck_crm_contract_payment_term_paid_amount` CHECK (`paid_amount` >= 0),
  CONSTRAINT `ck_crm_contract_payment_term_status` CHECK (`status` IN ('PLANNED', 'PARTIAL', 'PAID', 'OVERDUE')),
  PRIMARY KEY (`payment_term_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_project` (
  `project_id` BIGINT AUTO_INCREMENT NOT NULL,
  `project_code` VARCHAR(30) NOT NULL,
  `contract_id` BIGINT,
  `customer_id` BIGINT NOT NULL,
  `project_name` VARCHAR(200) NOT NULL,
  `equipment_name` VARCHAR(200),
  `production_method` VARCHAR(10) NOT NULL,
  `current_stage_code` CHAR(2) NOT NULL,
  `status` VARCHAR(20) NOT NULL,
  `start_date` DATE,
  `due_date` DATE,
  `completed_at` DATETIME,
  `project_manager_id` BIGINT,
  `notes` TEXT,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (`project_code`),
  FOREIGN KEY (`contract_id`) REFERENCES `crm_contract` (`contract_id`),
  FOREIGN KEY (`customer_id`) REFERENCES `crm_customer` (`customer_id`),
  CONSTRAINT `ck_erp_project_production_method` CHECK (`production_method` IN ('ETO', 'MTO')),
  FOREIGN KEY (`current_stage_code`) REFERENCES `erp_project_stage` (`stage_code`),
  CONSTRAINT `ck_erp_project_status` CHECK (`status` IN ('PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED')),
  FOREIGN KEY (`project_manager_id`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_project_stage_history` (
  `stage_history_id` BIGINT AUTO_INCREMENT NOT NULL,
  `project_id` BIGINT NOT NULL,
  `stage_code` CHAR(2) NOT NULL,
  `status` VARCHAR(20) NOT NULL,
  `owner_user_id` BIGINT,
  `started_at` DATETIME,
  `completed_at` DATETIME,
  `note` TEXT,
  `created_by` BIGINT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`project_id`) REFERENCES `erp_project` (`project_id`),
  FOREIGN KEY (`stage_code`) REFERENCES `erp_project_stage` (`stage_code`),
  CONSTRAINT `ck_erp_project_stage_history_status` CHECK (`status` IN ('NOT_STARTED', 'IN_PROGRESS', 'BLOCKED', 'COMPLETED')),
  FOREIGN KEY (`owner_user_id`) REFERENCES `admin_user` (`user_id`),
  FOREIGN KEY (`created_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`stage_history_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_design_revision` (
  `design_id` BIGINT AUTO_INCREMENT NOT NULL,
  `project_id` BIGINT NOT NULL,
  `drawing_no` VARCHAR(50) NOT NULL,
  `design_type` VARCHAR(20) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `revision_no` VARCHAR(10) NOT NULL,
  `revision_reason` TEXT,
  `approval_status` VARCHAR(20) NOT NULL,
  `asset_id` BIGINT,
  `created_by` BIGINT NOT NULL,
  `approved_by` BIGINT,
  `approved_at` DATETIME,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`project_id`) REFERENCES `erp_project` (`project_id`),
  CONSTRAINT `ck_erp_design_revision_design_type` CHECK (`design_type` IN ('MECHANICAL', 'ELECTRICAL', 'PLC', 'OTHER')),
  UNIQUE (`project_id`, `drawing_no`, `revision_no`),
  CONSTRAINT `ck_erp_design_revision_approval_status` CHECK (`approval_status` IN ('DRAFT', 'REVIEW', 'APPROVED', 'REJECTED')),
  FOREIGN KEY (`asset_id`) REFERENCES `media_asset` (`asset_id`),
  FOREIGN KEY (`created_by`) REFERENCES `admin_user` (`user_id`),
  FOREIGN KEY (`approved_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`design_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_stock_transaction` (
  `transaction_id` BIGINT AUTO_INCREMENT NOT NULL,
  `item_id` BIGINT NOT NULL,
  `project_id` BIGINT,
  `transaction_type` VARCHAR(20) NOT NULL,
  `quantity` DECIMAL(12,3) NOT NULL,
  `source_type` VARCHAR(30),
  `source_id` BIGINT,
  `transaction_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `actor_id` BIGINT NOT NULL,
  `note` TEXT,
  FOREIGN KEY (`item_id`) REFERENCES `erp_inventory_item` (`item_id`),
  FOREIGN KEY (`project_id`) REFERENCES `erp_project` (`project_id`),
  CONSTRAINT `ck_erp_stock_transaction_transaction_type` CHECK (`transaction_type` IN ('RECEIPT', 'ISSUE', 'RESERVE', 'RELEASE', 'ADJUSTMENT')),
  CONSTRAINT `ck_erp_stock_transaction_quantity` CHECK (`quantity` > 0),
  FOREIGN KEY (`actor_id`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`transaction_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_project_bom` (
  `bom_id` BIGINT AUTO_INCREMENT NOT NULL,
  `project_id` BIGINT NOT NULL,
  `revision_no` VARCHAR(10) NOT NULL,
  `status` VARCHAR(20) NOT NULL,
  `created_by` BIGINT NOT NULL,
  `approved_by` BIGINT,
  `approved_at` DATETIME,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`project_id`) REFERENCES `erp_project` (`project_id`),
  UNIQUE (`project_id`, `revision_no`),
  CONSTRAINT `ck_erp_project_bom_status` CHECK (`status` IN ('DRAFT', 'REVIEW', 'APPROVED', 'OBSOLETE')),
  FOREIGN KEY (`created_by`) REFERENCES `admin_user` (`user_id`),
  FOREIGN KEY (`approved_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`bom_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_purchase_order` (
  `purchase_order_id` BIGINT AUTO_INCREMENT NOT NULL,
  `po_no` VARCHAR(30) NOT NULL,
  `order_type` VARCHAR(20) NOT NULL,
  `supplier_customer_id` BIGINT NOT NULL,
  `project_id` BIGINT,
  `status` VARCHAR(20) NOT NULL,
  `ordered_at` DATETIME,
  `expected_at` DATE,
  `currency_code` CHAR(3) NOT NULL DEFAULT 'KRW',
  `total_amount` DECIMAL(15,2) NOT NULL,
  `created_by` BIGINT NOT NULL,
  `note` TEXT,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (`po_no`),
  CONSTRAINT `ck_erp_purchase_order_order_type` CHECK (`order_type` IN ('PURCHASE', 'OUTSOURCE')),
  FOREIGN KEY (`supplier_customer_id`) REFERENCES `crm_customer` (`customer_id`),
  FOREIGN KEY (`project_id`) REFERENCES `erp_project` (`project_id`),
  CONSTRAINT `ck_erp_purchase_order_status` CHECK (`status` IN ('DRAFT', 'ORDERED', 'PARTIAL', 'RECEIVED', 'CANCELLED')),
  CONSTRAINT `ck_erp_purchase_order_total_amount` CHECK (`total_amount` >= 0),
  FOREIGN KEY (`created_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`purchase_order_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_production_record` (
  `production_record_id` BIGINT AUTO_INCREMENT NOT NULL,
  `project_id` BIGINT NOT NULL,
  `stage_code` CHAR(2) NOT NULL,
  `task_name` VARCHAR(150) NOT NULL,
  `assignee_id` BIGINT,
  `status` VARCHAR(20) NOT NULL,
  `started_at` DATETIME,
  `completed_at` DATETIME,
  `result_note` TEXT,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`project_id`) REFERENCES `erp_project` (`project_id`),
  FOREIGN KEY (`stage_code`) REFERENCES `erp_project_stage` (`stage_code`),
  FOREIGN KEY (`assignee_id`) REFERENCES `admin_user` (`user_id`),
  CONSTRAINT `ck_erp_production_record_status` CHECK (`status` IN ('READY', 'IN_PROGRESS', 'BLOCKED', 'COMPLETED')),
  PRIMARY KEY (`production_record_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_equipment` (
  `equipment_id` BIGINT AUTO_INCREMENT NOT NULL,
  `project_id` BIGINT NOT NULL,
  `serial_no` VARCHAR(50) NOT NULL,
  `equipment_name` VARCHAR(200) NOT NULL,
  `model_name` VARCHAR(100),
  `installed_at` DATETIME,
  `warranty_start` DATE,
  `warranty_end` DATE,
  `status` VARCHAR(20) NOT NULL,
  FOREIGN KEY (`project_id`) REFERENCES `erp_project` (`project_id`),
  UNIQUE (`serial_no`),
  CONSTRAINT `ck_erp_equipment_status` CHECK (`status` IN ('ACTIVE', 'INACTIVE', 'RETIRED')),
  PRIMARY KEY (`equipment_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_project_settlement` (
  `settlement_id` BIGINT AUTO_INCREMENT NOT NULL,
  `project_id` BIGINT NOT NULL,
  `contract_id` BIGINT,
  `payment_term_id` BIGINT,
  `settlement_type` VARCHAR(20) NOT NULL,
  `category` VARCHAR(100),
  `planned_amount` DECIMAL(15,2),
  `actual_amount` DECIMAL(15,2),
  `currency_code` CHAR(3) NOT NULL DEFAULT 'KRW',
  `transaction_date` DATE,
  `counterparty_id` BIGINT,
  `invoice_no` VARCHAR(50),
  `status` VARCHAR(20) NOT NULL,
  `created_by` BIGINT NOT NULL,
  `note` TEXT,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`project_id`) REFERENCES `erp_project` (`project_id`),
  FOREIGN KEY (`contract_id`) REFERENCES `crm_contract` (`contract_id`),
  FOREIGN KEY (`payment_term_id`) REFERENCES `crm_contract_payment_term` (`payment_term_id`),
  CONSTRAINT `ck_erp_project_settlement_settlement_type` CHECK (`settlement_type` IN ('RECEIPT', 'MATERIAL', 'OUTSOURCE', 'LABOR', 'EXPENSE')),
  CONSTRAINT `ck_erp_project_settlement_planned_amount` CHECK (`planned_amount` >= 0),
  CONSTRAINT `ck_erp_project_settlement_actual_amount` CHECK (`actual_amount` >= 0),
  FOREIGN KEY (`counterparty_id`) REFERENCES `crm_customer` (`customer_id`),
  CONSTRAINT `ck_erp_project_settlement_status` CHECK (`status` IN ('PLANNED', 'OPEN', 'PARTIAL', 'SETTLED', 'CANCELLED')),
  FOREIGN KEY (`created_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`settlement_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_erp_document` (
  `document_id` BIGINT AUTO_INCREMENT NOT NULL,
  `document_type` VARCHAR(30) NOT NULL,
  `project_id` BIGINT,
  `inquiry_id` BIGINT,
  `contract_id` BIGINT,
  `asset_id` BIGINT NOT NULL,
  `version_no` VARCHAR(20),
  `uploaded_by` BIGINT NOT NULL,
  `uploaded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `note` TEXT,
  CONSTRAINT `ck_crm_erp_document_document_type` CHECK (`document_type` IN ('QUOTE', 'CONTRACT', 'PO', 'DRAWING', 'TEST_REPORT', 'FAT', 'SAT', 'OTHER')),
  FOREIGN KEY (`project_id`) REFERENCES `erp_project` (`project_id`),
  FOREIGN KEY (`inquiry_id`) REFERENCES `inquiry` (`inquiry_id`),
  FOREIGN KEY (`contract_id`) REFERENCES `crm_contract` (`contract_id`),
  FOREIGN KEY (`asset_id`) REFERENCES `media_asset` (`asset_id`),
  FOREIGN KEY (`uploaded_by`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`document_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_project_bom_item` (
  `bom_item_id` BIGINT AUTO_INCREMENT NOT NULL,
  `bom_id` BIGINT NOT NULL,
  `line_no` INT NOT NULL,
  `item_id` BIGINT,
  `item_name_snapshot` VARCHAR(200) NOT NULL,
  `required_qty` DECIMAL(12,3) NOT NULL,
  `allocated_qty` DECIMAL(12,3) NOT NULL DEFAULT 0,
  `used_qty` DECIMAL(12,3) NOT NULL DEFAULT 0,
  `unit_cost_estimate` DECIMAL(15,2),
  `note` TEXT,
  FOREIGN KEY (`bom_id`) REFERENCES `erp_project_bom` (`bom_id`),
  UNIQUE (`bom_id`, `line_no`),
  FOREIGN KEY (`item_id`) REFERENCES `erp_inventory_item` (`item_id`),
  CONSTRAINT `ck_erp_project_bom_item_required_qty` CHECK (`required_qty` >= 0),
  CONSTRAINT `ck_erp_project_bom_item_allocated_qty` CHECK (`allocated_qty` >= 0),
  CONSTRAINT `ck_erp_project_bom_item_used_qty` CHECK (`used_qty` >= 0),
  CONSTRAINT `ck_erp_project_bom_item_unit_cost_estimate` CHECK (`unit_cost_estimate` >= 0),
  PRIMARY KEY (`bom_item_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_goods_receipt` (
  `receipt_id` BIGINT AUTO_INCREMENT NOT NULL,
  `receipt_no` VARCHAR(30) NOT NULL,
  `purchase_order_id` BIGINT NOT NULL,
  `received_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `received_by` BIGINT NOT NULL,
  `status` VARCHAR(20) NOT NULL,
  `note` TEXT,
  UNIQUE (`receipt_no`),
  FOREIGN KEY (`purchase_order_id`) REFERENCES `erp_purchase_order` (`purchase_order_id`),
  FOREIGN KEY (`received_by`) REFERENCES `admin_user` (`user_id`),
  CONSTRAINT `ck_erp_goods_receipt_status` CHECK (`status` IN ('ACCEPTED', 'PARTIAL', 'REJECTED')),
  PRIMARY KEY (`receipt_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_quality_inspection` (
  `inspection_id` BIGINT AUTO_INCREMENT NOT NULL,
  `project_id` BIGINT NOT NULL,
  `production_record_id` BIGINT,
  `inspection_type` VARCHAR(20) NOT NULL,
  `criteria` TEXT NOT NULL,
  `result` VARCHAR(20) NOT NULL,
  `measured_result` TEXT,
  `inspected_by` BIGINT NOT NULL,
  `inspected_at` DATETIME NOT NULL,
  `corrective_action` TEXT,
  `report_asset_id` BIGINT,
  FOREIGN KEY (`project_id`) REFERENCES `erp_project` (`project_id`),
  FOREIGN KEY (`production_record_id`) REFERENCES `erp_production_record` (`production_record_id`),
  CONSTRAINT `ck_erp_quality_inspection_inspection_type` CHECK (`inspection_type` IN ('INTERNAL', 'FAT', 'SAT')),
  CONSTRAINT `ck_erp_quality_inspection_result` CHECK (`result` IN ('PASS', 'FAIL', 'HOLD')),
  FOREIGN KEY (`inspected_by`) REFERENCES `admin_user` (`user_id`),
  FOREIGN KEY (`report_asset_id`) REFERENCES `media_asset` (`asset_id`),
  PRIMARY KEY (`inspection_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_delivery` (
  `delivery_id` BIGINT AUTO_INCREMENT NOT NULL,
  `project_id` BIGINT NOT NULL,
  `equipment_id` BIGINT,
  `delivery_date` DATE,
  `install_date` DATE,
  `sat_at` DATETIME,
  `delivery_address` VARCHAR(255),
  `confirmed_by` VARCHAR(50),
  `status` VARCHAR(20) NOT NULL,
  `note` TEXT,
  FOREIGN KEY (`project_id`) REFERENCES `erp_project` (`project_id`),
  FOREIGN KEY (`equipment_id`) REFERENCES `erp_equipment` (`equipment_id`),
  CONSTRAINT `ck_erp_delivery_status` CHECK (`status` IN ('PLANNED', 'DELIVERED', 'INSTALLED', 'SAT_DONE')),
  PRIMARY KEY (`delivery_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_as_ticket` (
  `ticket_id` BIGINT AUTO_INCREMENT NOT NULL,
  `ticket_no` VARCHAR(30) NOT NULL,
  `customer_id` BIGINT NOT NULL,
  `equipment_id` BIGINT,
  `contact_id` BIGINT,
  `source_channel` VARCHAR(20) NOT NULL,
  `issue_type` VARCHAR(30) NOT NULL,
  `symptom` TEXT NOT NULL,
  `priority` VARCHAR(10) NOT NULL,
  `status` VARCHAR(20) NOT NULL,
  `assigned_user_id` BIGINT,
  `warranty_covered` BOOLEAN,
  `received_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `closed_at` DATETIME,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (`ticket_no`),
  FOREIGN KEY (`customer_id`) REFERENCES `crm_customer` (`customer_id`),
  FOREIGN KEY (`equipment_id`) REFERENCES `erp_equipment` (`equipment_id`),
  FOREIGN KEY (`contact_id`) REFERENCES `crm_contact` (`contact_id`),
  CONSTRAINT `ck_crm_as_ticket_source_channel` CHECK (`source_channel` IN ('PHONE', 'EMAIL', 'WEBSITE', 'MANUAL')),
  CONSTRAINT `ck_crm_as_ticket_issue_type` CHECK (`issue_type` IN ('FAILURE', 'MAINTENANCE', 'PARTS', 'OTHER')),
  CONSTRAINT `ck_crm_as_ticket_priority` CHECK (`priority` IN ('LOW', 'NORMAL', 'HIGH', 'URGENT')),
  CONSTRAINT `ck_crm_as_ticket_status` CHECK (`status` IN ('NEW', 'ASSIGNED', 'IN_PROGRESS', 'WAITING', 'DONE', 'CLOSED')),
  FOREIGN KEY (`assigned_user_id`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`ticket_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_purchase_order_item` (
  `purchase_item_id` BIGINT AUTO_INCREMENT NOT NULL,
  `purchase_order_id` BIGINT NOT NULL,
  `bom_item_id` BIGINT,
  `item_id` BIGINT,
  `item_name_snapshot` VARCHAR(200) NOT NULL,
  `specification` TEXT,
  `order_qty` DECIMAL(12,3) NOT NULL,
  `unit` VARCHAR(20) NOT NULL,
  `unit_price` DECIMAL(15,2) NOT NULL,
  `line_total` DECIMAL(15,2) NOT NULL,
  FOREIGN KEY (`purchase_order_id`) REFERENCES `erp_purchase_order` (`purchase_order_id`),
  FOREIGN KEY (`bom_item_id`) REFERENCES `erp_project_bom_item` (`bom_item_id`),
  FOREIGN KEY (`item_id`) REFERENCES `erp_inventory_item` (`item_id`),
  CONSTRAINT `ck_erp_purchase_order_item_order_qty` CHECK (`order_qty` > 0),
  CONSTRAINT `ck_erp_purchase_order_item_unit_price` CHECK (`unit_price` >= 0),
  CONSTRAINT `ck_erp_purchase_order_item_line_total` CHECK (`line_total` >= 0),
  PRIMARY KEY (`purchase_item_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `crm_as_ticket_history` (
  `ticket_history_id` BIGINT AUTO_INCREMENT NOT NULL,
  `ticket_id` BIGINT NOT NULL,
  `actor_id` BIGINT NOT NULL,
  `action` VARCHAR(100) NOT NULL,
  `before_status` VARCHAR(20),
  `after_status` VARCHAR(20),
  `memo` TEXT,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`ticket_id`) REFERENCES `crm_as_ticket` (`ticket_id`),
  FOREIGN KEY (`actor_id`) REFERENCES `admin_user` (`user_id`),
  PRIMARY KEY (`ticket_history_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `erp_goods_receipt_item` (
  `receipt_item_id` BIGINT AUTO_INCREMENT NOT NULL,
  `receipt_id` BIGINT NOT NULL,
  `purchase_item_id` BIGINT NOT NULL,
  `received_qty` DECIMAL(12,3) NOT NULL,
  `accepted_qty` DECIMAL(12,3) NOT NULL,
  `rejected_qty` DECIMAL(12,3) NOT NULL,
  `note` TEXT,
  FOREIGN KEY (`receipt_id`) REFERENCES `erp_goods_receipt` (`receipt_id`),
  FOREIGN KEY (`purchase_item_id`) REFERENCES `erp_purchase_order_item` (`purchase_item_id`),
  CONSTRAINT `ck_erp_goods_receipt_item_received_qty` CHECK (`received_qty` >= 0),
  CONSTRAINT `ck_erp_goods_receipt_item_accepted_qty` CHECK (`accepted_qty` >= 0),
  CONSTRAINT `ck_erp_goods_receipt_item_rejected_qty` CHECK (`rejected_qty` >= 0),
  PRIMARY KEY (`receipt_item_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

