# CRM/ERP 핵심 ERD

아래는 현재 Flyway 스키마의 핵심 거래처·문의·견적·계약·프로젝트·조달·제작·정산·A/S 관계를 단순화한 다이어그램이다.
전체 테이블과 컬럼은 [V1__create_tables.sql](../server/src/main/resources/db/migration/V1__create_tables.sql)을 기준으로 한다.

```mermaid
erDiagram
    CRM_CUSTOMER ||--o{ CRM_CONTACT : has
    CRM_CUSTOMER ||--o{ INQUIRY : receives
    CRM_CUSTOMER ||--o{ CRM_MEETING : attends
    CRM_CUSTOMER ||--o{ CRM_QUOTE : receives
    CRM_CUSTOMER ||--o{ CRM_CONTRACT : contracts

    INQUIRY ||--o{ INQUIRY_EXTRA : specifies
    INQUIRY ||--o{ INQUIRY_ATTACHMENT : includes
    INQUIRY ||--o{ INQUIRY_HISTORY : records
    INQUIRY ||--o{ CRM_MEETING : schedules
    INQUIRY ||--o{ CRM_QUOTE : quotes

    CRM_QUOTE ||--o{ CRM_QUOTE_ITEM : contains
    CRM_CONTRACT ||--o{ CRM_CONTRACT_PAYMENT_TERM : schedules

    CRM_CONTRACT ||--o| ERP_PROJECT : creates
    ERP_PROJECT ||--o{ ERP_PROJECT_STAGE_HISTORY : tracks
    ERP_PROJECT ||--o{ ERP_PROJECT_BOM : defines
    ERP_PROJECT_BOM ||--o{ ERP_PROJECT_BOM_ITEM : contains

    ERP_PROJECT ||--o{ ERP_PURCHASE_ORDER : orders
    ERP_PURCHASE_ORDER ||--o{ ERP_PURCHASE_ORDER_ITEM : contains
    ERP_PURCHASE_ORDER ||--o{ ERP_GOODS_RECEIPT : receives
    ERP_GOODS_RECEIPT ||--o{ ERP_GOODS_RECEIPT_ITEM : contains

    ERP_INVENTORY_ITEM ||--o{ ERP_INVENTORY_STOCK : stocked_as
    ERP_INVENTORY_ITEM ||--o{ ERP_STOCK_TRANSACTION : moves

    ERP_PROJECT ||--o{ ERP_PRODUCTION_RECORD : produces
    ERP_PROJECT ||--o{ ERP_QUALITY_INSPECTION : inspects
    ERP_PROJECT ||--o{ ERP_EQUIPMENT : manufactures
    ERP_PROJECT ||--o{ ERP_DELIVERY : delivers

    ERP_PROJECT ||--o{ ERP_PROJECT_SETTLEMENT : settles
    ERP_PROJECT ||--o{ CRM_AS_TICKET : supports
    CRM_AS_TICKET ||--o{ CRM_AS_TICKET_HISTORY : records

    MEDIA_ASSET ||--o{ CRM_ERP_DOCUMENT : attaches
    MEDIA_ASSET ||--o{ ERP_QUALITY_INSPECTION : supports
```

## 핵심 관계 설명

- 고객 문의는 거래처와 담당자·미팅·사양 항목을 거쳐 견적과 계약으로 전환한다.
- 계약은 수주 장비 프로젝트를 생성하는 기준이 된다.
- 프로젝트는 단계 이력, BOM, 구매·입고, 제작·검사, 납품, 정산, A/S의 중심 엔티티이다.
- 재고 품목과 수불 이력은 프로젝트 할당 또는 공용 재고를 표현하는 별도 자산이다.
- 장비 시리얼은 납품과 A/S를 연결하는 추적 키이다.
- 문서와 이미지는 `crm_erp_document.asset_id`를 통해 미디어 자산과 연결한다.
