package com.levisystem.server.auth.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

/** 세션 토큰: 매번 다른 난수이고, DB 에는 원본이 아닌 해시가 들어가는지 확인합니다. */
class SessionTokensTests {

    @Test
    void 토큰은_매번_다르고_형식이_맞다() {
        String first = SessionTokens.generate();
        String second = SessionTokens.generate();

        assertThat(first).isNotEqualTo(second);
        assertThat(SessionTokens.looksValid(first)).isTrue();
        assertThat(first).hasSize(43);
    }

    @Test
    void 해시는_원본과_다르고_같은_토큰이면_같은_값이다() {
        String token = SessionTokens.generate();
        String hash = SessionTokens.hash(token);

        assertThat(hash).hasSize(64).isNotEqualTo(token).doesNotContain(token);
        assertThat(SessionTokens.hash(token)).isEqualTo(hash);
    }

    @Test
    void 형식이_틀린_토큰은_거절한다() {
        assertThat(SessionTokens.looksValid(null)).isFalse();
        assertThat(SessionTokens.looksValid("")).isFalse();
        assertThat(SessionTokens.looksValid("DUMMY-SESSION-9001")).isFalse();
        assertThat(SessionTokens.looksValid("a".repeat(42) + "!")).isFalse();
        assertThat(SessionTokens.looksValid("가".repeat(43))).isFalse();
    }
}
