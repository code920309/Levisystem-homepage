package com.levisystem.server.auth.dto;

import java.time.LocalDateTime;

/**
 * POST /auth/login 응답.
 *
 * <p>token 은 이 응답에서 한 번만 나오는 원본 세션 토큰입니다. DB 에는 해시만 있어 다시 알아낼 수 없습니다.
 * 이 API 는 브라우저가 아니라 Next.js 서버가 부르고, Next.js 가 token 을 HttpOnly 쿠키에 담습니다.
 *
 * @param token     세션 토큰 (Authorization: Bearer 로 보냄)
 * @param expiresAt 만료 일시
 * @param maxAgeSeconds 남은 시간(초). 쿠키 수명에 씁니다
 * @param user      로그인한 관리자
 */
public record LoginResponse(String token, LocalDateTime expiresAt, long maxAgeSeconds, AuthUser user) {

    /** 토큰이 로그에 찍히지 않도록 toString 에서 뺍니다. */
    @Override
    public String toString() {
        return "LoginResponse[expiresAt=" + expiresAt + ", user=" + user.id() + "]";
    }
}
