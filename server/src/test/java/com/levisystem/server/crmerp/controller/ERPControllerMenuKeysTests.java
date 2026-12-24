package com.levisystem.server.crmerp.controller;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import com.levisystem.server.auth.security.MenuKeys;
import com.levisystem.server.auth.security.Workspace;

/**
 * CRM/ERP 자원을 새로 추가하고 MenuKeys 에 메뉴를 적지 않으면, 그 자원은 누구도 쓸 수 없게 됩니다(404).
 * 그런 누락을 이 테스트가 알려 줍니다.
 */
class ERPControllerMenuKeysTests {

    @Test
    void 모든_CRM_ERP_자원에_메뉴_권한이_정해져_있다() {
        assertThat(ERPController.RESOURCES.keySet())
                .allSatisfy(resource -> assertThat(MenuKeys.resolve(Workspace.CRM_ERP, "resource", resource))
                        .as(resource).isNotNull());
    }
}
