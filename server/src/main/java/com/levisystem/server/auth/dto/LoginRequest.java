package com.levisystem.server.auth.dto;

/**
 * POST /auth/login 본문.
 *
 * @param email     로그인 이메일 (대소문자 무시)
 * @param password  비밀번호 (평문. 서버에서 BCrypt 해시와 비교만 하고 저장·기록하지 않음)
 * @param workspace 들어갈 워크스페이스 CMS · CRM_ERP (없으면 CMS)
 * @param remember  "로그인 상태 유지". true 면 세션을 길게 둡니다. 보내지 않으면 false
 *                  (Jackson 3 은 boolean 칸이 비면 400 이라 Boolean 으로 받습니다)
 */
public record LoginRequest(String email, String password, String workspace, Boolean remember) {

    /** "로그인 상태 유지"를 골랐는지 */
    public boolean rememberMe() {
        return Boolean.TRUE.equals(remember);
    }

    /** 비밀번호가 로그나 예외 메시지에 찍히지 않도록 toString 에서 뺍니다. */
    @Override
    public String toString() {
        return "LoginRequest[email=" + email + ", workspace=" + workspace + ", remember=" + remember + "]";
    }
}
