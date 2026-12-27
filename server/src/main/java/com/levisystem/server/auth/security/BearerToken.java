package com.levisystem.server.auth.security;

import org.springframework.http.HttpHeaders;

import jakarta.servlet.http.HttpServletRequest;

/**
 * 요청의 Authorization: Bearer 헤더에서 세션 토큰을 꺼냅니다.
 *
 * <p>왜 쿠키가 아니라 헤더인가: 이 서버는 브라우저가 아니라 Next.js 서버가 부릅니다. 브라우저의 HttpOnly 쿠키는
 * Next.js 가 읽어서 이 헤더로 옮겨 보냅니다. 브라우저는 다른 사이트의 요청에 쿠키를 자동으로 붙이지만 Authorization
 * 헤더는 붙이지 않으므로, 이 서버의 API 는 쿠키 기반 CSRF 공격의 대상이 되지 않습니다.
 */
public final class BearerToken {

    private static final String PREFIX = "Bearer ";

    private BearerToken() {
    }

    /**
     * @param request HTTP 요청
     * @return 토큰. 헤더가 없거나 Bearer 형식이 아니면 null
     */
    public static String from(HttpServletRequest request) {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.regionMatches(true, 0, PREFIX, 0, PREFIX.length())) {
            return null;
        }
        String token = header.substring(PREFIX.length()).trim();
        return token.isEmpty() ? null : token;
    }
}
