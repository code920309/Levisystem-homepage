package com.levisystem.server.auth.controller;

import org.springframework.context.annotation.Profile;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.levisystem.server.auth.dto.AuthUser;
import com.levisystem.server.auth.dto.LoginRequest;
import com.levisystem.server.auth.dto.LoginResponse;
import com.levisystem.server.auth.dto.PasswordChangeRequest;
import com.levisystem.server.auth.security.BearerToken;
import com.levisystem.server.auth.security.ClientAddress;
import com.levisystem.server.auth.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

/**
 * 관리자 로그인 API. Next.js 서버(서버 액션)만 부르고, 브라우저가 직접 부르지 않습니다.
 *
 * <p>운영(prod)에서는 /admin, /crm-erp 와 함께 닫아 둡니다. 인증·권한 테스트를 마친 뒤 세 컨트롤러의
 * {@code @Profile("!prod")} 를 함께 지웁니다.
 */
@Profile("!prod")
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService auth;
    private final ClientAddress clientAddress;

    /**
     * 로그인. 성공하면 원본 토큰을 한 번만 돌려줍니다. 응답에 토큰이 있어 어디에도 캐시되지 않게 합니다.
     *
     * @param body    이메일, 비밀번호, 워크스페이스, 로그인 유지 여부
     * @param request IP·브라우저 정보를 읽을 요청
     * @return 200 토큰과 사용자 정보
     */
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest body, HttpServletRequest request) {
        LoginResponse response = auth.login(body, clientAddress.of(request), request.getHeader(HttpHeaders.USER_AGENT));
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(response);
    }

    /**
     * 지금 로그인한 관리자와 메뉴 권한.
     *
     * @return 200 사용자. 로그인하지 않았거나 만료되면 401
     */
    @GetMapping("/me")
    public ResponseEntity<AuthUser> me(HttpServletRequest request) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(auth.authenticate(BearerToken.from(request)));
    }

    /**
     * 비밀번호 변경. 지금 세션은 그대로 두고, 같은 계정의 다른 세션은 모두 로그아웃시킵니다.
     *
     * @param body    지금 비밀번호, 새 비밀번호
     * @param request 토큰·IP 를 읽을 요청
     * @throws org.springframework.web.server.ResponseStatusException 401 로그인 필요, 400 규칙 위반·지금 비밀번호 틀림,
     *                                                                429 시도 횟수 초과
     */
    @PostMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@RequestBody PasswordChangeRequest body, HttpServletRequest request) {
        auth.changePassword(BearerToken.from(request), body.currentPassword(), body.newPassword(),
                clientAddress.of(request));
    }

    /** 로그아웃. 세션이 없거나 이미 로그아웃했어도 204 입니다. */
    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request) {
        auth.logout(BearerToken.from(request));
    }
}
