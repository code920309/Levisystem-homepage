package com.levisystem.server.auth.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * 무차별 로그인 시도(비밀번호 대입) 막기.
 *
 * <p>처리 흐름
 * <ol>
 * <li>로그인 전에 {@link #blockedFor} 로 막힌 이메일·IP 인지 봅니다. 막혀 있으면 비밀번호를 비교하지 않고 429 로 응답합니다.</li>
 * <li>실패하면 {@link #recordFailure} 로 이메일과 IP 의 실패 횟수를 각각 셉니다.</li>
 * <li>한 이메일이 {@value #MAX_FAILURES_PER_EMAIL}번, 한 IP 가 {@value #MAX_FAILURES_PER_IP}번 실패하면
 * 마지막 실패부터 {@link #WINDOW} 동안 막습니다.</li>
 * <li>성공하면 {@link #recordSuccess} 로 그 이메일의 기록을 지웁니다(IP 기록은 남겨 다른 계정 대입을 계속 막음).</li>
 * </ol>
 *
 * <p>주의: 서버 메모리에만 기록합니다. 서버를 다시 켜면 초기화되고, 서버를 여러 대로 늘리면 서버마다 따로 셉니다.
 * 그때는 Redis 같은 공유 저장소로 옮겨야 합니다. 계정 상태(admin_user.status)를 LOCKED 로 바꾸지 않는 이유는,
 * 남이 일부러 틀린 비밀번호를 넣어 정상 사용자를 영구히 잠글 수 있기 때문입니다(잠시 막기만 함).
 */
@Component
public class LoginAttemptLimiter {

    static final int MAX_FAILURES_PER_EMAIL = 5;
    static final int MAX_FAILURES_PER_IP = 20;
    static final Duration WINDOW = Duration.ofMinutes(15);
    /** 기록이 이만큼 쌓이면 오래된 기록을 정리합니다(메모리가 끝없이 늘지 않게). */
    private static final int CLEANUP_THRESHOLD = 10_000;

    private final Clock clock;
    private final Map<String, Attempts> attempts = new ConcurrentHashMap<>();

    /** 실패 횟수와 마지막 실패 시각. 마지막 실패에서 WINDOW 가 지나면 횟수를 0 으로 봅니다. */
    private record Attempts(int failures, Instant lastFailure) {
    }

    @Autowired
    public LoginAttemptLimiter() {
        this(Clock.systemUTC());
    }

    /** 테스트에서 시간을 바꿔 보기 위한 생성자 */
    LoginAttemptLimiter(Clock clock) {
        this.clock = clock;
    }

    /**
     * 막힌 상태인지 확인합니다.
     *
     * @param email 로그인 이메일 (null 가능)
     * @param ip    접속 IP (null 가능)
     * @return 남은 차단 시간. 막히지 않았으면 Duration.ZERO
     */
    public Duration blockedFor(String email, String ip) {
        Duration byEmail = remaining(emailKey(email), MAX_FAILURES_PER_EMAIL);
        Duration byIp = remaining(ipKey(ip), MAX_FAILURES_PER_IP);
        return byEmail.compareTo(byIp) >= 0 ? byEmail : byIp;
    }

    /** 로그인 실패를 기록합니다. */
    public void recordFailure(String email, String ip) {
        Instant now = clock.instant();
        if (attempts.size() > CLEANUP_THRESHOLD) {
            attempts.values().removeIf(a -> a.lastFailure().plus(WINDOW).isBefore(now));
        }
        for (String key : new String[] { emailKey(email), ipKey(ip) }) {
            if (key != null) {
                attempts.compute(key, (k, old) -> old == null || expired(old, now)
                        ? new Attempts(1, now)
                        : new Attempts(old.failures() + 1, now));
            }
        }
    }

    /** 로그인 성공. 그 이메일의 실패 기록을 지웁니다. */
    public void recordSuccess(String email) {
        String key = emailKey(email);
        if (key != null) {
            attempts.remove(key);
        }
    }

    private Duration remaining(String key, int max) {
        Attempts a = key == null ? null : attempts.get(key);
        Instant now = clock.instant();
        if (a == null || a.failures() < max || expired(a, now)) {
            return Duration.ZERO;
        }
        return Duration.between(now, a.lastFailure().plus(WINDOW));
    }

    private static boolean expired(Attempts a, Instant now) {
        return !a.lastFailure().plus(WINDOW).isAfter(now);
    }

    private static String emailKey(String email) {
        return email == null || email.isBlank() ? null : "email:" + email.trim().toLowerCase(Locale.ROOT);
    }

    private static String ipKey(String ip) {
        return ip == null || ip.isBlank() ? null : "ip:" + ip;
    }
}
