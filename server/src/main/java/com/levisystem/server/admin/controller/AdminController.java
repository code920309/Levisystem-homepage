package com.levisystem.server.admin.controller;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.levisystem.server.admin.service.AdminService;
import com.levisystem.server.auth.security.Action;
import com.levisystem.server.auth.security.RequirePermission;
import com.levisystem.server.auth.security.Workspace;
import com.levisystem.server.common.ImageStorage;
import com.levisystem.server.common.table.TablePage;
import com.levisystem.server.common.table.TableService;

import lombok.RequiredArgsConstructor;

/**
 * 홈페이지 콘텐츠 관리(CMS) API. resource 이름은 AdminService 에 있습니다.
 *
 * <p>모든 요청은 AuthInterceptor 가 로그인(401)과 메서드의 {@link RequirePermission} 메뉴 권한(403)을 먼저 확인합니다.
 * 새 메서드를 추가할 때 @RequirePermission 을 빠뜨리면 403 으로 막힙니다.
 * 운영(prod)에서는 인증·권한 테스트를 마칠 때까지 열지 않습니다. 확인이 끝나면 AuthController 와 함께 @Profile 을 지우세요.
 */
@Profile("!prod")
@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService admin;
    private final ImageStorage images;

    /** 글에 넣을 이미지 올리기. 돌려준 url 을 thumbnailUrl 이나 본문의 img 에 씁니다. */
    @PostMapping("/uploads")
    @RequirePermission(workspace = Workspace.CMS, menu = { "products", "projects", "technology", "news", "media" }, action = { Action.CREATE, Action.EDIT })
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> upload(@RequestParam MultipartFile file) throws IOException {
        String name = images.save(file.getBytes())
                .orElseThrow(() -> TableService.badRequest("JPG, PNG, GIF, WEBP 이미지만 올릴 수 있습니다."));
        return Map.of("url", "/uploads/" + name);
    }

    @GetMapping("/activity-logs")
    @RequirePermission(workspace = Workspace.CMS, menu = "activity-logs", action = Action.VIEW)
    public TablePage activityLogs(@RequestParam Map<String, String> query) {
        return admin.activityLogs(query);
    }

    @GetMapping("/users/{id}/roles")
    @RequirePermission(workspace = Workspace.CMS, menu = "users", action = Action.VIEW)
    public List<Map<String, Object>> userRoles(@PathVariable long id) {
        return admin.userRoles(id);
    }

    @PutMapping("/users/{id}/roles")
    @RequirePermission(workspace = Workspace.CMS, menu = "users", action = Action.EDIT)
    public List<Map<String, Object>> replaceUserRoles(@PathVariable long id, @RequestBody List<Integer> roleIds) {
        return admin.replaceUserRoles(id, roleIds);
    }

    @GetMapping("/users/{id}/sessions")
    @RequirePermission(workspace = Workspace.CMS, menu = "users", action = Action.VIEW)
    public List<Map<String, Object>> userSessions(@PathVariable long id) {
        return admin.userSessions(id);
    }

    @DeleteMapping("/users/{id}/sessions")
    @RequirePermission(workspace = Workspace.CMS, menu = "users", action = Action.EDIT)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logoutUser(@PathVariable long id) {
        admin.logoutUser(id);
    }

    @GetMapping("/roles/{id}/permissions")
    @RequirePermission(workspace = Workspace.CMS, menu = "roles", action = Action.VIEW)
    public List<Map<String, Object>> rolePermissions(@PathVariable long id) {
        return admin.rolePermissions(id);
    }

    @PutMapping("/roles/{id}/permissions")
    @RequirePermission(workspace = Workspace.CMS, menu = "roles", action = Action.EDIT)
    public List<Map<String, Object>> replaceRolePermissions(@PathVariable long id,
            @RequestBody List<AdminService.Permission> permissions) {
        return admin.replaceRolePermissions(id, permissions);
    }

    @GetMapping("/{resource}")
    @RequirePermission(workspace = Workspace.CMS, menu = "{resource}", action = Action.VIEW)
    public TablePage list(@PathVariable String resource, @RequestParam Map<String, String> query) {
        return admin.list(resource, query);
    }

    @GetMapping("/{resource}/{id}")
    @RequirePermission(workspace = Workspace.CMS, menu = "{resource}", action = Action.VIEW)
    public Map<String, Object> get(@PathVariable String resource, @PathVariable String id) {
        return admin.get(resource, id);
    }

    @PostMapping("/{resource}")
    @RequirePermission(workspace = Workspace.CMS, menu = "{resource}", action = Action.CREATE)
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(@PathVariable String resource, @RequestBody Map<String, Object> body) {
        return admin.create(resource, body);
    }

    @PatchMapping("/{resource}/{id}")
    @RequirePermission(workspace = Workspace.CMS, menu = "{resource}", action = Action.EDIT)
    public Map<String, Object> update(@PathVariable String resource, @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        return admin.update(resource, id, body);
    }

    @DeleteMapping("/{resource}/{id}")
    @RequirePermission(workspace = Workspace.CMS, menu = "{resource}", action = Action.DELETE)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String resource, @PathVariable String id) {
        admin.delete(resource, id);
    }
}
