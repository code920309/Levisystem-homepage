CREATE TABLE IF NOT EXISTS "site_asset" (
  "source_path" VARCHAR(500) NOT NULL,
  "storage_path" VARCHAR(500) NOT NULL,
  "public_url" VARCHAR(1000) NOT NULL,
  "file_name" VARCHAR(255) NOT NULL,
  "mime_type" VARCHAR(100) NOT NULL,
  "byte_size" BIGINT NOT NULL,
  "sha256" CHAR(64) NOT NULL,
  "migrated_at" TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("source_path"),
  UNIQUE ("storage_path")
);

COMMENT ON TABLE "site_asset" IS '홈페이지 정적 이미지의 원본 경로와 Supabase Storage 위치';
COMMENT ON COLUMN "site_asset"."source_path" IS '기존 홈페이지 경로 (예: /images/hero/wafer.png)';
COMMENT ON COLUMN "site_asset"."storage_path" IS 'Supabase 버킷 내 객체 경로';
COMMENT ON COLUMN "site_asset"."public_url" IS '공개 홈페이지 이미지 URL';
COMMENT ON COLUMN "site_asset"."file_name" IS '원본 파일명';
COMMENT ON COLUMN "site_asset"."mime_type" IS '파일 MIME 타입';
COMMENT ON COLUMN "site_asset"."byte_size" IS '파일 크기 (bytes)';
COMMENT ON COLUMN "site_asset"."sha256" IS '원본 파일 SHA-256';
COMMENT ON COLUMN "site_asset"."migrated_at" IS '마지막 이관 시각';
