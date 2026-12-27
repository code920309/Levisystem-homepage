package com.levisystem.server.crmerp.controller;

import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.levisystem.server.auth.security.Action;
import com.levisystem.server.auth.security.RequirePermission;
import com.levisystem.server.auth.security.Workspace;
import com.levisystem.server.common.table.TablePage;
import com.levisystem.server.common.table.TableResource;
import com.levisystem.server.common.table.TableService;
import com.levisystem.server.crmerp.service.CrmErpViewService;

import lombok.RequiredArgsConstructor;

/**
 * 사내 CRM + ERP 통합 운영 API.
 *
 * <p>모든 요청은 AuthInterceptor 가 로그인(401)과 메서드의 {@link RequirePermission} 메뉴 권한(403)을 먼저 확인합니다.
 * 세부 자원(예: quote-items)이 어느 메뉴 권한을 따르는지는 MenuKeys 에 있습니다.
 * 운영(prod)에서는 인증·권한 테스트를 마칠 때까지 열지 않습니다. 확인이 끝나면 AuthController 와 함께 @Profile 을 지우세요.
 */
@Profile("!prod")
@RestController
@RequestMapping("/crm-erp")
@RequiredArgsConstructor
public class ERPController {

    private static final Set<String> CURRENCY_TABLES = Set.of(
            "crm_quote", "crm_contract", "erp_purchase_order", "erp_project_settlement");

    /** 주소 이름 → 테이블 */
    static final Map<String, TableResource> RESOURCES = Map.ofEntries(
            Map.entry("customers", TableResource.of("crm_customer", "customer_id")),
            Map.entry("contacts", TableResource.of("crm_contact", "contact_id")),
            Map.entry("inquiries", TableResource.of("inquiry", "inquiry_id")),
            Map.entry("inquiry-extras", TableResource.of("inquiry_extra", "extra_id")),
            Map.entry("inquiry-attachments", TableResource.of("inquiry_attachment", "attachment_id")),
            Map.entry("inquiry-histories", TableResource.of("inquiry_history", "history_id")),
            Map.entry("meetings", TableResource.of("crm_meeting", "meeting_id")),
            Map.entry("quotes", TableResource.of("crm_quote", "quote_id")),
            Map.entry("quote-items", TableResource.of("crm_quote_item", "quote_item_id")),
            Map.entry("contracts", TableResource.of("crm_contract", "contract_id")),
            Map.entry("payment-terms", TableResource.of("crm_contract_payment_term", "payment_term_id")),
            Map.entry("as-tickets", TableResource.of("crm_as_ticket", "ticket_id")),
            Map.entry("as-ticket-histories", TableResource.of("crm_as_ticket_history", "ticket_history_id")),
            Map.entry("projects", TableResource.of("erp_project", "project_id")),
            Map.entry("project-stages",
                    new TableResource("erp_project_stage", "stage_code", Set.of(), true)),
            Map.entry("project-stage-histories", TableResource.of("erp_project_stage_history", "stage_history_id")),
            Map.entry("boms", TableResource.of("erp_project_bom", "bom_id")),
            Map.entry("bom-items", TableResource.of("erp_project_bom_item", "bom_item_id")),
            Map.entry("inventory-items", TableResource.of("erp_inventory_item", "item_id")),
            Map.entry("inventory-stocks", TableResource.of("erp_inventory_stock", "stock_id")),
            Map.entry("stock-transactions", TableResource.of("erp_stock_transaction", "transaction_id")),
            Map.entry("purchase-orders", TableResource.of("erp_purchase_order", "purchase_order_id")),
            Map.entry("purchase-order-items", TableResource.of("erp_purchase_order_item", "purchase_item_id")),
            Map.entry("goods-receipts", TableResource.of("erp_goods_receipt", "receipt_id")),
            Map.entry("goods-receipt-items", TableResource.of("erp_goods_receipt_item", "receipt_item_id")),
            Map.entry("production-records", TableResource.of("erp_production_record", "production_record_id")),
            Map.entry("quality-inspections", TableResource.of("erp_quality_inspection", "inspection_id")),
            Map.entry("equipments", TableResource.of("erp_equipment", "equipment_id")),
            Map.entry("deliveries", TableResource.of("erp_delivery", "delivery_id")),
            Map.entry("settlements", TableResource.of("erp_project_settlement", "settlement_id")),
            Map.entry("documents", TableResource.of("crm_erp_document", "document_id")),
            // 비밀 값의 위치(secret_ref)는 API 로 주고받지 않습니다.
            Map.entry("integrations",
                    new TableResource("crm_erp_integration", "integration_id", Set.of("secret_ref"), false)));

    private final TableService tables;
    private final CrmErpViewService views;

    @GetMapping("/summary")
    @RequirePermission(workspace = Workspace.CRM_ERP, menu = "dashboard", action = Action.VIEW)
    public Map<String, Object> summary() {
        return views.getSummary();
    }

    /** 화면 메뉴별 목록 (여러 테이블을 합친 값) */
    @GetMapping("/modules/{moduleId}")
    @RequirePermission(workspace = Workspace.CRM_ERP, menu = "{moduleId}", action = Action.VIEW)
    public List<Map<String, Object>> module(@PathVariable String moduleId) {
        return views.getModule(moduleId);
    }

    /** 프로젝트 통합 상세 허브 */
    @GetMapping("/projects/{id}/hub")
    @RequirePermission(workspace = Workspace.CRM_ERP, menu = "projects", action = Action.VIEW)
    public Map<String, Object> projectHub(@PathVariable long id) {
        return views.getProjectHub(id);
    }

    /** 담당자 선택 드롭다운용 최소 사용자 목록 (CMS 권한 없이 CRM/ERP 권한만으로 조회). */
    @GetMapping("/users")
    @RequirePermission(
            workspace = Workspace.CRM_ERP,
            menu = { "dashboard", "customers", "inquiries", "contracts", "projects", "bom", "purchases",
                    "production-qc", "as-tickets", "settlements", "documents", "system" },
            action = { Action.VIEW, Action.CREATE, Action.EDIT })
    public TablePage users(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "200") int size) {
        return views.getUsers(page, size);
    }

    @GetMapping("/{resource}")
    @RequirePermission(workspace = Workspace.CRM_ERP, menu = "{resource}", action = Action.VIEW)
    public TablePage list(@PathVariable String resource, @RequestParam Map<String, String> query) {
        return tables.list(resource(resource), query);
    }

    @GetMapping("/{resource}/{id}")
    @RequirePermission(workspace = Workspace.CRM_ERP, menu = "{resource}", action = Action.VIEW)
    public Map<String, Object> get(@PathVariable String resource, @PathVariable String id) {
        return tables.get(resource(resource), id);
    }

    @PostMapping("/{resource}")
    @RequirePermission(workspace = Workspace.CRM_ERP, menu = "{resource}", action = Action.CREATE)
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(@PathVariable String resource, @RequestBody Map<String, Object> body) {
        TableResource table = resource(resource);
        validateCurrency(table, body);
        return tables.create(table, body);
    }

    @PatchMapping("/{resource}/{id}")
    @RequirePermission(workspace = Workspace.CRM_ERP, menu = "{resource}", action = Action.EDIT)
    public Map<String, Object> update(@PathVariable String resource, @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        TableResource table = resource(resource);
        validateCurrency(table, body);
        return tables.update(table, id, body);
    }

    @DeleteMapping("/{resource}/{id}")
    @RequirePermission(workspace = Workspace.CRM_ERP, menu = "{resource}", action = Action.DELETE)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String resource, @PathVariable String id) {
        tables.delete(resource(resource), id);
    }

    private static TableResource resource(String name) {
        TableResource resource = RESOURCES.get(name);
        if (resource == null) {
            throw TableService.notFound();
        }
        return resource;
    }

    private static void validateCurrency(TableResource resource, Map<String, Object> body) {
        if (CURRENCY_TABLES.contains(resource.table())
                && body.containsKey("currencyCode")
                && !"KRW".equals(body.get("currencyCode"))) {
            throw TableService.badRequest("통화는 KRW만 지원합니다.");
        }
    }
}
