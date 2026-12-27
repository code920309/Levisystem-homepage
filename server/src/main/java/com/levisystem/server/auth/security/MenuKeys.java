package com.levisystem.server.auth.security;

import java.util.Map;
import java.util.Set;

/**
 * 주소의 자원 이름 → 권한 확인에 쓰는 메뉴 키(admin_role_permission.menu_key).
 *
 * <p>메뉴 키는 화면의 메뉴 이름과 같습니다.
 * <ul>
 * <li>CMS: products, projects, technology, news, settings, media, users, roles, activity-logs</li>
 * <li>CRM/ERP: dashboard 와 client/src/config/crmErp.js 의 메뉴 id
 * (customers, inquiries, contracts, projects, bom, purchases, production-qc, as-tickets, settlements, documents, system)</li>
 * </ul>
 * CRM/ERP 의 세부 자원(예: quote-items)은 그 자료를 다루는 메뉴(contracts)의 권한을 따릅니다.
 *
 * <p>{@link #ALL} ("*") 은 역할 범위 안의 모든 메뉴를 뜻합니다(총괄 관리자용).
 */
public final class MenuKeys {

    /** 모든 메뉴 권한을 뜻하는 메뉴 키 */
    public static final String ALL = "*";

    /** CMS 자원 이름은 메뉴 키와 같습니다. */
    private static final Set<String> CMS = Set.of(
            "products", "projects", "technology", "news", "settings", "media", "users", "roles", "activity-logs");

    /** CRM/ERP 화면 메뉴(/crm-erp/modules/{메뉴}) */
    private static final Set<String> CRM_ERP_MODULES = Set.of(
            "customers", "inquiries", "contracts", "projects", "bom", "purchases", "production-qc", "as-tickets",
            "settlements", "documents", "system");

    /** CRM/ERP 자원(/crm-erp/{자원}) → 메뉴. ERPController.RESOURCES 와 이름이 같아야 합니다(테스트로 확인). */
    private static final Map<String, String> CRM_ERP_RESOURCES = Map.ofEntries(
            Map.entry("customers", "customers"),
            Map.entry("contacts", "customers"),
            Map.entry("inquiries", "inquiries"),
            Map.entry("inquiry-extras", "inquiries"),
            Map.entry("inquiry-attachments", "inquiries"),
            Map.entry("inquiry-histories", "inquiries"),
            Map.entry("meetings", "inquiries"),
            Map.entry("quotes", "contracts"),
            Map.entry("quote-items", "contracts"),
            Map.entry("contracts", "contracts"),
            Map.entry("payment-terms", "contracts"),
            Map.entry("as-tickets", "as-tickets"),
            Map.entry("as-ticket-histories", "as-tickets"),
            Map.entry("projects", "projects"),
            Map.entry("project-stages", "projects"),
            Map.entry("project-stage-histories", "projects"),
            Map.entry("boms", "bom"),
            Map.entry("bom-items", "bom"),
            Map.entry("inventory-items", "bom"),
            Map.entry("inventory-stocks", "bom"),
            Map.entry("stock-transactions", "bom"),
            Map.entry("purchase-orders", "purchases"),
            Map.entry("purchase-order-items", "purchases"),
            Map.entry("goods-receipts", "purchases"),
            Map.entry("goods-receipt-items", "purchases"),
            Map.entry("production-records", "production-qc"),
            Map.entry("quality-inspections", "production-qc"),
            Map.entry("equipments", "production-qc"),
            Map.entry("deliveries", "production-qc"),
            Map.entry("settlements", "settlements"),
            Map.entry("documents", "documents"),
            Map.entry("integrations", "system"));

    private MenuKeys() {
    }

    /**
     * 주소의 경로 변수 값을 메뉴 키로 바꿉니다.
     *
     * @param workspace 워크스페이스
     * @param variable  경로 변수 이름 (resource 또는 moduleId)
     * @param value     경로 변수 값 (예: products, quote-items)
     * @return 메뉴 키. 없는 자원이면 null (호출한 쪽에서 404 로 응답)
     */
    public static String resolve(Workspace workspace, String variable, String value) {
        if (value == null) {
            return null;
        }
        if (workspace == Workspace.CMS) {
            return CMS.contains(value) ? value : null;
        }
        if ("moduleId".equals(variable)) {
            return CRM_ERP_MODULES.contains(value) ? value : null;
        }
        return CRM_ERP_RESOURCES.get(value);
    }
}
