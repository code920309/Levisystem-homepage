package com.levisystem.server.auth.security;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 컨트롤러 메서드에 필요한 메뉴 권한을 적습니다. {@link AuthInterceptor} 가 요청마다 이 값을 읽어 검사합니다.
 *
 * <p>/admin, /crm-erp 아래의 메서드에 이 표시가 없으면 요청을 거절합니다(403). 새 API 를 만들 때 권한을 빠뜨려도
 * 열린 채로 배포되지 않게 하려는 것입니다(기본 거부, fail-closed).
 *
 * <p>사용 예
 * <pre>
 * // 주소의 {resource} 값(예: products)을 메뉴 키로 바꿔 조회 권한을 확인
 * &#64;RequirePermission(workspace = Workspace.CMS, menu = "{resource}", action = Action.VIEW)
 *
 * // 여러 메뉴 중 하나라도 등록·수정 권한이 있으면 허용
 * &#64;RequirePermission(workspace = Workspace.CMS, menu = { "products", "news" }, action = { Action.CREATE, Action.EDIT })
 * </pre>
 */
@Documented
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface RequirePermission {

    /** 메뉴가 속한 워크스페이스 */
    Workspace workspace();

    /**
     * 메뉴 키. "{이름}" 이면 주소의 경로 변수 값을 {@link MenuKeys} 로 메뉴 키로 바꿉니다.
     * 여러 개를 적으면 그중 하나만 권한이 있어도 됩니다.
     */
    String[] menu();

    /** 필요한 동작. 여러 개를 적으면 그중 하나만 권한이 있어도 됩니다. */
    Action[] action();
}
