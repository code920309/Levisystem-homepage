package com.levisystem.server.auth.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;

/**
 * 세션 토큰 만들기와 해시.
 *
 * <p>왜 해시로 저장하나: DB(admin_session.session_id)에 원본 토큰을 저장하면, DB 백업이나 조회 화면이 새어 나갔을 때
 * 그 값으로 바로 로그인할 수 있습니다. SHA-256 해시만 저장하면 DB 값으로는 원본 토큰을 알아낼 수 없습니다.
 * 토큰 자체가 256비트 난수라서 비밀번호처럼 BCrypt 같은 느린 해시를 쓸 필요는 없습니다(추측이 불가능).
 */
public final class SessionTokens {

    /** 토큰 난수 길이(바이트). 32바이트 = 256비트 */
    private static final int TOKEN_BYTES = 32;
    private static final SecureRandom RANDOM = new SecureRandom();

    private SessionTokens() {
    }

    /**
     * 새 세션 토큰을 만듭니다.
     *
     * @return URL·쿠키에 그대로 쓸 수 있는 문자열(Base64 URL, 43자)
     */
    public static String generate() {
        byte[] bytes = new byte[TOKEN_BYTES];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    /**
     * DB 에 저장·조회할 토큰 해시를 만듭니다.
     *
     * @param token 원본 토큰
     * @return SHA-256 의 16진수 문자열(64자). admin_session.session_id(VARCHAR 128)에 들어갑니다
     */
    public static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            // 모든 Java 실행 환경은 SHA-256 을 지원해야 하므로 여기에 오지 않습니다.
            throw new IllegalStateException(e);
        }
    }

    /**
     * 요청에 온 토큰이 형식에 맞는지 봅니다. 형식이 틀린 값은 DB 를 조회하지 않고 바로 거절합니다.
     *
     * @param token Authorization 헤더에서 꺼낸 값
     * @return 43자 Base64 URL 문자열이면 true
     */
    public static boolean looksValid(String token) {
        return token != null && token.length() == 43 && token.chars().allMatch(c -> (c >= 'A' && c <= 'Z')
                || (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '-' || c == '_');
    }
}
