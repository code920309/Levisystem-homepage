package com.levisystem.server.crmerp.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
@EnabledIfEnvironmentVariable(named = "CRM_ERP_DB_INTEGRATION", matches = "true")
class CrmErpViewServiceDbTests {

    @Autowired
    JdbcClient jdbc;

    @Autowired
    CrmErpViewService views;

    @Test
    void 견적_모듈은_공급가액_세액_합계와_원화를_반환한다() {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 20);
        long userId = jdbc.sql("""
                insert into admin_user (email, password_hash, display_name, status)
                values (:email, 'integration-test-only', 'Integration test', 'ACTIVE')
                returning user_id
                """).param("email", suffix + "@example.invalid").query(Long.class).single();
        long customerId = jdbc.sql("""
                insert into crm_customer (customer_code, customer_type, company_name)
                values (:code, 'CUSTOMER', 'CRM-ERP integration test customer')
                returning customer_id
                """).param("code", "T-" + suffix).query(Long.class).single();
        long quoteId = jdbc.sql("""
                insert into crm_quote
                    (quote_no, customer_id, status, currency_code, amount_excluding_tax, tax_amount, total_amount, created_by)
                values (:quoteNo, :customerId, 'DRAFT', 'KRW', 100000, 10000, 110000, :userId)
                returning quote_id
                """)
                .param("quoteNo", "T-" + suffix)
                .param("customerId", customerId)
                .param("userId", userId)
                .query(Long.class)
                .single();
        jdbc.sql("""
                insert into crm_quote_item
                    (quote_id, line_no, item_name, quantity, unit_price, line_amount)
                values (:quoteId, 1, 'Test equipment', 1, 100000, 100000)
                """).param("quoteId", quoteId).update();

        List<Map<String, Object>> rows = views.getModule("contracts");
        Map<String, Object> quote = rows.stream()
                .filter(row -> ("T-" + suffix).equals(row.get("documentNo")))
                .findFirst()
                .orElseThrow();

        assertThat(quote)
                .containsEntry("currencyCode", "KRW")
                .containsEntry("amountExcludingTax", new BigDecimal("100000.00"))
                .containsEntry("taxAmount", new BigDecimal("10000.00"))
                .containsEntry("totalAmount", new BigDecimal("110000.00"))
                .containsEntry("contractAmount", null);
    }

    @Test
    void 프로젝트_허브는_계약_장비와_납품_레코드를_반환한다() {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 20);
        jdbc.sql("""
                insert into erp_project_stage (stage_code, phase, stage_name, module_key, sort_order)
                values ('01', 'CRM', 'Integration test stage', 'inquiries', 1)
                on conflict do nothing
                """).update();
        long userId = jdbc.sql("""
                insert into admin_user (email, password_hash, display_name, status)
                values (:email, 'integration-test-only', 'Integration test', 'ACTIVE')
                returning user_id
                """).param("email", suffix + "@example.invalid").query(Long.class).single();
        long customerId = jdbc.sql("""
                insert into crm_customer (customer_code, customer_type, company_name)
                values (:code, 'CUSTOMER', 'CRM-ERP hub test customer')
                returning customer_id
                """).param("code", "H-" + suffix).query(Long.class).single();
        long contractId = jdbc.sql("""
                insert into crm_contract
                    (contract_no, customer_id, contract_type, contract_amount, status, created_by)
                values (:contractNo, :customerId, 'CONTRACT', 100000, 'ACTIVE', :userId)
                returning contract_id
                """)
                .param("contractNo", "H-" + suffix)
                .param("customerId", customerId)
                .param("userId", userId)
                .query(Long.class)
                .single();
        long projectId = jdbc.sql("""
                insert into erp_project
                    (project_code, contract_id, customer_id, project_name, production_method,
                     current_stage_code, status)
                values (:projectCode, :contractId, :customerId, 'CRM-ERP hub test project',
                        'ETO', '01', 'ACTIVE')
                returning project_id
                """)
                .param("projectCode", "H-" + suffix)
                .param("contractId", contractId)
                .param("customerId", customerId)
                .query(Long.class)
                .single();
        long equipmentId = jdbc.sql("""
                insert into erp_equipment (project_id, serial_no, equipment_name, status)
                values (:projectId, :serialNo, 'Hub test equipment', 'ACTIVE')
                returning equipment_id
                """)
                .param("projectId", projectId)
                .param("serialNo", "H-" + suffix)
                .query(Long.class)
                .single();
        long deliveryId = jdbc.sql("""
                insert into erp_delivery (project_id, equipment_id, status)
                values (:projectId, :equipmentId, 'PLANNED')
                returning delivery_id
                """)
                .param("projectId", projectId)
                .param("equipmentId", equipmentId)
                .query(Long.class)
                .single();

        Map<String, Object> hub = views.getProjectHub(projectId);
        Map<?, ?> project = (Map<?, ?>) hub.get("project");
        List<?> equipments = (List<?>) hub.get("equipments");
        List<?> deliveries = (List<?>) hub.get("deliveries");

        assertThat(project.get("contractId")).isEqualTo(contractId);
        assertThat(equipments).hasSize(1);
        assertThat(((Map<?, ?>) equipments.get(0)).get("id")).isEqualTo(equipmentId);
        assertThat(deliveries).hasSize(1);
        assertThat(((Map<?, ?>) deliveries.get(0)).get("id")).isEqualTo(deliveryId);
    }
}
