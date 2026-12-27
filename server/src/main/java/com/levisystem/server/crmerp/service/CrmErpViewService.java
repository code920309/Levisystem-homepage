package com.levisystem.server.crmerp.service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.levisystem.server.common.table.TablePage;
import com.levisystem.server.common.table.TableService;

import lombok.RequiredArgsConstructor;

/** CRM/ERP 화면(대시보드·메뉴별 목록·프로젝트 허브)에 맞춰 여러 테이블을 합친 조회. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CrmErpViewService {

    /** 메뉴 id(client/src/config/crmErp.js) → 조회 SQL */
    private static final Map<String, String> MODULES = Map.ofEntries(
            Map.entry("customers", """
                    select c.customer_id as "id", c.company_name as "companyName", c.customer_type as "customerType",
                           c.industry as "industry", p.name as "contactName", p.phone as "phone",
                           greatest(
                             (select max(received_at) from inquiry where customer_id = c.customer_id),
                             (select max(held_at) from crm_meeting where customer_id = c.customer_id),
                             (select max(signed_at) from crm_contract where customer_id = c.customer_id),
                             (select max(received_at) from crm_as_ticket where customer_id = c.customer_id),
                             (select max(ordered_at) from erp_purchase_order where supplier_customer_id = c.customer_id)
                           ) as "lastActivityAt"
                      from crm_customer c
                      left join lateral (select name, phone from crm_contact where customer_id = c.customer_id
                                          order by is_primary desc, contact_id limit 1) p on true
                     order by c.customer_id
                    """),
            Map.entry("inquiries", """
                    select i.inquiry_id as "id", i.inquiry_no as "inquiryNo", i.source_channel as "sourceChannel",
                           i.company_name as "companyName", coalesce(i.subject, i.message) as "subject",
                           i.feasibility_status as "feasibilityStatus", i.stage_code as "stageCode",
                           i.status as "status", i.desired_due_date as "desiredDueDate",
                           i.next_action_at as "nextActionAt",
                           u.display_name as "assigneeName"
                      from inquiry i left join admin_user u on u.user_id = i.assigned_user_id
                     order by i.received_at desc, i.inquiry_id desc
                    """),
            // 계약과, 아직 계약으로 이어지지 않은 견적을 함께 보여 줍니다.
            Map.entry("contracts", """
                    select 'contract-' || k.contract_id as "id", k.contract_no as "documentNo", k.contract_type as "kind",
                           c.company_name as "companyName",
                           (select string_agg(coalesce(equipment_name, project_name), ', ' order by project_id)
                              from erp_project where contract_id = k.contract_id) as "itemName",
                           k.contract_amount as "contractAmount",
                           null::numeric as "amountExcludingTax", null::numeric as "taxAmount",
                           null::numeric as "totalAmount", k.currency_code as "currencyCode",
                           (select string_agg(milestone, ' / ' order by sequence_no)
                              from crm_contract_payment_term where contract_id = k.contract_id) as "paymentTerms",
                           k.status as "status"
                      from crm_contract k join crm_customer c on c.customer_id = k.customer_id
                    union all
                    select 'quote-' || q.quote_id, q.quote_no, 'QUOTE', c.company_name,
                           (select string_agg(item_name, ', ' order by line_no)
                              from crm_quote_item where quote_id = q.quote_id),
                           null::numeric, q.amount_excluding_tax, q.tax_amount, q.total_amount,
                           q.currency_code, null, q.status
                      from crm_quote q join crm_customer c on c.customer_id = q.customer_id
                     where not exists (select 1 from crm_contract where quote_id = q.quote_id)
                     order by "documentNo"
                    """),
            Map.entry("projects", """
                    select p.project_id as "id", p.project_code as "projectCode", p.project_name as "projectName",
                           c.company_name as "companyName",
                           p.equipment_name as "equipmentName", p.production_method as "productionMethod",
                           p.current_stage_code as "stageCode", s.stage_name as "stageName",
                           p.due_date as "dueDate", p.status as "status"
                      from erp_project p join crm_customer c on c.customer_id = p.customer_id
                      join erp_project_stage s on s.stage_code = p.current_stage_code
                     order by p.project_code
                    """),
            // 필요 수량 = 승인된 BOM 에서 아직 쓰지 않은 수량. 현재고가 필요 수량이나 안전재고보다 적으면 부족입니다.
            Map.entry("bom", """
                    select i.item_id as "id", i.item_code as "itemCode", i.item_name as "itemName",
                           i.specification as "specification", i.unit as "unit",
                           s.reserved as "reservedQty", b.required as "requiredQty", s.on_hand as "onHandQty",
                           i.minimum_stock_qty as "minimumStockQty",
                           s.on_hand < greatest(b.required, i.minimum_stock_qty) as "shortage"
                      from erp_inventory_item i
                      cross join lateral (select coalesce(sum(on_hand_qty), 0) as on_hand,
                                                 coalesce(sum(reserved_qty), 0) as reserved
                                            from erp_inventory_stock where item_id = i.item_id) s
                      cross join lateral (select coalesce(sum(greatest(bi.required_qty - bi.used_qty, 0)), 0) as required
                                            from erp_project_bom_item bi join erp_project_bom b on b.bom_id = bi.bom_id
                                           where bi.item_id = i.item_id and b.status = 'APPROVED') b
                     order by i.item_code
                    """),
            Map.entry("purchases", purchases("")),
            Map.entry("production-qc", """
                    select p.project_id as "id", p.project_code as "projectCode", p.equipment_name as "equipmentName",
                           p.current_stage_code as "stageCode", s.stage_name as "stageName",
                           q.inspection_type as "inspectionType", q.result as "inspectionResult",
                           (select max(inspected_at) from erp_quality_inspection
                             where project_id = p.project_id and inspection_type = 'FAT') as "fatAt",
                           d.delivery_date as "deliveryDate", d.status as "deliveryStatus", d.sat_at as "satAt"
                      from erp_project p join erp_project_stage s on s.stage_code = p.current_stage_code
                      left join lateral (select inspection_type, result from erp_quality_inspection
                                          where project_id = p.project_id
                                          order by inspected_at desc, inspection_id desc limit 1) q on true
                      left join lateral (select delivery_date, status, sat_at from erp_delivery
                                          where project_id = p.project_id
                                          order by delivery_date desc nulls last, delivery_id desc limit 1) d on true
                     where p.current_stage_code >= '10'
                     order by p.project_code
                    """),
            Map.entry("as-tickets", """
                    select t.ticket_id as "id", t.ticket_no as "ticketNo", c.company_name as "companyName",
                           e.serial_no as "serialNo", t.symptom as "symptom", t.priority as "priority",
                           u.display_name as "assigneeName", t.status as "status"
                      from crm_as_ticket t join crm_customer c on c.customer_id = t.customer_id
                      left join erp_equipment e on e.equipment_id = t.equipment_id
                      left join admin_user u on u.user_id = t.assigned_user_id
                     order by t.received_at desc, t.ticket_id desc
                    """),
            Map.entry("settlements", settlements("")),
            Map.entry("documents", """
                    select d.document_id as "id", d.document_type as "documentType", m.file_name as "fileName",
                           m.file_url as "fileUrl", p.project_code as "projectCode", d.version_no as "versionNo",
                           u.display_name as "uploaderName", d.uploaded_at as "uploadedAt"
                      from crm_erp_document d join media_asset m on m.asset_id = d.asset_id
                      join admin_user u on u.user_id = d.uploaded_by
                      left join erp_project p on p.project_id = d.project_id
                     order by d.uploaded_at desc, d.document_id desc
                    """),
            // 설정 값(config_json)과 비밀 값 위치(secret_ref)는 화면에 보내지 않습니다.
            Map.entry("system", """
                    select integration_id as "id", integration_key as "integrationKey", provider_name as "providerName",
                           rollout_phase as "rolloutPhase", status as "status", last_synced_at as "lastSyncedAt"
                      from crm_erp_integration order by integration_id
                    """));

    private final JdbcClient jdbc;

    public Map<String, Object> getSummary() {
        return jdbc.sql("""
                select
                  (select count(*) from inquiry where status not in ('CONVERTED', 'LOST', 'CLOSED')) as "activeInquiries",
                  (select count(*) from inquiry where status not in ('CONVERTED', 'LOST', 'CLOSED')
                      and feasibility_status in ('PENDING', 'REVIEW')) as "specReviewPending",
                  (select count(*) from crm_contract where status = 'ACTIVE') as "activeContracts",
                  (select count(*) from erp_project where status = 'ACTIVE') as "activeProjects",
                  (select count(*) from erp_purchase_order where status in ('ORDERED', 'PARTIAL')) as "pendingInbounds",
                  (select count(*) from erp_project where status = 'ACTIVE'
                      and current_stage_code between '11' and '14') as "qcOrDeliveryPending",
                  (select count(*) from crm_contract_payment_term where status <> 'PAID') as "unpaidReceivables"
                """).query().singleRow();
    }

    public List<Map<String, Object>> getModule(String moduleId) {
        String sql = MODULES.get(moduleId);
        if (sql == null) {
            throw TableService.notFound();
        }
        return jdbc.sql(sql).query().listOfRows().stream().map(TableService::toJson).toList();
    }

    public Map<String, Object> getProjectHub(long projectId) {
        Map<String, Object> project = rows("""
                select p.project_id as "id", p.project_code as "projectCode", p.project_name as "projectName",
                       c.company_name as "companyName", p.equipment_name as "equipmentName",
                       p.production_method as "productionMethod", p.current_stage_code as "stageCode",
                       p.status as "status", p.start_date as "startDate", p.due_date as "dueDate", p.notes as "notes",
                       k.contract_id as "contractId", k.contract_no as "contractNo", k.contract_amount as "contractAmount",
                       k.currency_code as "currencyCode",
                       k.customer_po_no as "customerPoNo", q.quote_no as "quoteNo",
                       (select string_agg(concat_ws(' ', item_name, specification), ', ' order by line_no)
                          from crm_quote_item where quote_id = q.quote_id) as "specification"
                  from erp_project p join crm_customer c on c.customer_id = p.customer_id
                  left join crm_contract k on k.contract_id = p.contract_id
                  left join crm_quote q on q.quote_id = k.quote_id
                 where p.project_id = :projectId
                """, projectId).stream().findFirst().orElseThrow(TableService::notFound);

        Map<String, Object> hub = new LinkedHashMap<>();
        hub.put("project", project);
        hub.put("paymentTerms", rows("""
                select t.payment_term_id as "id", t.milestone as "milestone", t.due_date as "dueDate",
                       t.planned_amount as "plannedAmount", t.paid_amount as "paidAmount", t.status as "status",
                       k.currency_code as "currencyCode"
                  from crm_contract_payment_term t join erp_project p on p.contract_id = t.contract_id
                  join crm_contract k on k.contract_id = t.contract_id
                 where p.project_id = :projectId order by t.sequence_no
                """, projectId));
        hub.put("bomItems", rows("""
                select bi.bom_item_id as "id", i.item_code as "itemCode", bi.item_name_snapshot as "itemName",
                       i.specification as "specification", bi.required_qty as "requiredQty",
                       bi.allocated_qty as "allocatedQty", bi.used_qty as "usedQty",
                       b.revision_no as "revisionNo", b.status as "bomStatus"
                  from erp_project_bom_item bi join erp_project_bom b on b.bom_id = bi.bom_id
                  left join erp_inventory_item i on i.item_id = bi.item_id
                 where b.project_id = :projectId and b.status <> 'OBSOLETE'
                 order by b.revision_no, bi.line_no
                """, projectId));
        hub.put("purchases", rows(purchases("where o.project_id = :projectId"), projectId));
        hub.put("inspections", rows("""
                select q.inspection_id as "id", q.inspection_type as "inspectionType", u.display_name as "inspectorName",
                       q.criteria as "criteria", q.measured_result as "measuredResult",
                       q.inspected_at as "inspectedAt", q.result as "result"
                  from erp_quality_inspection q join admin_user u on u.user_id = q.inspected_by
                 where q.project_id = :projectId order by q.inspected_at, q.inspection_id
                """, projectId));
        hub.put("productionRecords", rows("""
                select r.production_record_id as "id", r.stage_code as "stageCode", r.task_name as "taskName",
                       u.display_name as "assigneeName", r.result_note as "resultNote",
                       r.completed_at as "completedAt", r.status as "status"
                  from erp_production_record r left join admin_user u on u.user_id = r.assignee_id
                 where r.project_id = :projectId order by r.stage_code, r.production_record_id
                """, projectId));
        hub.put("equipments", rows("""
                select equipment_id as "id", serial_no as "serialNo", equipment_name as "equipmentName",
                       model_name as "modelName", installed_at as "installedAt", warranty_end as "warrantyEnd",
                       status as "status"
                  from erp_equipment where project_id = :projectId order by equipment_id
                """, projectId));
        hub.put("deliveries", rows("""
                select d.delivery_id as "id", d.equipment_id as "equipmentId", d.delivery_date as "deliveryDate",
                       d.delivery_address as "deliveryAddress", d.confirmed_by as "confirmedBy",
                       d.status as "status", d.note as "note"
                  from erp_delivery d where d.project_id = :projectId
                 order by d.delivery_date nulls last, d.delivery_id
                """, projectId));
        hub.put("settlements", rows(settlements("where s.project_id = :projectId"), projectId));
        hub.put("asTickets", rows("""
                select t.ticket_id as "id", t.ticket_no as "ticketNo", e.serial_no as "serialNo",
                       t.symptom as "symptom", t.priority as "priority",
                       u.display_name as "assigneeName", t.status as "status",
                       (select memo from crm_as_ticket_history where ticket_id = t.ticket_id
                         order by created_at desc, ticket_history_id desc limit 1) as "lastMemo"
                  from crm_as_ticket t join erp_equipment e on e.equipment_id = t.equipment_id
                  left join admin_user u on u.user_id = t.assigned_user_id
                 where e.project_id = :projectId order by t.received_at desc, t.ticket_id desc
                """, projectId));
        return hub;
    }

    /** CRM/ERP 담당자 선택 목록용 최소 정보(id, displayName) 조회. */
    public TablePage getUsers(int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 200);
        long total = jdbc.sql("select count(*) from admin_user where status = 'ACTIVE'")
                .query(Long.class).single();
        List<Map<String, Object>> items = jdbc.sql("""
                select user_id as "id", display_name as "displayName"
                  from admin_user
                 where status = 'ACTIVE'
                 order by display_name, user_id
                 limit :limit offset :offset
                """)
                .param("limit", safeSize)
                .param("offset", safePage * safeSize)
                .query().listOfRows().stream().map(TableService::toJson).toList();
        return new TablePage(items, safePage, safeSize, total);
    }

    private List<Map<String, Object>> rows(String sql, long projectId) {
        return jdbc.sql(sql).param("projectId", projectId).query().listOfRows().stream()
                .map(TableService::toJson).toList();
    }

    private static String purchases(String where) {
        return """
                select o.purchase_order_id as "id", o.po_no as "poNo", o.order_type as "orderType",
                       c.company_name as "supplierName", p.project_code as "projectCode",
                       coalesce((select sum(order_qty) from erp_purchase_order_item
                                  where purchase_order_id = o.purchase_order_id), 0) as "orderedQty",
                       coalesce((select sum(ri.accepted_qty) from erp_goods_receipt_item ri
                                   join erp_goods_receipt r on r.receipt_id = ri.receipt_id
                                  where r.purchase_order_id = o.purchase_order_id), 0) as "receivedQty",
                       o.expected_at as "expectedAt", o.status as "status"
                  from erp_purchase_order o join crm_customer c on c.customer_id = o.supplier_customer_id
                  left join erp_project p on p.project_id = o.project_id
                """ + where + " order by o.po_no";
    }

    private static String settlements(String where) {
        return """
                select s.settlement_id as "id", p.project_code as "projectCode", s.settlement_type as "settlementType",
                       s.category as "category", s.planned_amount as "plannedAmount", s.actual_amount as "actualAmount",
                       s.currency_code as "currencyCode", s.transaction_date as "transactionDate",
                       s.invoice_no as "invoiceNo", s.status as "status"
                  from erp_project_settlement s join erp_project p on p.project_id = s.project_id
                """ + where + " order by s.settlement_id";
    }
}
