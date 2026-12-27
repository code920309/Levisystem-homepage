package com.levisystem.server.auth.security;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;

import com.levisystem.server.auth.dto.AuthUser;
import com.levisystem.server.auth.service.AuthService;
import com.levisystem.server.common.table.TableService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * /admin, /crm-erp 요청의 인증(401)과 메뉴 권한(403)을 컨트롤러보다 먼저 검사합니다. {@link AuthWebConfig} 가 등록합니다.
 *
 * <p>처리 흐름
 * <ol>
 * <li>Authorization: Bearer 토큰으로 세션을 확인합니다. 없거나 만료되면 401.</li>
 * <li>컨트롤러 메서드의 {@link RequirePermission} 을 읽습니다. 없으면 403(기본 거부).</li>
 * <li>메뉴 키를 정하고("{resource}" 면 주소 값으로 변환, 없는 자원이면 404), 역할 권한에 있으면 통과, 없으면 403.</li>
 * <li>통과하면 로그인한 관리자를 요청 속성 {@link #USER_ATTRIBUTE} 에 넣어 컨트롤러가 쓸 수 있게 합니다.</li>
 * </ol>
 * 여기서 던진 예외는 Spring 이 다른 오류와 같은 JSON(application/problem+json)으로 바꿔 응답합니다.
 */
public class AuthInterceptor implements HandlerInterceptor {

    /** 로그인한 관리자({@link AuthUser})를 담는 요청 속성 이름 */
    public static final String USER_ATTRIBUTE = AuthInterceptor.class.getName() + ".user";

    private static final Logger log = LoggerFactory.getLogger(AuthInterceptor.class);

    /**
     * AuthService 를 바로 받지 않고 ObjectProvider 로 받는 이유: 다른 팀의 @WebMvcTest(DB 없이 컨트롤러 하나만 띄우는
     * 테스트)에는 AuthService 가 없습니다. 실제로 /admin 요청이 올 때 꺼내 쓰면 그런 테스트도 그대로 돌아갑니다.
     */
    private final ObjectProvider<AuthService> authService;

    public AuthInterceptor(ObjectProvider<AuthService> authService) {
        this.authService = authService;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        // 1. 인증: 누구인지 확인 (실패하면 401)
        AuthUser user = authService.getObject().authenticate(BearerToken.from(request));
        request.setAttribute(USER_ATTRIBUTE, user);

        // 2. 인가: 이 요청을 해도 되는지 확인 (실패하면 403)
        RequirePermission rule = handler instanceof HandlerMethod method
                ? method.getMethodAnnotation(RequirePermission.class)
                : null;
        if (rule == null) {
            log.warn("권한 표시(@RequirePermission)가 없는 관리자 API 를 거절했습니다: {} {}",
                    request.getMethod(), request.getRequestURI());
            throw forbidden();
        }
        for (String menu : rule.menu()) {
            String menuKey = menuKey(rule.workspace(), menu, request);
            for (Action action : rule.action()) {
                if (user.can(rule.workspace(), menuKey, action)) {
                    return true;
                }
            }
        }
        throw forbidden();
    }

    /** "{이름}" 이면 주소의 경로 변수 값을 메뉴 키로 바꾸고, 아니면 그대로 씁니다. */
    private static String menuKey(Workspace workspace, String menu, HttpServletRequest request) {
        if (!menu.startsWith("{") || !menu.endsWith("}")) {
            return menu;
        }
        String variable = menu.substring(1, menu.length() - 1);
        @SuppressWarnings("unchecked")
        Map<String, String> variables = (Map<String, String>) request
                .getAttribute(HandlerMapping.URI_TEMPLATE_VARIABLES_ATTRIBUTE);
        String menuKey = MenuKeys.resolve(workspace, variable, variables == null ? null : variables.get(variable));
        if (menuKey == null) {
            // 없는 자원 이름이면 권한을 따질 것 없이 기존과 같은 404 로 응답합니다.
            throw TableService.notFound();
        }
        return menuKey;
    }

    private static ResponseStatusException forbidden() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "이 메뉴에 대한 권한이 없습니다.");
    }
}
