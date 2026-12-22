package com.levisystem.server.admin.service;

import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.levisystem.server.common.table.TablePage;
import com.levisystem.server.common.table.TableResource;
import com.levisystem.server.common.table.TableService;
import com.levisystem.server.home.dto.CompanyResponse;

import lombok.RequiredArgsConstructor;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

/** 홈페이지 CMS 와 관리자 계정·권한. 단순 CRUD 는 TableService 에 맡기고 저장 전 처리만 여기서 합니다. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminService {

    /** 주소 이름 → 테이블 */
    private static final Map<String, TableResource> RESOURCES = Map.of(
            "products", TableResource.of("product", "product_id"),
            "projects", TableResource.of("project_case", "case_id"),
            "technology", TableResource.of("technology_post", "tech_id"),
            "news", TableResource.of("news_post", "post_id"),
            "settings", TableResource.of("site_setting", "setting_id"),
            "media", TableResource.of("media_asset", "asset_id"),
            "users", new TableResource("admin_user", "user_id", Set.of("password_hash"), false),
            "roles", TableResource.of("admin_role", "role_id"));

    private static final TableResource ACTIVITY_LOGS = TableResource.of("activity_log", "log_id");
    /** 비밀번호 저장에만 씁니다. 다른 곳에서는 password_hash 가 보이지 않습니다. */
    private static final TableResource USERS_WITH_PASSWORD = new TableResource("admin_user", "user_id", Set.of(), false);
    private static final Set<String> CONTENTS = Set.of("products", "projects", "technology", "news");

    private final TableService tables;
    private final JdbcClient jdbc;
    private final ObjectMapper objectMapper;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public TablePage list(String name, Map<String, String> query) {
        return tables.list(resource(name), query);
    }

    public Map<String, Object> get(String name, String id) {
        return tables.get(resource(name), id);
    }

    @Transactional
    public Map<String, Object> create(String name, Map<String, Object> body) {
        TableResource resource = resource(name);
        if (name.equals("users")) {
            return createUser(body);
        }
        if (name.equals("settings")) {
            checkCompany(body.get("settingKey"), body.get("settingValue"));
        }
        return tables.create(resource, prepare(name, body));
    }

    @Transactional
    public Map<String, Object> update(String name, String id, Map<String, Object> body) {
        TableResource resource = resource(name);
        if (name.equals("users") && body.containsKey("password")) {
            return updateUserWithPassword(id, body);
        }
        if (name.equals("settings")) {
            Map<String, Object> merged = new LinkedHashMap<>(tables.get(resource, id));
            merged.putAll(body);
            checkCompany(merged.get("settingKey"), merged.get("settingValue"));
        }
        return tables.update(resource, id, prepare(name, body));
    }

    @Transactional
    public void delete(String name, String id) {
        tables.delete(resource(name), id);
    }

    public TablePage activityLogs(Map<String, String> query) {
        return tables.list(ACTIVITY_LOGS, query);
    }

    public List<Map<String, Object>> userRoles(long userId) {
        requireUser(userId);
        return rows("""
                select r.role_id as "id", r.role_name as "roleName", r.role_scope as "roleScope"
                  from admin_user_role ur join admin_role r on r.role_id = ur.role_id
                 where ur.user_id = :id order by r.role_id
                """, userId);
    }

    /** 보낸 역할 목록으로 모두 바꿉니다. */
    @Transactional
    public List<Map<String, Object>> replaceUserRoles(long userId, List<Integer> roleIds) {
        requireUser(userId);
        jdbc.sql("delete from admin_user_role where user_id = :id").param("id", userId).update();
        for (Integer roleId : new HashSet<>(roleIds)) {
            jdbc.sql("insert into admin_user_role (user_id, role_id) values (:id, :roleId)")
                    .param("id", userId).param("roleId", roleId).update();
        }
        return userRoles(userId);
    }

    public List<Map<String, Object>> rolePermissions(long roleId) {
        requireRole(roleId);
        return rows("""
                select menu_key as "menuKey", can_view as "canView", can_create as "canCreate", can_edit as "canEdit",
                       can_delete as "canDelete", can_export as "canExport"
                  from admin_role_permission where role_id = :id order by menu_key
                """, roleId);
    }

    public record Permission(String menuKey, boolean canView, boolean canCreate, boolean canEdit, boolean canDelete,
            boolean canExport) {
    }

    /** 보낸 메뉴 권한 목록으로 모두 바꿉니다. */
    @Transactional
    public List<Map<String, Object>> replaceRolePermissions(long roleId, List<Permission> permissions) {
        requireRole(roleId);
        jdbc.sql("delete from admin_role_permission where role_id = :id").param("id", roleId).update();
        for (Permission p : permissions) {
            if (p.menuKey() == null || p.menuKey().isBlank()) {
                throw TableService.badRequest("필수 값이 없습니다: menuKey");
            }
            jdbc.sql("""
                    insert into admin_role_permission
                           (role_id, menu_key, can_view, can_create, can_edit, can_delete, can_export)
                    values (?, ?, ?, ?, ?, ?, ?)
                    """).params(roleId, p.menuKey(), p.canView(), p.canCreate(), p.canEdit(), p.canDelete(),
                    p.canExport()).update();
        }
        return rolePermissions(roleId);
    }

    /** 세션 ID 는 로그인 증표라서 응답에 넣지 않습니다. */
    public List<Map<String, Object>> userSessions(long userId) {
        requireUser(userId);
        return rows("""
                select workspace_key as "workspaceKey", ip_address as "ipAddress", user_agent as "userAgent",
                       last_seen_at as "lastSeenAt", expires_at as "expiresAt", logged_out_at as "loggedOutAt"
                  from admin_session where user_id = :id order by last_seen_at desc
                """, userId);
    }

    /** 로그인된 세션을 모두 로그아웃 처리합니다. */
    @Transactional
    public void logoutUser(long userId) {
        requireUser(userId);
        jdbc.sql("update admin_session set logged_out_at = localtimestamp where user_id = :id and logged_out_at is null")
                .param("id", userId).update();
    }

    private Map<String, Object> createUser(Map<String, Object> body) {
        Map<String, Object> created = tables.create(USERS_WITH_PASSWORD, withPasswordHash(body));
        return tables.get(resource("users"), created.get("id").toString());
    }

    private Map<String, Object> updateUserWithPassword(String id, Map<String, Object> body) {
        tables.update(USERS_WITH_PASSWORD, id, withPasswordHash(body));
        return tables.get(resource("users"), id);
    }

    private Map<String, Object> withPasswordHash(Map<String, Object> body) {
        if (body.containsKey("passwordHash")) {
            throw TableService.badRequest("알 수 없는 필드입니다: passwordHash");
        }
        Map<String, Object> values = new LinkedHashMap<>(body);
        // BCrypt 는 72바이트까지만 씁니다.
        if (!(values.remove("password") instanceof String password) || password.length() < 8
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw TableService.badRequest("password 는 8자 이상, 72바이트 이하여야 합니다.");
        }
        values.put("passwordHash", passwordEncoder.encode(password));
        return values;
    }

    private static Map<String, Object> prepare(String name, Map<String, Object> body) {
        if (!CONTENTS.contains(name) || !(body.get("body") instanceof String html)) {
            return body;
        }
        Map<String, Object> values = new LinkedHashMap<>(body);
        values.put("body", HtmlSanitizer.clean(html));
        return values;
    }

    /** company 설정은 공개 사이트(/home/company)가 읽으므로, 형식이 틀리면 저장하지 않습니다. */
    private void checkCompany(Object key, Object value) {
        if (!"company".equals(key) || value == null) {
            return;
        }
        try {
            if (objectMapper.readValue(value.toString(), CompanyResponse.class) != null) {
                return;
            }
        } catch (JacksonException e) {
            // 아래에서 같은 오류로 응답합니다.
        }
        throw TableService.badRequest("company 설정은 회사 정보 JSON 이어야 합니다.");
    }

    private void requireUser(long userId) {
        tables.get(resource("users"), String.valueOf(userId));
    }

    private void requireRole(long roleId) {
        tables.get(resource("roles"), String.valueOf(roleId));
    }

    private List<Map<String, Object>> rows(String sql, long id) {
        return jdbc.sql(sql).param("id", id).query().listOfRows().stream().map(TableService::toJson).toList();
    }

    private static TableResource resource(String name) {
        TableResource resource = RESOURCES.get(name);
        if (resource == null) {
            throw TableService.notFound();
        }
        return resource;
    }
}
