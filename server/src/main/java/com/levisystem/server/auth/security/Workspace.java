package com.levisystem.server.auth.security;

/**
 * 관리자 워크스페이스. DB 의 admin_session.workspace_key 와 activity_log.workspace_key 값과 같습니다.
 *
 * <p>역할(admin_role.role_scope)은 CMS · CRM_ERP · BOTH 중 하나이며, BOTH 역할은 두 워크스페이스 모두에 적용됩니다.
 * 같은 메뉴 키(예: projects)가 두 워크스페이스에 모두 있으므로, 메뉴 권한은 항상 "어느 워크스페이스의 메뉴인지"와 함께 확인합니다.
 */
public enum Workspace {
    /** 홈페이지 콘텐츠 관리(/admin) */
    CMS,
    /** 사내 CRM + ERP 통합 운영(/crm-erp) */
    CRM_ERP;

    /**
     * 역할 범위가 이 워크스페이스에 적용되는지 확인합니다.
     *
     * @param roleScope admin_role.role_scope 값 (CMS, CRM_ERP, BOTH)
     * @return 이 워크스페이스에 적용되면 true
     */
    public boolean coveredBy(String roleScope) {
        return "BOTH".equals(roleScope) || name().equals(roleScope);
    }

    /**
     * 로그인 요청의 워크스페이스 값을 읽습니다. 값이 없으면 CMS 로 봅니다.
     *
     * @param value 요청 값 (대소문자 무시)
     * @return 해당 워크스페이스, 알 수 없는 값이면 null
     */
    public static Workspace parse(String value) {
        if (value == null || value.isBlank()) {
            return CMS;
        }
        for (Workspace workspace : values()) {
            if (workspace.name().equalsIgnoreCase(value.trim())) {
                return workspace;
            }
        }
        return null;
    }
}
