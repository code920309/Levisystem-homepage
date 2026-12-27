package com.levisystem.server.auth;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.BDDMockito.willThrow;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;

import com.levisystem.server.admin.controller.AdminController;
import com.levisystem.server.admin.service.AdminService;
import com.levisystem.server.auth.controller.AuthController;
import com.levisystem.server.auth.dto.AuthUser;
import com.levisystem.server.auth.dto.LoginResponse;
import com.levisystem.server.auth.dto.MenuPermission;
import com.levisystem.server.auth.security.ClientAddress;
import com.levisystem.server.auth.security.Workspace;
import com.levisystem.server.auth.service.AuthService;
import com.levisystem.server.common.ImageStorage;
import com.levisystem.server.common.table.TablePage;
import com.levisystem.server.common.table.TableService;
import com.levisystem.server.crmerp.controller.ERPController;
import com.levisystem.server.crmerp.service.CrmErpViewService;

/**
 * 로그인·세션·권한 흐름을 DB 없이 확인합니다. AuthService(세션 조회)는 가짜로 바꾸고,
 * 실제 인터셉터·컨트롤러·오류 응답(JSON)은 그대로 씁니다.
 */
@WebMvcTest({ AuthController.class, AdminController.class, ERPController.class })
@Import(ClientAddress.class)
class AuthFlowTests {

    private static final String TOKEN = "A".repeat(43);
    private static final String BEARER = "Bearer " + TOKEN;

    @Autowired
    MockMvc mvc;

    @MockitoBean
    AuthService auth;
    @MockitoBean
    AdminService admin;
    @MockitoBean
    ImageStorage images;
    @MockitoBean
    TableService tables;
    @MockitoBean
    CrmErpViewService views;

    /** 메뉴 권한을 가진 가짜 관리자 */
    private static AuthUser user(Map<Workspace, Map<String, MenuPermission>> permissions) {
        return new AuthUser(1, "admin@example.com", "테스트 관리자", Workspace.CMS,
                LocalDateTime.of(2026, 12, 23, 18, 0), List.of(), permissions.keySet(), permissions);
    }

    private static final MenuPermission VIEW_ONLY = new MenuPermission(true, false, false, false, false);
    private static final MenuPermission ALL = new MenuPermission(true, true, true, true, true);

    // ---------- 로그인 ----------

    @Test
    void 로그인_성공하면_토큰을_주고_캐시하지_않는다() throws Exception {
        AuthUser user = user(Map.of(Workspace.CMS, Map.of("products", VIEW_ONLY)));
        given(auth.login(any(), any(), any()))
                .willReturn(new LoginResponse(TOKEN, user.expiresAt(), 28800, user));

        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"admin@example.com\",\"password\":\"secret-pass\",\"workspace\":\"CMS\"}"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, "no-store"))
                .andExpect(jsonPath("$.token").value(TOKEN))
                .andExpect(jsonPath("$.user.email").value("admin@example.com"))
                .andExpect(jsonPath("$.user.permissions.CMS.products.view").value(true))
                .andExpect(jsonPath("$.user.passwordHash").doesNotExist());
    }

    @Test
    void 로그인_실패는_401() throws Exception {
        given(auth.login(any(), any(), any()))
                .willThrow(AuthService.unauthorized("이메일 또는 비밀번호가 올바르지 않습니다."));

        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"admin@example.com\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("이메일 또는 비밀번호가 올바르지 않습니다."));
    }

    @Test
    void 로그인_시도가_너무_많으면_429와_RetryAfter() throws Exception {
        given(auth.login(any(), any(), any())).willThrow(new ResponseStatusException(
                HttpStatus.TOO_MANY_REQUESTS, "로그인 시도가 너무 많습니다. 15분 뒤 다시 시도해 주세요.") {
            @Override
            public HttpHeaders getHeaders() {
                HttpHeaders headers = new HttpHeaders();
                headers.set(HttpHeaders.RETRY_AFTER, "900");
                return headers;
            }
        });

        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"admin@example.com\",\"password\":\"wrong\"}"))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().string(HttpHeaders.RETRY_AFTER, "900"));
    }

    @Test
    void 로그인_요청의_IP는_신뢰하는_프록시가_보낸_XForwardedFor를_쓴다() throws Exception {
        AuthUser user = user(Map.of(Workspace.CMS, Map.of("products", VIEW_ONLY)));
        given(auth.login(any(), any(), any())).willReturn(new LoginResponse(TOKEN, user.expiresAt(), 1, user));

        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                .header("X-Forwarded-For", "203.0.113.5, 127.0.0.1")
                .header(HttpHeaders.USER_AGENT, "TestBrowser")
                .content("{\"email\":\"a@example.com\",\"password\":\"p\"}"))
                .andExpect(status().isOk());

        // MockMvc 의 접속 주소는 127.0.0.1(신뢰하는 프록시)이므로 헤더의 첫 값이 사용자 IP 입니다.
        then(auth).should().login(any(), eq("203.0.113.5"), eq("TestBrowser"));
    }

    // ---------- 세션 확인 · 만료 · 로그아웃 ----------

    @Test
    void 토큰_없이_관리자_API를_부르면_401() throws Exception {
        given(auth.authenticate(null)).willThrow(AuthService.unauthorized("로그인이 필요합니다."));

        mvc.perform(get("/admin/products"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.detail").value("로그인이 필요합니다."));
        mvc.perform(get("/crm-erp/summary")).andExpect(status().isUnauthorized());
    }

    @Test
    void 만료된_세션은_401과_만료_안내() throws Exception {
        given(auth.authenticate(TOKEN))
                .willThrow(AuthService.unauthorized("로그인 시간이 만료되었습니다. 다시 로그인해 주세요."));

        mvc.perform(get("/admin/products").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("로그인 시간이 만료되었습니다. 다시 로그인해 주세요."));
        mvc.perform(get("/auth/me").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void 내_정보는_로그인한_관리자와_권한을_준다() throws Exception {
        given(auth.authenticate(TOKEN))
                .willReturn(user(Map.of(Workspace.CMS, Map.of("news", ALL))));

        mvc.perform(get("/auth/me").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, "no-store"))
                .andExpect(jsonPath("$.displayName").value("테스트 관리자"))
                .andExpect(jsonPath("$.permissions.CMS.news.delete").value(true));
    }

    @Test
    void 로그아웃은_204() throws Exception {
        mvc.perform(post("/auth/logout").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isNoContent());
        then(auth).should().logout(TOKEN);
    }

    // ---------- 비밀번호 변경 ----------

    @Test
    void 비밀번호_변경은_204_이고_토큰과_두_비밀번호를_넘긴다() throws Exception {
        mvc.perform(post("/auth/password").header(HttpHeaders.AUTHORIZATION, BEARER)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"currentPassword\":\"1234\",\"newPassword\":\"NewPass!2026\"}"))
                .andExpect(status().isNoContent());
        then(auth).should().changePassword(eq(TOKEN), eq("1234"), eq("NewPass!2026"), any());
    }

    @Test
    void 지금_비밀번호가_틀리면_400_과_이유를_돌려준다() throws Exception {
        willThrow(new ResponseStatusException(HttpStatus.BAD_REQUEST, "지금 비밀번호가 올바르지 않습니다."))
                .given(auth).changePassword(anyString(), anyString(), anyString(), any());
        mvc.perform(post("/auth/password").header(HttpHeaders.AUTHORIZATION, BEARER)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"currentPassword\":\"wrong\",\"newPassword\":\"NewPass!2026\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("지금 비밀번호가 올바르지 않습니다."));
    }

    // ---------- 메뉴 권한 (403) ----------

    @Test
    void 조회_권한만_있으면_조회는_되고_수정_삭제는_403() throws Exception {
        given(auth.authenticate(TOKEN)).willReturn(user(Map.of(Workspace.CMS, Map.of("products", VIEW_ONLY))));
        given(admin.list(eq("products"), any())).willReturn(new TablePage(List.of(), 0, 50, 0));

        mvc.perform(get("/admin/products").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isOk());
        mvc.perform(patch("/admin/products/1").header(HttpHeaders.AUTHORIZATION, BEARER)
                .contentType(MediaType.APPLICATION_JSON).content("{\"title\":\"x\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.detail").value("이 메뉴에 대한 권한이 없습니다."));
        mvc.perform(delete("/admin/products/1").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isForbidden());
        // 권한이 없으면 서비스까지 가지 않습니다.
        then(admin).should(org.mockito.Mockito.never()).delete(anyString(), anyString());
    }

    @Test
    void 다른_메뉴는_403() throws Exception {
        given(auth.authenticate(TOKEN)).willReturn(user(Map.of(Workspace.CMS, Map.of("products", ALL))));

        mvc.perform(get("/admin/news").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isForbidden());
        mvc.perform(get("/admin/users").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isForbidden());
        mvc.perform(get("/admin/activity-logs").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isForbidden());
    }

    @Test
    void CMS_권한은_CRM_ERP에_쓸_수_없다() throws Exception {
        // CMS 의 projects(적용사례) 권한이 ERP 의 projects(프로젝트) 권한이 되면 안 됩니다.
        given(auth.authenticate(TOKEN)).willReturn(user(Map.of(Workspace.CMS, Map.of("projects", ALL))));

        mvc.perform(get("/crm-erp/projects").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isForbidden());
        mvc.perform(get("/crm-erp/summary").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isForbidden());
    }

    @Test
    void CRM_ERP_세부_자원은_해당_메뉴_권한을_따른다() throws Exception {
        given(auth.authenticate(TOKEN))
                .willReturn(user(Map.of(Workspace.CRM_ERP, Map.of("customers", VIEW_ONLY))));
        given(tables.list(any(), any())).willReturn(new TablePage(List.of(), 0, 50, 0));
        given(views.getModule("customers")).willReturn(List.of());

        mvc.perform(get("/crm-erp/contacts").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isOk());
        mvc.perform(get("/crm-erp/modules/customers").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isOk());
        mvc.perform(get("/crm-erp/quote-items").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isForbidden());
        mvc.perform(post("/crm-erp/contacts").header(HttpHeaders.AUTHORIZATION, BEARER)
                .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void 모든_메뉴_권한이면_어디든_된다() throws Exception {
        given(auth.authenticate(TOKEN)).willReturn(user(Map.of(Workspace.CMS, Map.of("*", ALL))));
        given(admin.list(any(), any())).willReturn(new TablePage(List.of(), 0, 50, 0));

        mvc.perform(get("/admin/users").header(HttpHeaders.AUTHORIZATION, BEARER)).andExpect(status().isOk());
        mvc.perform(delete("/admin/news/1").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isNoContent());
    }

    @Test
    void 이미지_올리기는_콘텐츠_등록_또는_수정_권한이_필요하다() throws Exception {
        given(auth.authenticate(TOKEN)).willReturn(user(Map.of(Workspace.CMS, Map.of("news", VIEW_ONLY))));

        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart("/admin/uploads")
                .file("file", new byte[] { 1 }).header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isForbidden());
    }

    @Test
    void 없는_자원은_로그인한_사용자에게_404() throws Exception {
        given(auth.authenticate(TOKEN)).willReturn(user(Map.of(Workspace.CMS, Map.of("*", ALL))));

        mvc.perform(get("/admin/unknown").header(HttpHeaders.AUTHORIZATION, BEARER))
                .andExpect(status().isNotFound());
    }
}
