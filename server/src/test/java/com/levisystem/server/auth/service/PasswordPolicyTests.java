package com.levisystem.server.auth.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

/** 비밀번호 변경 때 쓰는 새 비밀번호 규칙 */
class PasswordPolicyTests {

    private static final String EMAIL = "levi@levisystem.com";

    @Test
    void 여덟자_이상이면_통과() {
        assertThat(AuthService.passwordPolicyProblem("NewPass!2026", EMAIL)).isNull();
        assertThat(AuthService.passwordPolicyProblem("12345678", EMAIL)).isNull();
    }

    @Test
    void 임시_비밀번호_1234_처럼_짧으면_거절() {
        assertThat(AuthService.passwordPolicyProblem("1234", EMAIL)).contains("8자 이상");
    }

    @Test
    void 바이트_길이가_72를_넘으면_거절() {
        // 한글은 UTF-8 로 3바이트: 25자 = 75바이트
        assertThat(AuthService.passwordPolicyProblem("가".repeat(25), EMAIL)).contains("72바이트");
    }

    @Test
    void 앞뒤_공백과_이메일과_같은_비밀번호는_거절() {
        assertThat(AuthService.passwordPolicyProblem(" password1", EMAIL)).contains("공백");
        assertThat(AuthService.passwordPolicyProblem("LEVI@levisystem.com", EMAIL)).contains("이메일");
    }
}
