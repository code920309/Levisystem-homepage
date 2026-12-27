package com.levisystem.server.crmerp.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.levisystem.server.common.table.TableService;
import com.levisystem.server.crmerp.service.CrmErpViewService;

class ERPControllerTests {

    private final TableService tables = mock(TableService.class);
    private final ERPController controller = new ERPController(tables, mock(CrmErpViewService.class));

    @Test
    void 통화_대상_자원에서_KRW_외_통화를_생성과_수정에서_거부한다() {
        for (String resource : new String[] { "quotes", "contracts", "purchase-orders", "settlements" }) {
            assertBadRequest(() -> controller.create(resource, Map.of("currencyCode", "USD")));
            assertBadRequest(() -> controller.update(resource, "1", Map.of("currencyCode", "USD")));
        }
        verifyNoInteractions(tables);
    }

    @Test
    void KRW_통화는_생성_API로_전달한다() {
        given(tables.create(any(), any())).willReturn(Map.of("currencyCode", "KRW"));

        assertThat(controller.create("quotes", Map.of("currencyCode", "KRW")))
                .containsEntry("currencyCode", "KRW");
    }

    private static void assertBadRequest(Runnable operation) {
        assertThatThrownBy(operation::run)
                .isInstanceOf(ResponseStatusException.class)
                .extracting(error -> ((ResponseStatusException) error).getStatusCode())
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }
}
