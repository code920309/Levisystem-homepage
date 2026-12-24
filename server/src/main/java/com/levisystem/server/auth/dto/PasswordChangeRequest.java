package com.levisystem.server.auth.dto;

/**
 * 비밀번호 변경 요청 (POST /auth/password).
 *
 * @param currentPassword 지금 비밀번호 (본인 확인용)
 * @param newPassword     새 비밀번호
 */
public record PasswordChangeRequest(String currentPassword, String newPassword) {

    /** 로그에 비밀번호가 찍히지 않게 값을 숨깁니다. */
    @Override
    public String toString() {
        return "PasswordChangeRequest[currentPassword=***, newPassword=***]";
    }
}
