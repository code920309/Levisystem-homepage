package com.levisystem.server.auth.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

import com.levisystem.server.auth.security.Action;
import com.levisystem.server.auth.security.MenuKeys;
import com.levisystem.server.auth.security.Workspace;

/**
 * 로그인한 관리자. 세션 확인({@code AuthService.authenticate})이 만들고, /auth/me 응답으로도 그대로 씁니다.
 * 비밀번호 해시와 세션 토큰은 담지 않습니다.
 *
 * @param id          admin_user.user_id
 * @param email       로그인 이메일
 * @param displayName 담당자명
 * @param workspace   로그인한 워크스페이스 (admin_session.workspace_key)
 * @param expiresAt   세션 만료 일시 (DB 시간 기준, 시간대 없음)
 * @param roles       가진 역할
 * @param workspaces  역할로 들어갈 수 있는 워크스페이스
 * @param permissions 워크스페이스 → 메뉴 키 → 권한. 메뉴 키 "*" 는 모든 메뉴
 */
public record AuthUser(
        long id,
        String email,
        String displayName,
        Workspace workspace,
        LocalDateTime expiresAt,
        List<Role> roles,
        Set<Workspace> workspaces,
        Map<Workspace, Map<String, MenuPermission>> permissions) {

    /** 역할 요약 (admin_role) */
    public record Role(int id, String roleName, String roleScope) {
    }

    /**
     * 메뉴 권한을 확인합니다. 메뉴 키 권한과 "*"(모든 메뉴) 권한을 합쳐서 봅니다.
     *
     * @param workspace 메뉴가 속한 워크스페이스
     * @param menuKey   메뉴 키
     * @param action    필요한 동작
     * @return 허용되면 true
     */
    public boolean can(Workspace workspace, String menuKey, Action action) {
        Map<String, MenuPermission> menus = permissions.getOrDefault(workspace, Map.of());
        MenuPermission permission = menus.getOrDefault(menuKey, MenuPermission.NONE)
                .merge(menus.getOrDefault(MenuKeys.ALL, MenuPermission.NONE));
        return permission.allows(action);
    }

    /** 이 워크스페이스에 적용되는 역할이 하나라도 있는지 */
    public boolean canEnter(Workspace workspace) {
        return workspaces.contains(workspace);
    }
}
