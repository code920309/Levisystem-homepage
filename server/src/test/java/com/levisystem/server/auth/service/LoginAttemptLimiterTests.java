package com.levisystem.server.auth.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;

import org.junit.jupiter.api.Test;

/** 무차별 로그인 시도 제한: 정해진 횟수만큼 틀리면 막고, 시간이 지나거나 성공하면 풀리는지 확인합니다. */
class LoginAttemptLimiterTests {

    /** 테스트 안에서 시간을 앞으로 돌릴 수 있는 시계 */
    private static final class MovableClock extends Clock {
        private Instant now = Instant.parse("2026-12-23T00:00:00Z");

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public java.time.ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(java.time.ZoneId zone) {
            return this;
        }
    }

    private final MovableClock clock = new MovableClock();
    private final LoginAttemptLimiter limiter = new LoginAttemptLimiter(clock);

    @Test
    void 같은_이메일로_5번_틀리면_막힌다() {
        for (int i = 0; i < LoginAttemptLimiter.MAX_FAILURES_PER_EMAIL - 1; i++) {
            limiter.recordFailure("admin@example.com", "192.0.2.1");
        }
        assertThat(limiter.blockedFor("admin@example.com", "192.0.2.1")).isZero();

        limiter.recordFailure("ADMIN@example.com", "192.0.2.1"); // 대소문자가 달라도 같은 이메일로 셉니다.
        assertThat(limiter.blockedFor("admin@example.com", "192.0.2.99")).isPositive();
        // 다른 이메일은 막히지 않습니다.
        assertThat(limiter.blockedFor("other@example.com", "192.0.2.99")).isZero();
    }

    @Test
    void 막힌_뒤_시간이_지나면_풀린다() {
        for (int i = 0; i < LoginAttemptLimiter.MAX_FAILURES_PER_EMAIL; i++) {
            limiter.recordFailure("admin@example.com", null);
        }
        assertThat(limiter.blockedFor("admin@example.com", null)).isPositive();

        clock.advance(LoginAttemptLimiter.WINDOW);
        assertThat(limiter.blockedFor("admin@example.com", null)).isZero();
    }

    @Test
    void 성공하면_그_이메일의_실패_기록이_지워진다() {
        for (int i = 0; i < LoginAttemptLimiter.MAX_FAILURES_PER_EMAIL - 1; i++) {
            limiter.recordFailure("admin@example.com", null);
        }
        limiter.recordSuccess("admin@example.com");
        limiter.recordFailure("admin@example.com", null);
        assertThat(limiter.blockedFor("admin@example.com", null)).isZero();
    }

    @Test
    void 한_IP에서_여러_계정을_계속_틀리면_IP가_막힌다() {
        for (int i = 0; i < LoginAttemptLimiter.MAX_FAILURES_PER_IP; i++) {
            limiter.recordFailure("user" + i + "@example.com", "192.0.2.7");
        }
        assertThat(limiter.blockedFor("new@example.com", "192.0.2.7")).isPositive();
        assertThat(limiter.blockedFor("new@example.com", "192.0.2.8")).isZero();
    }
}
