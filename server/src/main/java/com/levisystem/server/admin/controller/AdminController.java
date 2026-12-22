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
import com.levisystem.server.common.ImageStorage;
import com.levisystem.server.common.table.TablePage;
import com.levisystem.server.common.table.TableService;

import lombok.RequiredArgsConstructor;

/**
 * 홈페이지 콘텐츠 관리(CMS) API. resource 이름은 AdminService 에 있습니다.
 * 아직 로그인이 없어 누구나 호출할 수 있으므로 운영(prod)에서는 열지 않습니다. 인증을 붙인 뒤 @Profile 을 지우세요.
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
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> upload(@RequestParam MultipartFile file) throws IOException {
        String name = images.save(file.getBytes())
                .orElseThrow(() -> TableService.badRequest("JPG, PNG, GIF, WEBP 이미지만 올릴 수 있습니다."));
        return Map.of("url", "/uploads/" + name);
    }

    @GetMapping("/activity-logs")
    public TablePage activityLogs(@RequestParam Map<String, String> query) {
        return admin.activityLogs(query);
    }

    @GetMapping("/users/{id}/roles")
    public List<Map<String, Object>> userRoles(@PathVariable long id) {
        return admin.userRoles(id);
    }

    @PutMapping("/users/{id}/roles")
    public List<Map<String, Object>> replaceUserRoles(@PathVariable long id, @RequestBody List<Integer> roleIds) {
        return admin.replaceUserRoles(id, roleIds);
    }

    @GetMapping("/users/{id}/sessions")
    public List<Map<String, Object>> userSessions(@PathVariable long id) {
        return admin.userSessions(id);
    }

    @DeleteMapping("/users/{id}/sessions")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logoutUser(@PathVariable long id) {
        admin.logoutUser(id);
    }

    @GetMapping("/roles/{id}/permissions")
    public List<Map<String, Object>> rolePermissions(@PathVariable long id) {
        return admin.rolePermissions(id);
    }

    @PutMapping("/roles/{id}/permissions")
    public List<Map<String, Object>> replaceRolePermissions(@PathVariable long id,
            @RequestBody List<AdminService.Permission> permissions) {
        return admin.replaceRolePermissions(id, permissions);
    }

    @GetMapping("/{resource}")
    public TablePage list(@PathVariable String resource, @RequestParam Map<String, String> query) {
        return admin.list(resource, query);
    }

    @GetMapping("/{resource}/{id}")
    public Map<String, Object> get(@PathVariable String resource, @PathVariable String id) {
        return admin.get(resource, id);
    }

    @PostMapping("/{resource}")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(@PathVariable String resource, @RequestBody Map<String, Object> body) {
        return admin.create(resource, body);
    }

    @PatchMapping("/{resource}/{id}")
    public Map<String, Object> update(@PathVariable String resource, @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        return admin.update(resource, id, body);
    }

    @DeleteMapping("/{resource}/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String resource, @PathVariable String id) {
        admin.delete(resource, id);
    }
}
